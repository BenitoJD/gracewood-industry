/**
 * Tiny in-container HTML cache proxy in front of the Next.js standalone server.
 *
 * Why: every public page is rendered dynamically (locale detection + visitor cookie),
 * which costs ~0.5-2s TTFB on the 1-vCPU VPS. Caddy has no response cache plugin, so this
 * process caches full GET HTML responses in memory (LRU + stale-while-revalidate), serves
 * them in a few milliseconds, handles ETag/304, and purges on CMS content changes.
 *
 * Architecture:
 *   Caddy -> this proxy (port 3000) -> Next standalone server (127.0.0.1:3001)
 *
 * Non-HTML traffic (API, admin, images, static assets, RSC navigation requests) is
 * streamed straight through to Next untouched. The Next app calls POST /__gw_cache/purge
 * (loopback only) from its Payload revalidation hooks.
 */
import http from 'node:http'
import crypto from 'node:crypto'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_PORT = Number(process.env.PORT) || 3000
const PUBLIC_HOST = process.env.HOSTNAME || '0.0.0.0'
const INTERNAL_PORT = Number(process.env.INTERNAL_APP_PORT) || 3001
const INTERNAL_HOST = '127.0.0.1'
const INTERNAL_BIND_HOST = '0.0.0.0'
const NO_SPAWN = process.env.HTML_CACHE_PROXY_NO_SPAWN === '1'

const TTL_MS = Math.max(10_000, Number(process.env.HTML_CACHE_TTL_MS) || 300_000)
const MAX_ENTRIES = Math.max(10, Number(process.env.HTML_CACHE_MAX_ENTRIES) || 500)
const MAX_BYTES = Math.max(4 * 1024 * 1024, Number(process.env.HTML_CACHE_MAX_BYTES) || 64 * 1024 * 1024)
const MAX_BODY_BYTES = 4 * 1024 * 1024
const WAIT_READY_TIMEOUT_MS = Number(process.env.HTML_CACHE_READY_TIMEOUT_MS) || 90_000

const WARM_PATHS = (
  process.env.HTML_CACHE_WARM_PATHS ||
  '/,/products,/blog,/offers,/gallery,/contact,/ta,/hi,/ta/products,/hi/products,/ta/blog,/hi/blog'
)
  .split(',')
  .map((p) => p.trim())
  .filter(Boolean)

const VISITOR_COOKIE = 'gw_vid'
const VISITOR_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

/** Insertion-ordered Map used as an LRU cache. */
const cache = new Map()
let cacheBytes = 0
const refreshing = new Set()

const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'content-length',
])

const BYPASS_EXT_RE =
  /\.(?:js|mjs|css|map|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf|txt|xml|json|webmanifest|mp4|webm|mov|pdf)$/i

function isLoopback(req) {
  const addr = req.socket.remoteAddress || ''
  return addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1'
}

function isValidVisitorId(value) {
  return Boolean(value && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value))
}

function readCookie(header, name) {
  if (!header) return undefined
  for (const part of String(header).split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    if (part.slice(0, idx).trim() === name) return part.slice(idx + 1).trim()
  }
  return undefined
}

