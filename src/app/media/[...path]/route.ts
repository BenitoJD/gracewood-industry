import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3'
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

/**
 * Public media streaming: `/media/<key>` → MinIO/S3 bucket (private bucket, server-side fetch).
 * Keeps next/image's optimizer working with same-origin paths and hides object storage from the internet.
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const cfg = getConfig()
  if (!cfg) return new Response('Not found', { status: 404 })

  const { path } = await ctx.params
  let key: string
  try {
    key = (path || []).map((segment) => decodeURIComponent(segment)).join('/')
  } catch {
    return new Response('Bad request', { status: 400 })
  }
  if (!key || key.startsWith('/') || key.includes('..') || key.includes('\0') || key.includes('\\')) {
    return new Response('Bad request', { status: 400 })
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
