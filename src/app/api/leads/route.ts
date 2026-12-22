import crypto from 'crypto'
import { NextResponse, type NextRequest } from 'next/server'
import config from '@payload-config'
import { getPayload } from 'payload'
import { z } from 'zod'
import { escapeHtml, sendEmail } from '@/lib/email'
import { payloadRestFor } from '@/lib/payload-rest'
import { getVisitorIdFromRequest } from '@/lib/visitor-tracking'
import type { Package as PackageDoc, VisitorSession } from '@/payload-types'

export const runtime = 'nodejs'

// This static route shadows Payload's `/api/[...slug]` REST handler, which the admin UI calls for
// the Leads collection list and bulk actions. Non-POST methods delegate to Payload's REST endpoint
// for `/api/leads`; POST below is the public website form endpoint.
const leadsRest = payloadRestFor('/leads')
export const GET = leadsRest
export const PATCH = leadsRest
export const PUT = leadsRest
export const DELETE = leadsRest
export const OPTIONS = leadsRest

const SOURCES = [
  'free_estimate',
  'callback',
  'contact',
  'package_enquiry',
  'product_enquiry',
  'project_enquiry',
  'estimate',
  'style_quiz',
  'phone',
  'whatsapp',
  'walkin',
  'careers',
  'other',
] as const

const leadSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  phone: z.string().trim().min(8, 'Please enter a valid phone number').max(20),
  email: z.string().trim().max(200).optional().default(''),
  city: z.string().trim().max(100).optional().default(''),
  projectType: z.string().max(40).optional(),
  bhk: z.string().max(40).optional(),
  budget: z.string().max(40).optional(),
  timeline: z.string().max(40).optional(),
  message: z.string().trim().max(2000).optional().default(''),
  source: z.enum(SOURCES).default('contact'),
  packageInterest: z.number().int().positive().optional(),
  interestLabel: z.string().max(200).optional(),
  estimateSnapshot: z.record(z.string(), z.unknown()).optional(),
  pageUrl: z.string().max(600).optional(),
  utmSource: z.string().max(120).optional(),
  utmMedium: z.string().max(120).optional(),
  utmCampaign: z.string().max(160).optional(),
  utmTerm: z.string().max(160).optional(),
  utmContent: z.string().max(160).optional(),
  gclid: z.string().max(200).optional(),
  fbclid: z.string().max(200).optional(),
  referrer: z.string().max(600).optional(),
  consent: z.literal(true, { message: 'Please accept the privacy consent to continue' }),
  turnstileToken: z.string().max(2000).optional(),
  website: z.string().max(100).optional().default(''),
  formStartedAt: z.number().optional(),
})

type Bucket = { count: number; resetAt: number }
const rateBuckets = new Map<string, Bucket>()

/** Allow up to 15 submissions per IP in a rolling 10-minute window (shared office/NAT IPs included). */
const RATE_LIMIT_MAX = 15

function rateLimited(key: string): boolean {
  const now = Date.now()
  const windowMs = 10 * 60 * 1000
  const bucket = rateBuckets.get(key)
  if (!bucket || bucket.resetAt < now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs })
    return false
  }
  bucket.count += 1
  if (rateBuckets.size > 5000) {
    for (const [k, b] of rateBuckets) if (b.resetAt < now) rateBuckets.delete(k)
  }
  return bucket.count > RATE_LIMIT_MAX
}

function normalizePhone(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.length === 10) digits = `91${digits}`
  else if (digits.length === 11 && digits.startsWith('0')) digits = `91${digits.slice(1)}`
  return `+${digits}`
}

function isValidPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '')
  return digits.length >= 10 && digits.length <= 13
}

function isValidEmail(email: string): boolean {
  if (!email) return true
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}

async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true // not configured → skip
  if (!token) return false
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    })
    const data = (await res.json()) as { success?: boolean }
    return Boolean(data.success)
  } catch {
    return false
  }
}

const SOURCE_LABELS: Record<string, string> = {
  free_estimate: 'Quote request',
  callback: 'Callback request',
  contact: 'Contact form',
  package_enquiry: 'Package enquiry',
  product_enquiry: 'Component enquiry',
  project_enquiry: 'Job-work enquiry',
  estimate: 'Job-work estimate',
  style_quiz: 'Style quiz',
  other: 'Website',
}

