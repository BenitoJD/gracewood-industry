import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { NextRequest } from 'next/server'
import sharp from 'sharp'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Must stay in sync with images.deviceSizes + images.imageSizes in next.config.ts. */
const ALLOWED_WIDTHS = new Set([64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1600])

const PUBLIC_PREFIXES = ['/logo/', '/cnc/', '/og/', '/rates/']
const MEDIA_PREFIXES = ['/media/', '/api/media/file/']
const REMOTE_HOSTS = ['i.ytimg.com']

const CACHE_VERSION = 'v1'
const CACHE_DIR = process.env.IMAGE_CACHE_DIR || path.join(process.cwd(), '.next', 'cache', 'opt-images')
const MAX_SOURCE_BYTES = 25 * 1024 * 1024

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
}

/* ------------------------------------------------------------------ */
/* source storage (public files, private MinIO media or local uploads) */
/* ------------------------------------------------------------------ */

type S3Config = { endpoint: string; bucket: string; accessKeyId: string; secretAccessKey: string; region: string }

let s3Client: S3Client | null = null
let s3ClientKey = ''

function getS3Config(): S3Config | null {
  const { S3_BUCKET, S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env
  if (!S3_BUCKET || !S3_ENDPOINT || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) return null
  return {
    endpoint: S3_ENDPOINT,
    bucket: S3_BUCKET,
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
    region: process.env.S3_REGION || 'us-east-1',
  }
}

function getS3Client(cfg: S3Config): S3Client {
  const key = `${cfg.endpoint}|${cfg.region}|${cfg.accessKeyId}`
  if (!s3Client || s3ClientKey !== key) {
    s3Client = new S3Client({
      endpoint: cfg.endpoint,
      region: cfg.region,
      forcePathStyle: true,
      credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
      maxAttempts: 2,
    })
    s3ClientKey = key
  }
  return s3Client
}

function allowedRemoteHosts(): string[] {
  const hosts = [...REMOTE_HOSTS]
  const publicUrl = process.env.S3_PUBLIC_URL
  if (publicUrl && /^https?:\/\//.test(publicUrl)) {
    try {
      const parsed = new URL(publicUrl)
      if (parsed.protocol === 'https:') hosts.push(parsed.hostname)
    } catch {
      /* ignore malformed */
    }
  }
  return hosts
}

function mimeFromPath(filePath: string): string {
  return MIME_BY_EXT[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
}

function safeDecodeSegment(segment: string): string | null {
  try {
    const decoded = decodeURIComponent(segment)
    if (!decoded || decoded === '.' || decoded === '..' || decoded.includes('/') || decoded.includes('\\') || decoded.includes('\0')) {
      return null
    }
    return decoded
  } catch {
    return null
  }
}

type ImageTarget =
  | { kind: 'media'; key: string }
  | { kind: 'public'; filePath: string; contentType: string }
  | { kind: 'remote'; url: string }

function resolveTarget(raw: string): ImageTarget | null {
  // External whitelisted images (e.g. YouTube thumbnails) — never proxy arbitrary URLs.
  if (/^https?:\/\//i.test(raw)) {
    let parsed: URL
    try {
      parsed = new URL(raw)
    } catch {
      return null
    }
    if (parsed.protocol !== 'https:' || !allowedRemoteHosts().includes(parsed.hostname)) return null
    return { kind: 'remote', url: parsed.toString() }
  }

  if (!raw.startsWith('/') || raw.startsWith('//')) return null
  let url: URL
  try {
    url = new URL(raw, 'http://local')
  } catch {
    return null
  }

  const pathname = url.pathname
  const isMedia = MEDIA_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  if (isMedia) {
    const prefix = pathname.startsWith('/api/media/file/') ? '/api/media/file/' : '/media/'
    const segments = pathname.slice(prefix.length).split('/').map(safeDecodeSegment)
    if (!segments.length || segments.some((s) => s === null)) return null
    const key = segments.join('/')
    if (!key) return null
    return { kind: 'media', key }
  }

  if (PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    const segments = pathname.replace(/^\/+/, '').split('/').map(safeDecodeSegment)
    if (!segments.length || segments.some((s) => s === null)) return null
    const publicRoot = path.resolve(process.cwd(), 'public')
    const filePath = path.resolve(publicRoot, ...(segments as string[]))
    if (!filePath.startsWith(publicRoot + path.sep)) return null
    return { kind: 'public', filePath, contentType: mimeFromPath(filePath) }
  }

  return null
}

async function readSource(target: ImageTarget): Promise<{ buffer: Buffer; contentType: string }> {
  if (target.kind === 'remote') {
    const res = await fetch(target.url, {
      headers: { Accept: 'image/*,*/*;q=0.8', 'User-Agent': 'GracewoodImageProxy/1.0' },
      signal: AbortSignal.timeout(10_000),
      cache: 'no-store',
    })
    if (!res.ok) throw new Error(`remote image ${res.status}`)
    const contentType = res.headers.get('content-type') || 'application/octet-stream'
    if (!contentType.startsWith('image/')) throw new Error('remote image is not an image')
    const declared = Number(res.headers.get('content-length') || 0)
    if (declared > MAX_SOURCE_BYTES) throw new Error('remote image too large')
    const buffer = Buffer.from(await res.arrayBuffer())
    if (buffer.byteLength > MAX_SOURCE_BYTES) throw new Error('remote image too large')
    return { buffer, contentType }
  }

  if (target.kind === 'public') {
    return { buffer: await readFile(target.filePath), contentType: target.contentType }
  }

  const cfg = getS3Config()
  if (cfg) {
    const out = await getS3Client(cfg).send(new GetObjectCommand({ Bucket: cfg.bucket, Key: target.key }))
    if (!out.Body) throw new Error('empty media object')
    const buffer = Buffer.from(await out.Body.transformToByteArray())
    if (buffer.byteLength > MAX_SOURCE_BYTES) throw new Error('media object too large')
    return { buffer, contentType: out.ContentType || mimeFromPath(target.key) }
  }

  const root = path.resolve(process.cwd(), 'media')
  const filePath = path.resolve(root, target.key)
  if (!filePath.startsWith(root + path.sep)) throw new Error('invalid media key')
  return { buffer: await readFile(filePath), contentType: mimeFromPath(filePath) }
}

/* ------------------------------------------------------------------ */
/* optimisation queue + disk cache                                     */
/* ------------------------------------------------------------------ */

type OptimizedImage = { buffer: Buffer; contentType: string }

const inflight = new Map<string, Promise<OptimizedImage>>()
let encodeQueue: Promise<unknown> = Promise.resolve()

/** Serialise sharp jobs: on a 1-vCPU box parallel encodes thrash and starve SSR. */
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = encodeQueue.then(task, task)
  encodeQueue = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

function cacheFile(key: string): string {
  return path.join(CACHE_DIR, `${key}.webp`)
}

async function readCache(key: string): Promise<Buffer | null> {
  try {
    return await readFile(cacheFile(key))
  } catch {
    return null
  }
}

async function writeCache(key: string, buffer: Buffer): Promise<void> {
  try {
    await mkdir(CACHE_DIR, { recursive: true })
    const target = cacheFile(key)
    const tmp = `${target}.${process.pid}.${Date.now()}.tmp`
    await writeFile(tmp, buffer)
    await rename(tmp, target)
  } catch (err) {
    console.warn('[img] cache write failed', err instanceof Error ? err.message : err)
  }
}

async function optimize(target: ImageTarget, width: number, quality: number): Promise<OptimizedImage> {
  const source = await readSource(target)
  // Leave animated images and SVGs untouched: re-encoding would drop animation or flatten vectors.
  if (!source.contentType.startsWith('image/') || source.contentType.includes('svg')) return source
  return enqueue(async () => {
    try {
      const image = sharp(source.buffer, { failOn: 'none', sequentialRead: true }).rotate()
      const meta = await image.metadata()
      if ((meta.pages ?? 1) > 1) return source
      const buffer = await image
        .resize({ width, withoutEnlargement: true })
        // effort 1 is 3-5x faster than sharp's default (4) on the production VPS; file size is ~15-20% larger.
        .webp({ quality, effort: 1 })
        .toBuffer()
      return { buffer, contentType: 'image/webp' }
    } catch (err) {
      console.error('[img] optimize failed, serving source', err instanceof Error ? err.message : err)
      return source
    }
  })
}

/* ------------------------------------------------------------------ */
/* route handler                                                       */
/* ------------------------------------------------------------------ */

const BAD_REQUEST = () => new Response('Bad request', { status: 400 })
const NOT_FOUND = () => new Response('Not found', { status: 404 })

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams
  const src = sp.get('src')
  const width = Number(sp.get('w'))
  const rawQuality = Number(sp.get('q') ?? 75)

  if (!src || src.length > 2048 || !Number.isInteger(width) || !ALLOWED_WIDTHS.has(width)) return BAD_REQUEST()
  const quality = Number.isFinite(rawQuality) ? Math.min(90, Math.max(30, Math.round(rawQuality))) : 75

  const target = resolveTarget(src)
  if (!target) return BAD_REQUEST()

  const hash = createHash('sha256').update([CACHE_VERSION, src, width, quality].join('|')).digest('hex')
  const etag = `"${hash}"`
  const cacheHeaders = {
    'Cache-Control': 'public, max-age=2592000, stale-while-revalidate=604800',
    ETag: etag,
    'X-Content-Type-Options': 'nosniff',
  }

  if (req.headers.get('if-none-match') === etag) {
    return new Response(null, { status: 304, headers: cacheHeaders })
  }

  let result: OptimizedImage | null = null
  const cached = await readCache(hash)
  if (cached) {
    result = { buffer: cached, contentType: 'image/webp' }
  } else {
    let pending = inflight.get(hash)
    if (!pending) {
      pending = optimize(target, width, quality)
        .then(async (out) => {
          if (out.contentType === 'image/webp') await writeCache(hash, out.buffer)
          return out
        })
        .finally(() => inflight.delete(hash))
      inflight.set(hash, pending)
    }
    try {
      result = await pending
    } catch (err) {
      const name = (err as { name?: string; Code?: string })?.name || (err as { Code?: string })?.Code
      if (name === 'NoSuchKey' || name === 'NotFound' || (err as NodeJS.ErrnoException)?.code === 'ENOENT') {
        return NOT_FOUND()
      }
      console.error('[img] source read failed', err instanceof Error ? err.message : err)
      return new Response('Image unavailable', { status: 502 })
    }
  }

  return new Response(new Uint8Array(result.buffer), {
    status: 200,
    headers: {
      ...cacheHeaders,
      'Content-Type': result.contentType,
      'Content-Length': String(result.buffer.byteLength),
    },
  })
}
