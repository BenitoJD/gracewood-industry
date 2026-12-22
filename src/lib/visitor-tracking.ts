import crypto from 'crypto'
import type { Payload } from 'payload'
import { QUIZ_QUESTIONS, scoreQuiz } from '@/lib/quiz'
import { RATE_CATEGORIES, type RateItem } from '@/lib/rates'
import type { VisitorSession } from '@/payload-types'
import type { TrackingEventType } from '@/collections/TrackingEvents'

export const VISITOR_COOKIE = 'gw_vid'

export const TRACKABLE_EVENTS: TrackingEventType[] = [
  'page_view',
  'scroll_depth',
  'page_leave',
  'whatsapp_click',
  'call_click',
  'email_click',
  'cta_click',
  'estimate_progress',
  'quiz_progress',
  'other',
]

export type TrackEventInput = {
  type: TrackingEventType
  path?: string
  url?: string
  title?: string
  referrer?: string
  meta?: Record<string, unknown>
}

export type EstimateDraft = {
  quantities: Record<string, string>
  activeLines: { id: string; label: string; qty: number; unit: string; total: number }[]
  itemCount: number
  total: number
  summary: string
  updatedAt: string
}

export type QuizDraft = {
  answers: number[]
  step: number
  totalSteps: number
  completed: boolean
  style: string | null
  summary: string
  updatedAt: string
}

const RATE_ITEMS = new Map<string, RateItem>(
  RATE_CATEGORIES.flatMap((category) => category.items.map((item) => [item.id, item] as const)),
)

export function isValidVisitorId(value: string | undefined | null): value is string {
  return Boolean(value && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value))
}

export function getVisitorIdFromRequest(req: { cookies?: { get: (name: string) => { value?: string } | undefined } }): string | null {
  const value = req.cookies?.get(VISITOR_COOKIE)?.value
  return isValidVisitorId(value) ? value : null
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')
  const ip = (forwarded || req.headers.get('cf-connecting-ip') || req.headers.get('x-real-ip') || '0.0.0.0').split(',')[0]?.trim()
  return ip || '0.0.0.0'
}

export function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(`${ip}:${process.env.PAYLOAD_SECRET || 'gw'}`).digest('hex').slice(0, 32)
}

const BOT_RE =
  /bot\b|bot\/|crawler|spider|crawl|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|discordbot|curl\/|wget\/|python-|headlesschrome|phantomjs|axios\/|node-fetch|go-http-client|monitor|uptime|ahrefs|semrush|mj12|dotbot|petalbot|yandex|applebot|gptbot|oai-searchbot|chatgpt-user|perplexity|claudebot|claude-user|cohere-ai|ccbot|amazonbot|duckassist|mistralai/i

export function isBotUserAgent(ua: string | null | undefined): boolean {
  if (!ua) return true
  return BOT_RE.test(ua)
}

