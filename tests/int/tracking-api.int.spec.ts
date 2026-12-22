// @vitest-environment node
import crypto from 'crypto'
import { NextRequest } from 'next/server'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { GET as getTrack, POST as postTrack } from '@/app/api/track/route'
import { POST as postLead } from '@/app/api/leads/route'
import { TrackingEvents } from '@/collections/TrackingEvents'
import { VisitorSessions } from '@/collections/VisitorSessions'
import { QUIZ_QUESTIONS } from '@/lib/quiz'
import { TEST_PREFIX, cleanupTestLeads, testPayload, uniqueIp, uniquePhone } from '../helpers/test-payload'

let payload: Payload
const visitorIds: string[] = []

const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'

function newVisitorId(): string {
  const id = crypto.randomUUID()
  visitorIds.push(id)
  return id
}

function trackReq(body: Record<string, unknown>, visitorId?: string, opts?: { ua?: string; ip?: string; origin?: string }) {
  const headers = new Headers({
    'content-type': 'application/json',
    'user-agent': opts?.ua ?? CHROME_UA,
    'x-forwarded-for': opts?.ip ?? uniqueIp(),
    host: 'localhost:3000',
  })
  if (visitorId) headers.set('cookie', `gw_vid=${visitorId}`)
  if (opts?.origin) headers.set('origin', opts.origin)
  return new NextRequest('http://localhost:3000/api/track', { method: 'POST', headers, body: JSON.stringify(body) })
}

function getTrackReq(visitorId?: string) {
  const headers = new Headers({ host: 'localhost:3000' })
  if (visitorId) headers.set('cookie', `gw_vid=${visitorId}`)
  return new NextRequest('http://localhost:3000/api/track', { method: 'GET', headers })
}

async function post(body: Record<string, unknown>, visitorId?: string, opts?: { ua?: string; ip?: string; origin?: string }) {
  const res = await postTrack(trackReq(body, visitorId, opts))
  return { status: res.status, data: (await res.json()) as Record<string, any>, res }
}

async function getState(visitorId?: string) {
  const res = await getTrack(getTrackReq(visitorId))
  return { status: res.status, data: (await res.json()) as Record<string, any> }
}

