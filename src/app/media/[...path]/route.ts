import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import type { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

type S3Config = { endpoint: string; bucket: string; accessKeyId: string; secretAccessKey: string; region: string }

let client: S3Client | null = null
let clientKey = ''

function getConfig(): S3Config | null {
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

function getClient(cfg: S3Config): S3Client {
  const key = `${cfg.endpoint}|${cfg.region}|${cfg.accessKeyId}`
  if (!client || clientKey !== key) {
    client = new S3Client({
      endpoint: cfg.endpoint,
      region: cfg.region,
      forcePathStyle: true,
      credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
      maxAttempts: 2,
    })
    clientKey = key
  }
  return client
}

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
}

/** Parse a single-range `bytes=start-end` header into concrete offsets. */
function parseRange(header: string, size: number): { start: number; end: number } | null | 'invalid' {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim())
  if (!m) return null
  const [, rawStart, rawEnd] = m
  if (!rawStart && !rawEnd) return 'invalid'
  let start: number
  let end: number
  if (!rawStart) {
    const suffix = Number(rawEnd)
    if (!Number.isFinite(suffix) || suffix <= 0) return 'invalid'
    start = Math.max(0, size - suffix)
    end = size - 1
  } else {
    start = Number(rawStart)
    end = rawEnd ? Number(rawEnd) : size - 1
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) return 'invalid'
    end = Math.min(end, size - 1)
  }
  return { start, end }
}

/** Local-disk fallback for development / CI when object storage is not configured. */
async function serveLocal(filePath: string, req: NextRequest): Promise<Response> {
  let info: Awaited<ReturnType<typeof stat>>
  try {
    info = await stat(filePath)
  } catch {
    return new Response('Not found', { status: 404 })
  }
  if (!info.isFile()) return new Response('Not found', { status: 404 })

  const size = info.size
  const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
  const headers = new Headers({
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  })
  const rangeHeader = req.headers.get('range')
  const range = rangeHeader ? parseRange(rangeHeader, size) : null
  if (range === 'invalid') {
    headers.set('Content-Range', `bytes */${size}`)
    return new Response(null, { status: 416, headers })
  }
  if (range) {
    headers.set('Content-Length', String(range.end - range.start + 1))
    headers.set('Content-Range', `bytes ${range.start}-${range.end}/${size}`)
    const stream = Readable.toWeb(createReadStream(filePath, { start: range.start, end: range.end })) as ReadableStream<Uint8Array>
    return new Response(stream, { status: 206, headers })
  }
  headers.set('Content-Length', String(size))
  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream<Uint8Array>
  return new Response(stream, { status: 200, headers })
}

/**
 * Public media streaming: `/media/<key>` → MinIO/S3 bucket (private bucket, server-side fetch).
 * Keeps next/image's optimizer working with same-origin paths and hides object storage from the internet.
 * Without S3 credentials (local dev / CI) files are streamed from `./media` with Range support.
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await ctx.params
  let key: string
  try {
    key = (segments || []).map((segment) => decodeURIComponent(segment)).join('/')
  } catch {
    return new Response('Bad request', { status: 400 })
  }
  if (!key || key.startsWith('/') || key.includes('..') || key.includes('\0') || key.includes('\\')) {
    return new Response('Bad request', { status: 400 })
  }

  const cfg = getConfig()
  if (!cfg) {
    const root = path.resolve(process.cwd(), 'media')
    const filePath = path.resolve(root, key)
    if (!filePath.startsWith(root + path.sep)) return new Response('Bad request', { status: 400 })
    return serveLocal(filePath, req)
  }

  const range = req.headers.get('range') || undefined
  try {
    const out = await getClient(cfg).send(new GetObjectCommand({ Bucket: cfg.bucket, Key: key, Range: range }))
    if (!out.Body) return new Response('Not found', { status: 404 })
    const headers = new Headers()
    if (out.ContentType) headers.set('Content-Type', out.ContentType)
    if (out.ContentLength !== undefined) headers.set('Content-Length', String(out.ContentLength))
    if (out.ETag) headers.set('ETag', out.ETag)
    if (out.LastModified) headers.set('Last-Modified', out.LastModified.toUTCString())
    if (out.ContentRange) headers.set('Content-Range', out.ContentRange)
    if (out.AcceptRanges) headers.set('Accept-Ranges', out.AcceptRanges)
    headers.set('Cache-Control', 'public, max-age=31536000, immutable')
    headers.set('X-Content-Type-Options', 'nosniff')
    const body = out.Body.transformToWebStream() as ReadableStream<Uint8Array>
    return new Response(body, { status: out.ContentRange ? 206 : 200, headers })
  } catch (err) {
    const name = (err as { name?: string })?.name
    if (name === 'NoSuchKey' || name === 'NotFound') return new Response('Not found', { status: 404 })
    console.error('[media] upstream fetch failed', name, err instanceof Error ? err.message : err)
    return new Response('Media unavailable', { status: 502 })
  }
}
