import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { AgentConfigError, runDailyAgent, type DailyAgentResult } from '@/agent'
import { prewarmBlogPostTranslations } from '@/lib/translate-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 300

let inFlight: Promise<DailyAgentResult> | null = null

function providedSecret(req: Request): string {
  const auth = req.headers.get('authorization') || ''
  if (auth.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim()
  return (req.headers.get('x-agent-secret') || '').trim()
}

function secretMatches(provided: string, expected: string): boolean {
  if (!provided) return false
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * Twice-daily content agent trigger (morning and evening slots). Call from cron / GitHub Actions with:
 *   Authorization: Bearer <AGENT_CRON_SECRET>
 * Publishes one Nagercoil-focused post per local slot by default (set AGENT_AUTO_PUBLISH=false to
 * save a draft instead). Pass ?force=1 to create another post even if the current slot already ran.
 */
export async function POST(req: Request) {
  const expected = process.env.AGENT_CRON_SECRET || ''
  if (!expected) {
    return NextResponse.json(
      { error: 'Daily agent is not configured: set AGENT_CRON_SECRET in the environment.' },
      { status: 503 },
    )
  }
  if (!secretMatches(providedSecret(req), expected)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (inFlight) {
    return NextResponse.json({ error: 'A daily agent run is already in progress.' }, { status: 409 })
  }

  let body: { force?: boolean; slot?: string } = {}
  try {
    const parsed = (await req.json()) as { force?: boolean; slot?: string }
    if (parsed && typeof parsed === 'object') body = parsed
  } catch {
    // empty / non-JSON body is fine
  }
  const force = new URL(req.url).searchParams.get('force') === '1' || body.force === true
  const requestedSlot = new URL(req.url).searchParams.get('slot') || body.slot
  const slot = requestedSlot === 'morning' || requestedSlot === 'evening' ? requestedSlot : undefined

  const run = runDailyAgent({ force, slot })
  inFlight = run
  try {
    const result = await run
    // Warm Tamil/Hindi translations in the background for newly published posts. Skipped in
    // tests/development; the client translator's on-demand API still covers anything missing.
    if (result.status === 'skipped' && result.reason === 'already-running-this-slot') {
      return NextResponse.json(
        { error: 'A daily agent run is already in progress.' },
        { status: 409 },
      )
    }
    if (result.status === 'created' && result.postId && process.env.NODE_ENV === 'production' && process.env.AGENT_MOCK !== 'true') {
      void prewarmBlogPostTranslations(result.postId)
    }
    return NextResponse.json(result, { status: result.status === 'created' ? 201 : 200 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Daily agent run failed'
    console.error('[agent:daily] failed:', error)
    return NextResponse.json(
      { error: message },
      { status: error instanceof AgentConfigError ? 503 : 500 },
    )
  } finally {
    if (inFlight === run) inFlight = null
  }
}