export function detectClient(ua: string): {
  device: 'desktop' | 'mobile' | 'tablet' | 'other'
  browser: string
  os: string
} {
  const device = /ipad|tablet|kindle|silk/i.test(ua)
    ? 'tablet'
    : /mobi|iphone|ipod|android.*mobile|windows phone/i.test(ua)
      ? 'mobile'
      : /android/i.test(ua)
        ? 'tablet'
        : /windows|macintosh|mac os x|linux|cros/i.test(ua)
          ? 'desktop'
          : 'other'
  let browser = 'Other'
  if (/edg\//i.test(ua)) browser = 'Edge'
  else if (/opr\/|opera/i.test(ua)) browser = 'Opera'
  else if (/samsungbrowser/i.test(ua)) browser = 'Samsung Internet'
  else if (/firefox\/|fxios/i.test(ua)) browser = 'Firefox'
  else if (/chrome\/|crios/i.test(ua)) browser = 'Chrome'
  else if (/safari\//i.test(ua)) browser = 'Safari'
  let os = 'Other'
  if (/android/i.test(ua)) os = 'Android'
  else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS'
  else if (/windows/i.test(ua)) os = 'Windows'
  else if (/mac os x|macintosh/i.test(ua)) os = 'macOS'
  else if (/cros/i.test(ua)) os = 'ChromeOS'
  else if (/linux/i.test(ua)) os = 'Linux'
  return { device, browser, os }
}

export function getGeo(headers: Headers): { city?: string; region?: string; country?: string } {
  const decode = (raw: string | null) => {
    if (!raw) return undefined
    let value = raw
    try {
      value = decodeURIComponent(raw)
    } catch {
      /* keep raw */
    }
    const clean = value.replace(/[\u0000-\u001f\u007f]/g, '').trim()
    return clean ? clean.slice(0, 80) : undefined
  }
  return {
    city: decode(headers.get('cf-ipcity') || headers.get('x-vercel-ip-city')),
    region: decode(headers.get('cf-region') || headers.get('x-vercel-ip-country-region')),
    country: decode(headers.get('cf-ipcountry') || headers.get('x-vercel-ip-country')),
  }
}

function cap(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string') return undefined
  const clean = value.trim()
  return clean ? clean.slice(0, max) : undefined
}

export function normalizePath(raw: string | undefined | null): string {
  if (!raw) return '/'
  let path = raw
  try {
    if (/^https?:\/\//i.test(raw)) {
      const u = new URL(raw)
      path = `${u.pathname}${u.search}`
    }
  } catch {
    /* keep as-is */
  }
  if (!path.startsWith('/')) path = `/${path}`
  return path.replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 500)
}

function pathnameOnly(raw: string | undefined | null): string | undefined {
  if (!raw) return undefined
  try {
    if (/^https?:\/\//i.test(raw)) return new URL(raw).pathname.slice(0, 500)
  } catch {
    /* ignore */
  }
  const clean = raw.split('?')[0]?.split('#')[0] || '/'
  return (clean.startsWith('/') ? clean : `/${clean}`).slice(0, 500)
}

export type Attribution = {
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmTerm?: string
  utmContent?: string
  gclid?: string
  fbclid?: string
  referrer?: string
}

export function extractAttribution(args: { url?: string; referrer?: string; host?: string }): Attribution {
  const out: Attribution = {}
  if (args.url) {
    try {
      const url = new URL(args.url, 'http://localhost')
      const param = (key: string, max: number) => cap(url.searchParams.get(key) || undefined, max)
      out.utmSource = param('utm_source', 120)
      out.utmMedium = param('utm_medium', 120)
      out.utmCampaign = param('utm_campaign', 160)
      out.utmTerm = param('utm_term', 160)
      out.utmContent = param('utm_content', 160)
      out.gclid = param('gclid', 200)
      out.fbclid = param('fbclid', 200)
    } catch {
      /* ignore malformed URL */
    }
  }
  if (args.referrer) {
    try {
      const ref = new URL(args.referrer)
      const ownHost = (args.host || '').replace(/^www\./i, '').toLowerCase()
      const refHost = ref.host.replace(/^www\./i, '').toLowerCase()
      if (ownHost && refHost === ownHost) {
        // Internal navigation is not a referrer.
      } else {
        out.referrer = args.referrer.slice(0, 600)
      }
    } catch {
      /* non-URL referrer — ignore */
    }
  }
  return out
}

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return value as Record<string, unknown>
}

function sanitizeMeta(value: unknown): Record<string, unknown> | undefined {
  const record = asRecord(value)
  if (!Object.keys(record).length) return undefined
  let json = ''
  try {
    json = JSON.stringify(record)
  } catch {
    return undefined
  }
  if (json.length > 3500) return { truncated: true }
  return record
}

const QTY_RE = /^\d{0,7}(\.\d{0,2})?$/
const MAX_QTY = 1_000_000

export function sanitizeQuantities(input: unknown): Record<string, string> {
  const result: Record<string, string> = {}
  const record = asRecord(input)
  let count = 0
  for (const [id, raw] of Object.entries(record)) {
    if (count >= 100) break
    if (!RATE_ITEMS.has(id)) continue
    const value = typeof raw === 'number' ? String(raw) : typeof raw === 'string' ? raw.trim() : ''
    if (!value || value.length > 12 || !QTY_RE.test(value)) continue
    const qty = Number.parseFloat(value)
    if (!Number.isFinite(qty) || qty <= 0 || qty > MAX_QTY) continue
    result[id] = value
    count += 1
  }
  return result
}

function formatRupees(value: number): string {
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(value))}`
}

export function buildEstimateDraft(input: unknown, now = new Date().toISOString()): EstimateDraft | null {
  const quantities = sanitizeQuantities(input)
  const activeLines: EstimateDraft['activeLines'] = []
  for (const [id, raw] of Object.entries(quantities)) {
    const item = RATE_ITEMS.get(id)
    if (!item) continue
    const qty = Number.parseFloat(raw)
    const total = qty * item.price
    activeLines.push({
      id,
      label: item.label,
      qty,
      unit: item.unit || '',
      total: Math.round(total * 100) / 100,
    })
  }
  if (!activeLines.length) return null
  const total = activeLines.reduce((sum, line) => sum + line.total, 0)
  const parts = activeLines.slice(0, 4).map((line) => `${line.label} × ${line.qty}`)
  const more = activeLines.length > 4 ? ` +${activeLines.length - 4} more` : ''
  const summary = `${parts.join(', ')}${more} · ${formatRupees(total)} (${activeLines.length} item${activeLines.length === 1 ? '' : 's'})`
  return {
    quantities,
    activeLines,
    itemCount: activeLines.length,
    total: Math.round(total * 100) / 100,
    summary: summary.slice(0, 400),
    updatedAt: now,
  }
}

export function sanitizeQuizAnswers(input: unknown): number[] {
  if (!Array.isArray(input)) return []
  const answers: number[] = []
  for (let i = 0; i < QUIZ_QUESTIONS.length; i += 1) {
    const raw = input[i]
    if (typeof raw !== 'number' || !Number.isInteger(raw)) break
    if (raw < 0 || raw >= QUIZ_QUESTIONS[i].options.length) break
    answers.push(raw)
  }
  return answers
}

export function buildQuizDraft(input: unknown, now = new Date().toISOString()): QuizDraft | null {
  const answers = sanitizeQuizAnswers(input)
  if (!answers.length) return null
  const totalSteps = QUIZ_QUESTIONS.length
  const completed = answers.length >= totalSteps
  const style = completed ? scoreQuiz(answers).style : null
  const summary = completed
    ? `Finish finder complete: ${style} (${answers.length}/${totalSteps} answered)`
    : `Finish finder in progress: ${answers.length}/${totalSteps} answered`
  return { answers, step: answers.length, totalSteps, completed, style, summary, updatedAt: now }
}

function computeEngagement(
  lead: unknown,
  pageViews: number,
  hasEstimateDraft: boolean,
  hasQuizDraft: boolean,
): VisitorSession['engagement'] {
  if (lead) return 'lead'
  if (hasEstimateDraft || hasQuizDraft || pageViews >= 3) return 'hot'
  if (pageViews >= 2) return 'warm'
  return 'cold'
}

function metaString(meta: Record<string, unknown>, key: string, max: number): string | undefined {
  const value = meta[key]
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return cap(value, max)
}

export async function recordVisitorEvent(
  payload: Payload,
  args: { req: Request; visitorId: string; event: TrackEventInput },
): Promise<VisitorSession | null> {
  const { req, visitorId, event } = args
  const now = new Date().toISOString()
  const host = req.headers.get('host') || ''
  const ua = req.headers.get('user-agent') || ''
  const meta = asRecord(event.meta)
  const path = normalizePath(event.path || pathnameOnly(event.url) || '/')
  const title = cap(event.title, 240) || cap(meta.title, 240)
  const attribution = extractAttribution({ url: event.url, referrer: event.referrer, host })
  const client = detectClient(ua)
  const geo = getGeo(req.headers)
  const ipHash = hashIp(getClientIp(req))

  const estimateDraft = event.type === 'estimate_progress' ? buildEstimateDraft(meta.quantities, now) : null
  const quizDraft = event.type === 'quiz_progress' ? buildQuizDraft(meta.answers, now) : null

  let eventMeta: Record<string, unknown> | undefined
  if (event.type === 'estimate_progress') {
    eventMeta = estimateDraft
      ? {
          total: estimateDraft.total,
          itemCount: estimateDraft.itemCount,
          items: estimateDraft.activeLines.map((line) => ({ id: line.id, qty: line.qty })),
          summary: estimateDraft.summary,
        }
      : { cleared: true }
  } else if (event.type === 'quiz_progress') {
    eventMeta = quizDraft
      ? { answers: quizDraft.answers, step: quizDraft.step, completed: quizDraft.completed, style: quizDraft.style }
      : { cleared: true }
  } else {
    eventMeta = sanitizeMeta(meta)
  }

  const existing = await payload.find({
    collection: 'visitor-sessions',
    where: { visitorId: { equals: visitorId } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  let session = existing.docs[0] ?? null
  let created = false

  if (!session) {
    const initialPageViews = event.type === 'page_view' ? 1 : 0
    try {
      session = await payload.create({
        collection: 'visitor-sessions',
        depth: 0,
        overrideAccess: true,
        data: {
          visitorId,
          engagement: computeEngagement(null, initialPageViews, Boolean(estimateDraft), Boolean(quizDraft)),
          firstSeenAt: now,
          lastSeenAt: now,
          pageViewCount: initialPageViews,
          eventCount: 1,
          landingPage: pathnameOnly(event.path || event.url) || path.split('?')[0],
          lastPage: path,
          referrer: attribution.referrer,
          utmSource: attribution.utmSource,
          utmMedium: attribution.utmMedium,
          utmCampaign: attribution.utmCampaign,
          utmTerm: attribution.utmTerm,
          utmContent: attribution.utmContent,
          gclid: attribution.gclid,
          fbclid: attribution.fbclid,
          city: geo.city,
          region: geo.region,
          country: geo.country,
          device: client.device,
          browser: client.browser,
          os: client.os,
          language: metaString(meta, 'language', 40),
          timezone: metaString(meta, 'timezone', 60),
          screen: metaString(meta, 'screen', 40),
          ipHash,
          userAgent: ua.slice(0, 400),
          ...(estimateDraft
            ? {
                estimateDraft: estimateDraft as unknown as VisitorSession['estimateDraft'],
                estimateSummary: estimateDraft.summary,
                estimateUpdatedAt: now,
              }
            : {}),
          ...(quizDraft
            ? {
                quizDraft: quizDraft as unknown as VisitorSession['quizDraft'],
                quizSummary: quizDraft.summary,
                quizUpdatedAt: now,
              }
            : {}),
        },
      })
      created = true
    } catch {
      // Race with another event for the same new visitor — re-read and update below.
      const retry = await payload.find({
        collection: 'visitor-sessions',
        where: { visitorId: { equals: visitorId } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      session = retry.docs[0] ?? null
    }
  }

  if (session && !created) {
    const pageViews = (session.pageViewCount || 0) + (event.type === 'page_view' ? 1 : 0)
    const eventCount = (session.eventCount || 0) + 1
    const nextEstimate = event.type === 'estimate_progress' ? estimateDraft : (session.estimateDraft ?? null)
    const nextQuiz = event.type === 'quiz_progress' ? quizDraft : (session.quizDraft ?? null)
    const updateData: Partial<VisitorSession> = {
      lastSeenAt: now,
      lastPage: path,
      pageViewCount: pageViews,
      eventCount,
      engagement: computeEngagement(session.lead, pageViews, Boolean(nextEstimate), Boolean(nextQuiz)),
    }
    if (event.type === 'estimate_progress') {
      updateData.estimateDraft = estimateDraft as unknown as VisitorSession['estimateDraft']
      updateData.estimateSummary = estimateDraft?.summary ?? null
      updateData.estimateUpdatedAt = now
    }
    if (event.type === 'quiz_progress') {
      updateData.quizDraft = quizDraft as unknown as VisitorSession['quizDraft']
      updateData.quizSummary = quizDraft?.summary ?? null
      updateData.quizUpdatedAt = now
    }
    if (!session.city && geo.city) updateData.city = geo.city
    if (!session.region && geo.region) updateData.region = geo.region
    if (!session.country && geo.country) updateData.country = geo.country
    if (!session.language) updateData.language = metaString(meta, 'language', 40)
    if (!session.timezone) updateData.timezone = metaString(meta, 'timezone', 60)
    if (!session.screen) updateData.screen = metaString(meta, 'screen', 40)
    session = await payload.update({
      collection: 'visitor-sessions',
      id: session.id,
      data: updateData,
      depth: 0,
      overrideAccess: true,
    })
  }

  await payload.create({
    collection: 'tracking-events',
    depth: 0,
    overrideAccess: true,
    data: {
      visitorId,
      type: event.type,
      path,
      title: title || undefined,
      meta: eventMeta,
    },
  })

  return session
}