function visitorCookieHeader(id) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${VISITOR_COOKIE}=${id}; Path=/; Expires=${new Date(Date.now() + VISITOR_COOKIE_MAX_AGE * 1000).toUTCString()}; Max-Age=${VISITOR_COOKIE_MAX_AGE}; HttpOnly; SameSite=Lax${secure}`
}

function isCacheableRequest(req) {
  if (req.method !== 'GET') return false
  if (req.headers.upgrade) return false
  if (req.headers.authorization || req.headers.cookie?.includes('payload-token')) return false
  if (
    req.headers.rsc ||
    req.headers['next-router-prefetch'] ||
    req.headers['next-router-prefetch'] === '' ||
    req.headers['next-router-state-tree'] ||
    req.headers['next-router-segment-prefetch']
  ) {
    return false
  }
  const rawUrl = req.url || '/'
  const q = rawUrl.indexOf('?')
  const pathname = q === -1 ? rawUrl : rawUrl.slice(0, q)
  if (
    pathname.startsWith('/api/') ||
    pathname === '/api' ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/media/') ||
    pathname.startsWith('/img') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/__gw_cache') ||
    pathname === '/search'
  ) {
    return false
  }
  if (BYPASS_EXT_RE.test(pathname)) return false
  const accept = String(req.headers.accept || '')
  if (accept && !accept.includes('text/html') && !accept.includes('*/*')) return false
  return true
}

function upstreamHeaders(req, { identity = false, extra = {} } = {}) {
  const headers = {}
  for (const [key, value] of Object.entries(req.headers)) {
    if (value === undefined) continue
    if (HOP_BY_HOP.has(key.toLowerCase())) continue
    headers[key] = value
  }
  if (identity) headers['accept-encoding'] = 'identity'
  for (const [k, v] of Object.entries(extra)) {
    if (v === undefined) delete headers[k]
    else headers[k] = v
  }
  return headers
}

function fetchHtmlBuffer(urlPath, baseHeaders) {
  return new Promise((resolve, reject) => {
    const upstream = http.request(
      {
        host: INTERNAL_HOST,
        port: INTERNAL_PORT,
        method: 'GET',
        path: urlPath,
        headers: {
          ...baseHeaders,
          accept: 'text/html,application/xhtml+xml',
          'accept-encoding': 'identity',
        },
      },
      (res) => {
        const chunks = []
        let size = 0
        let aborted = false
        res.on('data', (chunk) => {
          if (aborted) return
          size += chunk.length
          if (size > MAX_BODY_BYTES) {
            aborted = true
            res.destroy()
            reject(new Error('Upstream HTML too large'))
            return
          }
          chunks.push(chunk)
        })
        res.on('end', () => {
          if (aborted) return
          resolve({
            status: res.statusCode || 502,
            headers: res.headers,
            body: Buffer.concat(chunks),
          })
        })
        res.on('error', (err) => {
          if (!aborted) reject(err)
        })
      },
    )
    upstream.on('error', reject)
    upstream.setTimeout(45_000, () => {
      upstream.destroy(new Error('Upstream timeout'))
    })
    upstream.end()
  })
}

function normalizeCachedHeaders(upstreamHeadersObj, body) {
  const out = {}
  for (const [key, value] of Object.entries(upstreamHeadersObj)) {
    const lower = key.toLowerCase()
    if (HOP_BY_HOP.has(lower) || lower === 'set-cookie' || lower === 'date') continue
    out[key] = value
  }
  out['etag'] = `"${crypto.createHash('sha1').update(body).digest('base64url')}"`
  out['cache-control'] = 'public, max-age=0, must-revalidate'
  out['vary'] = out['vary'] || 'accept-encoding'
  return out
}

function touchEntry(key, entry) {
  cache.delete(key)
  cache.set(key, entry)
}

function evictIfNeeded() {
  while (cache.size > MAX_ENTRIES || cacheBytes > MAX_BYTES) {
    const oldestKey = cache.keys().next().value
    if (oldestKey === undefined) break
    const old = cache.get(oldestKey)
    cache.delete(oldestKey)
    if (old) cacheBytes -= old.body.length
  }
}

function storeEntry(key, status, headers, body) {
  if (status !== 200) return
  const contentType = String(headers['content-type'] || '')
  if (!contentType.toLowerCase().includes('text/html')) return
  if (body.length === 0 || body.length > MAX_BODY_BYTES) return
  const enc = String(headers['content-encoding'] || '').toLowerCase()
  if (enc && enc !== 'identity') return
  const entry = {
    status,
    headers: normalizeCachedHeaders(headers, body),
    body,
    createdAt: Date.now(),
  }
  const prev = cache.get(key)
  if (prev) {
    cacheBytes -= prev.body.length
    cache.delete(key)
  }
  cache.set(key, entry)
  cacheBytes += body.length
  evictIfNeeded()
}

function clearCache() {
  cache.clear()
  cacheBytes = 0
}

function sendResponse(req, res, status, headers, body) {
  const outHeaders = {}
  for (const [key, value] of Object.entries(headers)) {
    if (value === undefined) continue
    outHeaders[key] = value
  }
  const existing = readCookie(req.headers.cookie, VISITOR_COOKIE)
  if (!isValidVisitorId(existing)) {
    const existingSetCookie = outHeaders['set-cookie']
    const cookie = visitorCookieHeader(crypto.randomUUID())
    outHeaders['set-cookie'] = Array.isArray(existingSetCookie)
      ? [...existingSetCookie, cookie]
      : existingSetCookie
        ? [existingSetCookie, cookie]
        : [cookie]
  }
  if (body) {
    outHeaders['content-length'] = String(body.length)
    delete outHeaders['content-encoding']
  }
  res.writeHead(status, outHeaders)
  res.end(body || undefined)
}

function sendFromEntry(req, res, entry, state) {
  const etag = entry.headers.etag
  const headers = { ...entry.headers, 'x-gw-html-cache': state }
  if (etag && req.headers['if-none-match'] === etag) {
    delete headers['content-length']
    headers['x-gw-html-cache'] = state
    sendResponse(req, res, 304, headers, null)
    return
  }
  sendResponse(req, res, entry.status, headers, entry.body)
}

async function refreshEntry(key, urlPath, reqHeaders) {
  if (refreshing.has(key)) return
  refreshing.add(key)
  try {
    const result = await fetchHtmlBuffer(urlPath, reqHeaders)
    storeEntry(key, result.status, result.headers, result.body)
  } catch (error) {
    console.warn('[html-cache] refresh failed', urlPath, error instanceof Error ? error.message : error)
  } finally {
    refreshing.delete(key)
  }
}

async function handleCacheMiss(req, res, key, urlPath) {
  try {
    const result = await fetchHtmlBuffer(urlPath, upstreamHeaders(req, { identity: true }))
    if (result.status === 200) {
      storeEntry(key, result.status, result.headers, result.body)
    }
    const headers = {}
    for (const [k, v] of Object.entries(result.headers)) {
      if (HOP_BY_HOP.has(k.toLowerCase())) continue
      headers[k] = v
    }
    headers['x-gw-html-cache'] = 'MISS'
    if (result.status === 200 && String(headers['content-type'] || '').includes('text/html')) {
      headers['cache-control'] = 'public, max-age=0, must-revalidate'
      headers['etag'] = `"${crypto.createHash('sha1').update(result.body).digest('base64url')}"`
    }
    // On a miss Next already minted the visitor cookie; keep its Set-Cookie.
    sendRawResponse(req, res, result.status, headers, result.body)
  } catch (error) {
    console.error('[html-cache] upstream failed', urlPath, error instanceof Error ? error.message : error)
    if (!res.headersSent) {
      res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' })
      res.end('Bad gateway')
    } else {
      res.end()
    }
  }
}

/** Like sendResponse but preserves Next's own Set-Cookie on cache misses. */
function sendRawResponse(req, res, status, headers, body) {
  const outHeaders = { ...headers }
  if (body) {
    outHeaders['content-length'] = String(body.length)
    delete outHeaders['content-encoding']
  }
  res.writeHead(status, outHeaders)
  res.end(body || undefined)
}

function proxyStreaming(req, res) {
  const headers = upstreamHeaders(req)
  const upstream = http.request(
    {
      host: INTERNAL_HOST,
      port: INTERNAL_PORT,
      method: req.method,
      path: req.url || '/',
      headers,
    },
    (upRes) => {
      const outHeaders = {}
      for (const [k, v] of Object.entries(upRes.headers)) {
        if (k.toLowerCase() === 'connection' || k.toLowerCase() === 'transfer-encoding') continue
        outHeaders[k] = v
      }
      res.writeHead(upRes.statusCode || 502, outHeaders)
      upRes.pipe(res)
    },
  )
  upstream.on('error', (error) => {
    console.error('[html-cache] passthrough failed', req.url, error instanceof Error ? error.message : error)
    if (!res.headersSent) {
      res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' })
      res.end('Bad gateway')
    } else {
      res.end()
    }
  })
  req.pipe(upstream)
  req.on('aborted', () => upstream.destroy())
}

async function handleRequest(req, res) {
  const urlPath = req.url || '/'
  const rawPath = urlPath.split('?')[0]

  if (rawPath === '/__gw_cache/purge' && req.method === 'POST') {
    if (!isLoopback(req)) {
      res.writeHead(403)
      res.end('Forbidden')
      return
    }
    clearCache()
    console.log('[html-cache] purged')
    res.writeHead(204)
    res.end()
    return
  }

  if (rawPath === '/__gw_cache/stats') {
    if (!isLoopback(req)) {
      res.writeHead(403)
      res.end('Forbidden')
      return
    }
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ entries: cache.size, bytes: cacheBytes }))
    return
  }

  if (!isCacheableRequest(req)) {
    proxyStreaming(req, res)
    return
  }

  const key = urlPath
  const entry = cache.get(key)
  if (entry) {
    touchEntry(key, entry)
    const age = Date.now() - entry.createdAt
    if (age < TTL_MS) {
      sendFromEntry(req, res, entry, 'HIT')
    } else {
      // Stale-while-revalidate: respond immediately, refresh in the background.
      sendFromEntry(req, res, entry, 'STALE')
      void refreshEntry(key, urlPath, upstreamHeaders(req, { identity: true }))
    }
    return
  }

  await handleCacheMiss(req, res, key, urlPath)
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function waitForNextReady() {
  const deadline = Date.now() + WAIT_READY_TIMEOUT_MS
  while (Date.now() < deadline) {
    try {
      const result = await fetchHtmlBuffer('/api/health', { host: `127.0.0.1:${PUBLIC_PORT}` })
      if (result.status === 200) return true
    } catch {
      // still starting
    }
    await sleep(500)
  }
  return false
}

async function warmCache() {
  if (!WARM_PATHS.length) return
  const ready = await waitForNextReady()
  if (!ready) {
    console.warn('[html-cache] next server did not become ready in time; skipping warm')
    return
  }
  const baseHeaders = {
    host: process.env.HTML_CACHE_WARM_HOST || 'localhost',
    'user-agent': 'GracewoodHtmlCacheWarmer/1.0',
    accept: 'text/html',
  }
  let warmed = 0
  for (const p of WARM_PATHS) {
    if (cache.has(p)) continue
    try {
      const result = await fetchHtmlBuffer(p, baseHeaders)
      if (result.status === 200) {
        storeEntry(p, result.status, result.headers, result.body)
        warmed += 1
      }
    } catch (error) {
      console.warn('[html-cache] warm failed', p, error instanceof Error ? error.message : error)
    }
  }
  console.log(`[html-cache] warmed ${warmed} page(s)`)
}

let child = null
let shuttingDown = false

if (!NO_SPAWN) {
  const childEnv = {
    ...process.env,
    PORT: String(INTERNAL_PORT),
    HOSTNAME: INTERNAL_BIND_HOST,
    GW_HTML_CACHE_PURGE_URL: `http://127.0.0.1:${PUBLIC_PORT}/__gw_cache/purge`,
  }
  child = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
    cwd: __dirname,
    env: childEnv,
    stdio: 'inherit',
  })
  child.on('exit', (code, signal) => {
    if (shuttingDown) return
    console.error(`[html-cache] next server exited (${code ?? signal}); stopping proxy`)
    process.exit(code || 1)
  })
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((error) => {
    console.error('[html-cache] request error', req.url, error instanceof Error ? error.message : error)
    if (!res.headersSent) {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
      res.end('Internal error')
    } else {
      res.end()
    }
  })
})
server.keepAliveTimeout = 65_000
server.headersTimeout = 70_000
server.requestTimeout = 120_000

server.listen(PUBLIC_PORT, PUBLIC_HOST, () => {
  console.log(`[html-cache] proxy listening on ${PUBLIC_HOST}:${PUBLIC_PORT} -> ${INTERNAL_HOST}:${INTERNAL_PORT}`)
  void warmCache()
})

function shutdown(signal) {
  if (shuttingDown) return
  shuttingDown = true
  console.log(`[html-cache] ${signal} received, shutting down`)
  server.close(() => {
    if (child) child.kill('SIGTERM')
    process.exit(0)
  })
  if (typeof server.closeAllConnections === 'function') server.closeAllConnections()
  if (child) child.kill('SIGTERM')
  setTimeout(() => process.exit(0), 5_000).unref()
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
