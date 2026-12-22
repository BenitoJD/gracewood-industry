import crypto from 'crypto'
import { NextResponse, type NextRequest } from 'next/server'
import config from '@payload-config'
import { getPayload } from 'payload'
import { z } from 'zod'
import {
  TRACKABLE_EVENTS,
  VISITOR_COOKIE,
  getClientIp,
  getVisitorIdFromRequest,
  hashIp,
  isBotUserAgent,
  recordVisitorEvent,
} from '@/lib/visitor-tracking'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const eventSchema = z.object({
  type: z.enum(TRACKABLE_EVENTS as [(typeof TRACKABLE_EVENTS)[number], ...(typeof TRACKABLE_EVENTS)[number][]]),
  path: z.string().max(600).optional(),
  url: z.string().max(1500).optional(),
  title: z.string().max(300).optional(),
  referrer: z.string().max(700).optional(),
  meta: z.record(z.string(), z.unknown()).optional(),
})

type Bucket = { count: number; resetAt: number }
const rateBuckets = new Map<string, Bucket>()
const RATE_LIMIT_MAX = 300
const RATE_WINDOW_MS = 10 * 60 * 1000

function rateLimited(key: string): boolean {
  const now = Date.now()
  const bucket = rateBuckets.get(key)
  if (!bucket || bucket.resetAt < now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return false
  }
  bucket.count += 1
  if (rateBuckets.size > 5000) {
    for (const [k, b] of rateBuckets) if (b.resetAt < now) rateBuckets.delete(k)
  }
  return bucket.count > RATE_LIMIT_MAX
}

function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin')
  if (!origin) return true
  try {
    const originHost = new URL(origin).hostname.replace(/^www\./i, '').toLowerCase()
    const allowed = new Set<string>()
    for (const value of [req.headers.get('host'), req.nextUrl.host, process.env.SITE_URL, process.env.NEXT_PUBLIC_SITE_URL]) {
      if (!value) continue
      try {
        allowed.add(new URL(value.includes('://') ? value : `https://${value}`).hostname.replace(/^www\./i, '').toLowerCase())
      } catch {
        /* ignore */
      }
    }
    return allowed.has(originHost)
  } catch {
    return false
  }
}

function withVisitorCookie(res: NextResponse, visitorId: string): NextResponse {
  res.cookies.set({
    name: VISITOR_COOKIE,
    value: visitorId,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })
  return res
}

/** Return this browser's silently saved drafts (price calculator + finish finder). */
export async function GET(req: NextRequest) {
  const visitorId = getVisitorIdFromRequest(req)
  if (!visitorId) {
    return NextResponse.json({ ok: true, estimateDraft: null, quizDraft: null }, { headers: { 'Cache-Control': 'no-store' } })
  }
  try {
    const payload = await getPayload({ config })
    const found = await payload.find({
      collection: 'visitor-sessions',
      where: { visitorId: { equals: visitorId } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const session = found.docs[0]
    return NextResponse.json(
      {
        ok: true,
        estimateDraft: session?.estimateDraft ?? null,
        quizDraft: session?.quizDraft ?? null,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (err) {
    console.error('[track] read failed', err)
    return NextResponse.json({ ok: false, error: 'Unable to load visitor state' }, { status: 500 })
  }
}

/** Record a first-party anonymous event (page view, scroll depth, click telemetry, saved drafts). */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Forbidden origin' }, { status: 403 })
  }

  let json: unknown
  try {
    json = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  }

  const parsed = eventSchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid event' }, { status: 422 })
  }
  const data = parsed.data

  // Never store oversized payloads (e.g. abused estimate quantities).
  if (data.meta) {
    try {
      if (JSON.stringify(data.meta).length > 12_000) {
        return NextResponse.json({ ok: false, error: 'Event too large' }, { status: 413 })
      }
    } catch {
      return NextResponse.json({ ok: false, error: 'Invalid event' }, { status: 400 })
    }
  }

  const ua = req.headers.get('user-agent') || ''
  if (isBotUserAgent(ua)) {
    return NextResponse.json({ ok: true, skipped: 'bot' })
  }

  const ipHash = hashIp(getClientIp(req))
  if (rateLimited(ipHash)) {
    return NextResponse.json({ ok: true, skipped: 'rate_limited' })
  }

  const existingVisitorId = getVisitorIdFromRequest(req)
  const visitorId = existingVisitorId ?? crypto.randomUUID()

  try {
    const payload = await getPayload({ config })
    await recordVisitorEvent(payload, {
      req,
      visitorId,
      event: {
        type: data.type as (typeof TRACKABLE_EVENTS)[number],
        path: data.path,
        url: data.url,
        title: data.title,
        referrer: data.referrer,
        meta: data.meta,
      },
    })
    const res = NextResponse.json({ ok: true })
    if (!existingVisitorId) withVisitorCookie(res, visitorId)
    return res
  } catch (err) {
    console.error('[track] record failed', err)
    return NextResponse.json({ ok: false, error: 'Unable to record event' }, { status: 500 })
  }
}
