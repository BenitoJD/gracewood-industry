import type { NextRequest } from 'next/server'
import { GET as mediaGet } from '@/app/media/[...path]/route'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Admin/upload preview compatibility route.
 * Payload's admin UI requests image thumbnails at `/api/media/file/<filename>`, while production
 * serves media from object storage through `/media/<key>`. Delegate to the same streaming handler
 * so admin thumbnails and legacy `/api/media/file/*` URLs work in production too.
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ filename: string[] }> }) {
  const { filename } = await ctx.params
  let segments: string[]
  try {
    segments = (filename || []).map((segment) => decodeURIComponent(segment))
  } catch {
    return new Response('Bad request', { status: 400 })
  }
  if (!segments.length || segments.some((segment) => !segment || segment === '.' || segment === '..' || segment.includes('/') || segment.includes('\\') || segment.includes('\0'))) {
    return new Response('Not found', { status: 404 })
  }
  return mediaGet(req, { params: Promise.resolve({ path: segments }) })
}
