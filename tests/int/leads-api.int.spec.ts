// @vitest-environment node
import { NextRequest } from 'next/server'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { POST as postLead } from '@/app/api/leads/route'
import { TEST_PREFIX, cleanupTestLeads, testPayload, uniqueIp, uniquePhone } from '../helpers/test-payload'

let payload: Payload

function jsonReq(body: Record<string, unknown>, ip = uniqueIp()) {
  return new NextRequest('http://localhost:3000/api/leads', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })
}

function validBody(over: Record<string, unknown> = {}) {
  return {
    name: `${TEST_PREFIX} Lead`,
    phone: uniquePhone(),
    city: 'Nagercoil',
    source: 'free_estimate',
    consent: true,
    formStartedAt: Date.now() - 5000,
    message: 'Automated integration test lead',
    ...over,
  }
}

async function call(body: Record<string, unknown>, ip?: string) {
  const res = await postLead(jsonReq(body, ip))
  return { status: res.status, data: (await res.json()) as Record<string, any> }
}

beforeAll(async () => {
  payload = await testPayload()
  await cleanupTestLeads(payload)
})

afterAll(async () => {
  await cleanupTestLeads(payload)
})

describe('POST /api/leads: validation', () => {
  it('rejects a missing consent flag', async () => {
    const { status, data } = await call(validBody({ consent: false }))
    expect(status).toBe(422)
    expect(data.ok).toBe(false)
    expect(data.field).toBe('consent')
  })

  it('rejects an invalid phone number', async () => {
    const { status, data } = await call(validBody({ phone: '12345' }))
    expect(status).toBe(422)
    expect(data.field).toBe('phone')
  })

  it('rejects an invalid email address', async () => {
    const { status, data } = await call(validBody({ email: 'not-an-email' }))
    expect(status).toBe(422)
    expect(data.field).toBe('email')
  })

  it('rejects a too-short name', async () => {
    const { status, data } = await call(validBody({ name: 'A' }))
    expect(status).toBe(422)
    expect(data.field).toBe('name')
  })

  it('rejects submissions that arrive impossibly fast (bot timing)', async () => {
    const { status, data } = await call(validBody({ formStartedAt: Date.now() - 100 }))
    expect(status).toBe(400)
    expect(data.ok).toBe(false)
  })

  it('silently accepts honeypot submissions without creating a lead', async () => {
    const phone = uniquePhone()
    const { status, data } = await call(validBody({ phone, website: 'http://spam.example' }))
    expect(status).toBe(200)
    expect(data.reference).toBe('GW-00000')
    const found = await payload.find({
      collection: 'leads',
      where: { phone: { equals: `+91${phone}` } },
      limit: 1,
      depth: 0,
    })
    expect(found.totalDocs).toBe(0)
  })
})

describe('POST /api/leads: creation flow', () => {
  it('creates a normalised lead with attribution, consent and a system activity', async () => {
    const phone = uniquePhone()
    const { status, data } = await call(
      validBody({
        name: `${TEST_PREFIX} Priya`,
        phone,
        email: 'priya@example.com',
        city: 'Tirunelveli',
        source: 'estimate',
        bhk: '3BHK',
        budget: '10-15l',
        timeline: '1-3-months',
        estimateSnapshot: { total: 1539000, tier: 'Signature' },
        pageUrl: 'https://gracewoodindustry.in/estimate',
        utmSource: 'google',
        utmMedium: 'cpc',
        utmCampaign: 'interiors-nagercoil',
        gclid: 'abc123',
      }),
    )
    expect(status).toBe(200)
    expect(data.ok).toBe(true)
    expect(data.reference).toMatch(/^GW-\d{5}$/)

    const lead = await payload.findByID({ collection: 'leads', id: data.id, depth: 0 })
    expect(lead.name).toBe(`${TEST_PREFIX} Priya`)
    // 10-digit local number normalised to +91 E.164
    expect(lead.phone).toBe(`+91${phone}`)
    expect(lead.city).toBe('Tirunelveli')
    expect(lead.source).toBe('estimate')
    expect(lead.stage).toBe('new')
    expect(lead.priority).toBe('high')
    expect(lead.tags).toContain('hot')
    expect(lead.bhk).toBe('3BHK')
    expect(lead.estimateSnapshot).toEqual({ total: 1539000, tier: 'Signature' })
    expect(lead.attribution?.utmSource).toBe('google')
    expect(lead.attribution?.utmCampaign).toBe('interiors-nagercoil')
    expect(lead.attribution?.gclid).toBe('abc123')
    expect(lead.attribution?.pageUrl).toBe('https://gracewoodindustry.in/estimate')
    expect(lead.attribution?.consentVersion).toBe('v1')
    expect(lead.attribution?.consentAt).toBeTruthy()
    expect(lead.attribution?.ipHash).toBeTruthy()
    expect(lead.attribution?.spamStatus).toBe('clean')

    const activities = await payload.find({ collection: 'lead-activities', where: { lead: { equals: data.id } }, depth: 0 })
    expect(activities.totalDocs).toBeGreaterThanOrEqual(1)
    expect(activities.docs.some((a) => a.kind === 'system' && /Lead received via Job-work estimate/.test(a.body || ''))).toBe(true)
  })

  it('links package interest and defaults interestLabel to the package title', async () => {
    const pkgs = await payload.find({ collection: 'packages', where: { slug: { equals: 'complete-panel-kit' } }, limit: 1, depth: 0 })
    const pkg = pkgs.docs[0]
    const { status, data } = await call(validBody({ source: 'package_enquiry', packageInterest: pkg.id }))
    expect(status).toBe(200)
    const lead = await payload.findByID({ collection: 'leads', id: data.id, depth: 0 })
    expect(lead.packageInterest).toBe(pkg.id)
    expect(lead.interestLabel).toBe(pkg.title)
  })

  it('flags a repeat enquiry from the same phone as a possible duplicate', async () => {
    const phone = uniquePhone()
    const first = await call(validBody({ name: `${TEST_PREFIX} First`, phone }))
    expect(first.status).toBe(200)
    const second = await call(validBody({ name: `${TEST_PREFIX} Second`, phone }))
    expect(second.status).toBe(200)
    const lead2 = await payload.findByID({ collection: 'leads', id: second.data.id, depth: 0 })
    expect(lead2.duplicateOf).toBe(first.data.id)
  })

  it('rate limits bursts from the same IP (15 allowed, 16th blocked)', async () => {
    const ip = uniqueIp('172')
    const statuses: number[] = []
    for (let i = 0; i < 16; i++) {
      const { status } = await call(validBody({ name: `${TEST_PREFIX} Burst ${i}`, phone: uniquePhone() }), ip)
      statuses.push(status)
    }
    expect(statuses.slice(0, 15).every((s) => s === 200)).toBe(true)
    expect(statuses[15]).toBe(429)
  })

  it('accepts a minimal callback request (name, phone, consent only)', async () => {
    const { status, data } = await call({ name: `${TEST_PREFIX} Callback`, phone: uniquePhone(), source: 'callback', consent: true, formStartedAt: Date.now() - 3000 })
    expect(status).toBe(200)
    const lead = await payload.findByID({ collection: 'leads', id: data.id, depth: 0 })
    expect(lead.source).toBe('callback')
    expect(lead.priority).toBe('normal')
  })

  it('returns 400 for malformed JSON bodies', async () => {
    const req = new NextRequest('http://localhost:3000/api/leads', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': uniqueIp() },
      body: '{not valid json',
    })
    const res = await postLead(req)
    expect(res.status).toBe(400)
  })
})