async function sessionFor(visitorId: string) {
  const found = await payload.find({
    collection: 'visitor-sessions',
    where: { visitorId: { equals: visitorId } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return found.docs[0] ?? null
}

beforeAll(async () => {
  payload = await testPayload()
})

afterAll(async () => {
  if (visitorIds.length) {
    await payload.delete({ collection: 'tracking-events', where: { visitorId: { in: visitorIds } } }).catch(() => undefined)
    await payload.delete({ collection: 'visitor-sessions', where: { visitorId: { in: visitorIds } } }).catch(() => undefined)
  }
  await cleanupTestLeads(payload)
})

describe('POST /api/track: automatic visitor capture', () => {
  it('creates an anonymous session and page-view event with first-touch attribution', async () => {
    const visitorId = newVisitorId()
    const { status, data } = await post(
      {
        type: 'page_view',
        path: '/products',
        url: 'https://gracewoodindustry.in/products?utm_source=google&utm_medium=cpc&utm_campaign=rates',
        referrer: 'https://www.google.com/',
        meta: { title: 'Products', language: 'en-IN', screen: '390x844' },
      },
      visitorId,
      {
        ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
      },
    )
    expect(status).toBe(200)
    expect(data.ok).toBe(true)

    const session = await sessionFor(visitorId)
    expect(session).toBeTruthy()
    expect(session?.landingPage).toBe('/products')
    expect(session?.utmSource).toBe('google')
    expect(session?.utmMedium).toBe('cpc')
    expect(session?.utmCampaign).toBe('rates')
    expect(session?.referrer).toBe('https://www.google.com/')
    expect(session?.pageViewCount).toBe(1)
    expect(session?.eventCount).toBe(1)
    expect(session?.engagement).toBe('cold')
    expect(session?.device).toBe('mobile')
    expect(session?.language).toBe('en-IN')
    expect(session?.ipHash).toMatch(/^[0-9a-f]{32}$/)

    const events = await payload.find({
      collection: 'tracking-events',
      where: { visitorId: { equals: visitorId } },
      overrideAccess: true,
      depth: 0,
    })
    expect(events.totalDocs).toBe(1)
    expect(events.docs[0].type).toBe('page_view')
    expect(events.docs[0].path).toBe('/products')
    expect(events.docs[0].title).toBe('Products')
  })

  it('saves estimator drafts server-side with computed totals and marks the visitor hot', async () => {
    const visitorId = newVisitorId()
    await post({ type: 'page_view', path: '/estimate', url: 'https://gracewoodindustry.in/estimate' }, visitorId)
    const saved = await post(
      {
        type: 'estimate_progress',
        path: '/estimate',
        meta: { quantities: { 'double-side-laminate': '2', 'cutting-charge': '1', 'not-a-real-item': '9' } },
      },
      visitorId,
    )
    expect(saved.status).toBe(200)

    const session = await sessionFor(visitorId)
    expect(session?.engagement).toBe('hot')
    expect(session?.estimateSummary).toContain('₹1,030')
    expect(session?.estimateDraft).toMatchObject({ total: 1030, itemCount: 2 })
    expect((session?.estimateDraft as Record<string, any>)?.quantities).toEqual({
      'double-side-laminate': '2',
      'cutting-charge': '1',
    })

    const state = await getState(visitorId)
    expect(state.status).toBe(200)
    expect(state.data.ok).toBe(true)
    expect(state.data.estimateDraft?.quantities).toEqual({
      'double-side-laminate': '2',
      'cutting-charge': '1',
    })

    // Clearing quantities clears the saved draft.
    await post({ type: 'estimate_progress', path: '/estimate', meta: { quantities: {} } }, visitorId)
    const cleared = await sessionFor(visitorId)
    expect(cleared?.estimateDraft).toBeNull()
    expect(cleared?.estimateSummary).toBeNull()
    expect((await getState(visitorId)).data.estimateDraft).toBeNull()
  })

  it('saves finish-finder progress and the final style result', async () => {
    const visitorId = newVisitorId()
    await post({ type: 'page_view', path: '/style-quiz' }, visitorId)
    await post({ type: 'quiz_progress', path: '/style-quiz', meta: { answers: [0, 0] } }, visitorId)
    let session = await sessionFor(visitorId)
    expect(session?.quizSummary).toContain('2/')
    expect(session?.quizDraft).toMatchObject({ step: 2, completed: false })

    const answers = QUIZ_QUESTIONS.map(() => 0)
    await post({ type: 'quiz_progress', path: '/style-quiz', meta: { answers } }, visitorId)
    session = await sessionFor(visitorId)
    expect(session?.quizSummary).toContain('Contemporary')
    expect(session?.quizDraft).toMatchObject({ completed: true, style: 'Contemporary' })
    expect(session?.engagement).toBe('hot')

    const state = await getState(visitorId)
    expect(state.data.quizDraft?.style).toBe('Contemporary')
  })

  it('counts page views and events, including click and scroll telemetry', async () => {
    const visitorId = newVisitorId()
    await post({ type: 'page_view', path: '/' }, visitorId)
    await post({ type: 'scroll_depth', path: '/', meta: { depth: 50 } }, visitorId)
    await post(
      { type: 'whatsapp_click', path: '/', meta: { href: 'https://wa.me/916374043346', label: 'Chat on WhatsApp' } },
      visitorId,
    )
    await post({ type: 'call_click', path: '/', meta: { href: 'tel:+916374043346' } }, visitorId)
    const second = await post({ type: 'page_view', path: '/contact' }, visitorId)

    // A session is created on the first page view; subsequent events update it.
    expect(second.status).toBe(200)
    const session = await sessionFor(visitorId)
    expect(session?.pageViewCount).toBe(2)
    expect(session?.eventCount).toBe(5)
    expect(session?.lastPage).toBe('/contact')
    expect(session?.engagement).toBe('warm')

    const events = await payload.find({
      collection: 'tracking-events',
      where: { visitorId: { equals: visitorId } },
      sort: 'createdAt',
      overrideAccess: true,
      depth: 0,
      limit: 20,
    })
    expect(events.docs.map((e) => e.type)).toEqual([
      'page_view',
      'scroll_depth',
      'whatsapp_click',
      'call_click',
      'page_view',
    ])
  })

  it('ignores bots, rejects oversized payloads and blocks cross-origin posts', async () => {
    const botVisitor = newVisitorId()
    const bot = await post(
      { type: 'page_view', path: '/' },
      botVisitor,
      { ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
    )
    expect(bot.status).toBe(200)
    expect(bot.data.skipped).toBe('bot')
    expect(await sessionFor(botVisitor)).toBeNull()

    const blocked = await post({ type: 'page_view', path: '/' }, newVisitorId(), { origin: 'https://evil.example' })
    expect(blocked.status).toBe(403)

    const invalid = await post({ type: 'not_an_event', path: '/' }, newVisitorId())
    expect(invalid.status).toBe(422)

    const huge = await post(
      { type: 'estimate_progress', path: '/estimate', meta: { quantities: { 'cutting-charge': '9'.repeat(20000) } } },
      newVisitorId(),
    )
    expect(huge.status).toBe(413)
  })

  it('issues a visitor cookie when an event arrives without one', async () => {
    const res = await postTrack(trackReq({ type: 'page_view', path: '/estimate' }))
    expect(res.status).toBe(200)
    const setCookie = res.headers.get('set-cookie') || ''
    expect(setCookie).toContain('gw_vid=')
    expect(setCookie).toContain('HttpOnly')
    const match = setCookie.match(/gw_vid=([0-9a-f-]{36})/i)
    expect(match?.[1]).toBeTruthy()
    if (match?.[1]) {
      visitorIds.push(match[1])
      expect(await sessionFor(match[1])).toBeTruthy()
    }
  })
})

describe('lead linking and attribution', () => {
  it('links a submitted lead to the visitor session and backfills first-touch attribution', async () => {
    const visitorId = newVisitorId()
    const phone = uniquePhone()
    await post(
      {
        type: 'page_view',
        path: '/estimate',
        url: 'https://gracewoodindustry.in/estimate?utm_source=meta&utm_medium=paid&utm_campaign=cnc-leads&utm_term=cnc%20job%20work&utm_content=carousel',
        referrer: 'https://www.instagram.com/',
      },
      visitorId,
    )
    await post({ type: 'estimate_progress', path: '/estimate', meta: { quantities: { 'cutting-charge': '4' } } }, visitorId)

    const ip = uniqueIp()
    const leadRes = await postLead(
      new NextRequest('http://localhost:3000/api/leads', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-forwarded-for': ip,
          cookie: `gw_vid=${visitorId}`,
          'user-agent': CHROME_UA,
        },
        body: JSON.stringify({
          name: `${TEST_PREFIX} Tracked Lead`,
          phone,
          city: 'Nagercoil',
          source: 'estimate',
          consent: true,
          formStartedAt: Date.now() - 5000,
          pageUrl: 'https://gracewoodindustry.in/contact',
        }),
      }),
    )
    const leadData = (await leadRes.json()) as Record<string, any>
    expect(leadRes.status).toBe(200)
    expect(leadData.ok).toBe(true)

    const lead = await payload.findByID({ collection: 'leads', id: leadData.id, depth: 0, overrideAccess: true })
    expect(lead.attribution?.visitorId).toBe(visitorId)
    expect(lead.attribution?.landingPage).toBe('/estimate')
    expect(lead.attribution?.utmSource).toBe('meta')
    expect(lead.attribution?.utmMedium).toBe('paid')
    expect(lead.attribution?.utmCampaign).toBe('cnc-leads')
    expect(lead.attribution?.utmTerm).toBe('cnc job work')
    expect(lead.attribution?.utmContent).toBe('carousel')
    expect(lead.attribution?.referrer).toBe('https://www.instagram.com/')

    const session = await sessionFor(visitorId)
    expect(session?.engagement).toBe('lead')
    expect(session?.lead).toBe(leadData.id)

    // Further anonymous events must not downgrade a converted session.
    await post({ type: 'page_view', path: '/products' }, visitorId)
    expect((await sessionFor(visitorId))?.engagement).toBe('lead')
  })
})

describe('admin-only visibility', () => {
  it('exposes visitor sessions and tracking events to admins only', async () => {
    const readSessions = VisitorSessions.access!.read as (args: { req: { user: unknown } }) => unknown
    const readEvents = TrackingEvents.access!.read as (args: { req: { user: unknown } }) => unknown
    expect(readSessions({ req: { user: { role: 'admin' } } })).toBe(true)
    expect(readEvents({ req: { user: { role: 'admin' } } })).toBe(true)
    for (const role of ['editor', 'sales', 'viewer']) {
      expect(readSessions({ req: { user: { role } } })).toBe(false)
      expect(readEvents({ req: { user: { role } } })).toBe(false)
    }
    expect(readSessions({ req: { user: null } })).toBe(false)
    expect(readEvents({ req: { user: null } })).toBe(false)
  })

  it('rejects public REST writes and non-admin reads at the data layer', async () => {
    const visitorId = newVisitorId()
    await post({ type: 'page_view', path: '/' }, visitorId)
    await expect(
      payload.create({
        collection: 'visitor-sessions',
        overrideAccess: false,
        data: { visitorId: newVisitorId(), firstSeenAt: new Date().toISOString(), lastSeenAt: new Date().toISOString() },
      }),
    ).rejects.toThrow()
    await expect(payload.find({ collection: 'visitor-sessions', overrideAccess: false })).rejects.toThrow()
    await expect(payload.find({ collection: 'tracking-events', overrideAccess: false })).rejects.toThrow()

    const viewer = await payload.create({
      collection: 'users',
      data: {
        name: 'TST visitor viewer',
        email: `tst-viewer-${Date.now().toString(36)}@gracewood.test`,
        password: 'TestPass123!',
        role: 'viewer',
      },
      overrideAccess: true,
    })
    try {
      await expect(
        payload.find({ collection: 'visitor-sessions', overrideAccess: false, user: viewer as never }),
      ).rejects.toThrow()
    } finally {
      await payload.delete({ collection: 'users', id: viewer.id, overrideAccess: true }).catch(() => undefined)
    }
  })
})
