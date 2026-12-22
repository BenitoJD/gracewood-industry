import { NextResponse, type NextRequest } from 'next/server'
import { translateTexts, type TranslateLocale } from '@/lib/translate-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_TEXTS = 80
const MAX_TOTAL_CHARS = 15_000
const RATE_LIMIT_MAX = 30
const RATE_WINDOW_MS = 60_000

type RateBucket = { count: number; resetAt: number }

const globalForTranslate = globalThis as unknown as {
  __gracewoodTranslateRateBuckets?: Map<string, RateBucket>
}
const rateBuckets = (globalForTranslate.__gracewoodTranslateRateBuckets ??= new Map<string, RateBucket>())

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  const ip = (forwarded || req.headers.get('cf-connecting-ip') || req.headers.get('x-real-ip') || '0.0.0.0')
    .split(',')[0]
    ?.trim()
  return ip || '0.0.0.0'
}

function checkRateLimit(ip: string): { limited: boolean; retryAfterSeconds: number } {
  const now = Date.now()
  const bucket = rateBuckets.get(ip)
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS })
    if (rateBuckets.size > 5000) {
      for (const [key, value] of rateBuckets) {
        if (value.resetAt <= now) rateBuckets.delete(key)
      }
    }
    return { limited: false, retryAfterSeconds: 0 }
  }
  bucket.count += 1
  if (bucket.count > RATE_LIMIT_MAX) {
    return {
      limited: true,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    }
  }
  return { limited: false, retryAfterSeconds: 0 }
}

/**
 * Public translation endpoint used by the website.
 * POST { locale: 'ta' | 'hi', texts: string[] } -> { translations: Record<string, string> }
 */
export async function POST(req: NextRequest) {
  const { limited, retryAfterSeconds } = checkRateLimit(getClientIp(req))
  if (limited) {
    return NextResponse.json(
      { error: 'Too many translation requests. Please try again shortly.' },
      {
        status: 429,
        headers: { 'Cache-Control': 'no-store', 'Retry-After': String(retryAfterSeconds) },
      },
    )
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { locale, texts } = body as { locale?: unknown; texts?: unknown }

  if (locale !== 'ta' && locale !== 'hi') {
    return NextResponse.json({ error: 'Invalid locale. Expected "ta" or "hi".' }, { status: 400 })
  }
  if (!Array.isArray(texts) || !texts.every((item) => typeof item === 'string')) {
    return NextResponse.json({ error: 'Invalid texts. Expected an array of strings.' }, { status: 400 })
  }
  if (texts.length > MAX_TEXTS) {
    return NextResponse.json({ error: `Too many texts. Maximum is ${MAX_TEXTS} per request.` }, { status: 413 })
  }
  const totalChars = texts.reduce((sum, item) => sum + (item as string).length, 0)
  if (totalChars > MAX_TOTAL_CHARS) {
    return NextResponse.json(
      { error: `Text is too long. Maximum is ${MAX_TOTAL_CHARS} characters per request.` },
      { status: 413 },
    )
  }

  try {
    const translations = await translateTexts(texts as string[], locale as TranslateLocale)
    return NextResponse.json(
      { translations },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (error) {
    console.error('[translate] Request failed:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'Translation failed' }, { status: 500 })
  }
}