export async function POST(req: NextRequest) {
  let json: unknown
  try {
    json = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  }

  const parsed = leadSchema.safeParse(json)
  if (!parsed.success) {
    const first = parsed.error.issues[0]
    return NextResponse.json({ ok: false, error: first?.message || 'Please check the form fields', field: first?.path?.[0] }, { status: 422 })
  }
  const data = parsed.data

  // Honeypot: pretend everything is fine for bots
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, reference: 'GW-00000' })
  }
  // Bots submit instantly
  if (data.formStartedAt && Date.now() - data.formStartedAt < 1200) {
    return NextResponse.json({ ok: false, error: 'Please take a moment to complete the form and try again.' }, { status: 400 })
  }
  if (!isValidPhone(data.phone)) {
    return NextResponse.json({ ok: false, error: 'Please enter a valid phone number', field: 'phone' }, { status: 422 })
  }
  if (!isValidEmail(data.email)) {
    return NextResponse.json({ ok: false, error: 'Please enter a valid email address', field: 'email' }, { status: 422 })
  }

  const ip = (req.headers.get('x-forwarded-for') || req.headers.get('cf-connecting-ip') || '0.0.0.0').split(',')[0]?.trim() || '0.0.0.0'
  const ipHash = crypto.createHash('sha256').update(`${ip}:${process.env.PAYLOAD_SECRET || 'gw'}`).digest('hex').slice(0, 32)

  if (rateLimited(ipHash)) {
    return NextResponse.json({ ok: false, error: 'Too many requests. Please try again in a few minutes or call us directly.' }, { status: 429 })
  }

  const turnstileOk = await verifyTurnstile(data.turnstileToken, ip)
  if (!turnstileOk) {
    return NextResponse.json({ ok: false, error: 'Spam verification failed. Please refresh the page and try again.' }, { status: 400 })
  }

  try {
    const payload = await getPayload({ config })
    const phone = normalizePhone(data.phone)

    // Anonymous first-party visitor session (gw_vid cookie) — links this lead to its journey and
    // supplies first-touch attribution when the form could not read it client-side.
    const visitorId = getVisitorIdFromRequest(req)
    let visitorSession: VisitorSession | null = null
    if (visitorId) {
      try {
        const found = await payload.find({
          collection: 'visitor-sessions',
          where: { visitorId: { equals: visitorId } },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })
        visitorSession = found.docs[0] ?? null
      } catch {
        visitorSession = null
      }
    }

    // Package lookup (for name in notifications)
    let pkg: PackageDoc | null = null
    if (data.packageInterest) {
      try {
        pkg = await payload.findByID({ collection: 'packages', id: data.packageInterest, depth: 0 })
      } catch {
        pkg = null
      }
    }

    // Duplicate detection: same phone in the last 14 days
    let duplicateOf: number | undefined
    try {
      const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
      const existing = await payload.find({
        collection: 'leads',
        where: { phone: { equals: phone }, createdAt: { greater_than: since } },
        sort: '-createdAt',
        limit: 1,
        depth: 0,
      })
      if (existing.docs[0]) duplicateOf = existing.docs[0].id
    } catch {
      /* non-fatal */
    }

    const lead = await payload.create({
      collection: 'leads',
      depth: 0,
      data: {
        name: data.name,
        phone,
        email: data.email || undefined,
        city: data.city || undefined,
        projectType: (data.projectType as 'apartment') || undefined,
        bhk: (data.bhk as '2BHK') || undefined,
        budget: (data.budget as 'not-sure') || undefined,
        timeline: (data.timeline as 'not-sure') || undefined,
        message: data.message || undefined,
        source: data.source,
        packageInterest: data.packageInterest,
        interestLabel: data.interestLabel || pkg?.title,
        estimateSnapshot: data.estimateSnapshot,
        priority: data.source === 'estimate' || data.source === 'package_enquiry' ? 'high' : 'normal',
        tags: [
          ...(data.source === 'estimate' || data.source === 'package_enquiry' || data.source === 'free_estimate' ? (['hot'] as const) : []),
          ...(data.packageInterest ? (['package'] as const) : []),
        ],
        duplicateOf,
        stage: 'new',
        attribution: {
          pageUrl: data.pageUrl,
          referrer: data.referrer || visitorSession?.referrer || undefined,
          utmSource: data.utmSource || visitorSession?.utmSource || undefined,
          utmMedium: data.utmMedium || visitorSession?.utmMedium || undefined,
          utmCampaign: data.utmCampaign || visitorSession?.utmCampaign || undefined,
          utmTerm: data.utmTerm || visitorSession?.utmTerm || undefined,
          utmContent: data.utmContent || visitorSession?.utmContent || undefined,
          gclid: data.gclid || visitorSession?.gclid || undefined,
          fbclid: data.fbclid || visitorSession?.fbclid || undefined,
          landingPage: visitorSession?.landingPage || undefined,
          visitorId: visitorId || undefined,
          consentVersion: 'v1',
          consentAt: new Date().toISOString(),
          ipHash,
          spamStatus: 'clean',
        },
      },
    })

    if (visitorSession) {
      await payload
        .update({
          collection: 'visitor-sessions',
          id: visitorSession.id,
          data: { lead: lead.id, engagement: 'lead', lastSeenAt: new Date().toISOString() },
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => undefined)
    }

    await payload.create({
      collection: 'lead-activities',
      data: {
        lead: lead.id,
        kind: 'system',
        body: `Lead received via ${SOURCE_LABELS[data.source] || data.source}${pkg ? ` · ${pkg.title}` : ''}`,
      },
    }).catch(() => undefined)

    const reference = `GW-${String(lead.id).padStart(5, '0')}`

    // Notifications (best-effort)
    try {
      const settings = await payload.findGlobal({ slug: 'lead-settings', depth: 0 })
      const emails = (settings.notificationEmails || []).filter(Boolean) as string[]
      const lines = [
        `New job-work enquiry from the website (${SOURCE_LABELS[data.source] || data.source})`,
        ``,
        `Name: ${data.name}`,
        `Phone: ${phone}`,
        data.email ? `Email: ${data.email}` : null,
        data.city ? `City: ${data.city}` : null,
        data.bhk ? `Sheet count / batch size: ${data.bhk}` : null,
        data.budget ? `Budget band: ${data.budget}` : null,
        data.timeline ? `Timeline: ${data.timeline}` : null,
        pkg ? `Interested in: ${pkg.title} (${pkg.bhk})` : data.interestLabel ? `Interest: ${data.interestLabel}` : null,
        data.message ? `Message: ${data.message}` : null,
        duplicateOf ? `Note: possible duplicate of lead #${duplicateOf}` : null,
        ``,
        `Reference: ${reference}`,
        `Page: ${data.pageUrl || '-'}`,
        data.utmSource ? `UTM: ${data.utmSource} / ${data.utmMedium || '-'} / ${data.utmCampaign || '-'}` : null,
      ].filter((l): l is string => l !== null)
      const text = lines.join('\n')
      if (emails.length) {
        await sendEmail({
          to: emails,
          subject: `New lead ${reference}: ${data.name}${data.city ? ` · ${data.city}` : ''}`,
          text,
          html: `<pre style="font-family:ui-monospace,Menlo,monospace;font-size:13px;line-height:1.6;white-space:pre-wrap">${escapeHtml(text)}</pre>`,
          replyTo: data.email || undefined,
        })
      }
      if (data.email) {
        await sendEmail({
          to: data.email,
          subject: `We've received your enquiry (${reference}): Gracewood Industry`,
          text: `${data.name},\n\n${settings.autoReplyText || 'Thank you for reaching out to Gracewood Industry. Our production team will review your cut list or drawing and contact you shortly.'}\n\nYour reference: ${reference}\n\nWarm regards,\nGracewood Industry\n${settings.businessHours || ''}`,
        })
      }
    } catch (err) {
      console.error('[leads] notification error', err)
    }

    return NextResponse.json({ ok: true, id: lead.id, reference })
  } catch (err) {
    console.error('[leads] create failed', err)
    return NextResponse.json({ ok: false, error: 'Something went wrong while saving your enquiry. Please call us at +91 63740 43346.' }, { status: 500 })
  }
}
