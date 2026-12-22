import crypto from 'crypto'
import { revalidatePath, revalidateTag } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import { CMS_CACHE_TAG } from '@/lib/cache'
import { purgeHtmlCache } from '@/lib/revalidate'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function authorized(req: NextRequest): boolean {
  const secret = process.env.PAYLOAD_SECRET
  const header = req.headers.get('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!secret || !token) return false
  // Compare fixed-length digests so the check is timing-safe regardless of input length.
  const a = crypto.createHash('sha256').update(token).digest()
  const b = crypto.createHash('sha256').update(secret).digest()
  return crypto.timingSafeEqual(a, b)
}

/**
 * Internal cache-invalidation endpoint for operational scripts (seed/sync jobs, content fixes)
 * that write to Postgres outside a Next.js request.
 *
 *   POST /api/revalidate
 *   Authorization: Bearer <PAYLOAD_SECRET>
 */
export async function POST(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }
  revalidateTag(CMS_CACHE_TAG, { expire: 0 })
  revalidatePath('/', 'layout')
  await purgeHtmlCache()
  return NextResponse.json({ ok: true, revalidated: true })
}
