import { NextResponse } from 'next/server'
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { AgentConfigError, runDailyAgent, type DailyAgentResult } from '@/agent'
import { hasRole, type Role } from '@/access'
import { prewarmBlogPostTranslations } from '@/lib/translate-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 300

let inFlight: Promise<DailyAgentResult> | null = null

/**
 * Admin/editor-only manual trigger for the daily content agent. Used by the
 * "Generate blog post now" button in the Blog Posts document controls. Authentication is
 * the normal Payload admin session (cookie or JWT) — no cron secret is exposed to the browser.
 * Unlike the scheduled endpoint, this defaults to force=true so an admin can create another
 * post even when today's slot already ran.
 */
export async function POST(req: Request) {
  let payload: Payload
  try {
    payload = await getPayload({ config })
  } catch (error) {
    console.error('[agent:manual] could not initialize Payload:', error)
    return NextResponse.json({ error: 'Agent is unavailable: Payload failed to start.' }, { status: 503 })
  }

  let user: unknown = null
  try {
    const auth = await payload.auth({ headers: req.headers })
    user = auth.user
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!hasRole(user as { role?: Role | null } | null, ['admin', 'editor'])) {
    return NextResponse.json(
      { error: 'Only admin and editor users can trigger the blog agent.' },
      { status: 403 },
    )
  }

  let body: { force?: boolean } = {}
  try {
    const parsed = (await req.json()) as { force?: boolean }
    if (parsed && typeof parsed === 'object') body = parsed
  } catch {
    // empty / non-JSON body is fine
  }
  const force = body.force !== false

  if (inFlight) {
    return NextResponse.json({ error: 'A blog agent run is already in progress.' }, { status: 409 })
  }

  const run = runDailyAgent({ payload, force })
  inFlight = run
  try {
    const result = await run
    if (result.status === 'skipped' && result.reason === 'already-running-this-slot') {
      return NextResponse.json({ error: 'A blog agent run is already in progress.' }, { status: 409 })
    }
    if (
      result.status === 'created' &&
      result.postId &&
      process.env.NODE_ENV === 'production' &&
      process.env.AGENT_MOCK !== 'true'
    ) {
      void prewarmBlogPostTranslations(result.postId)
    }
    return NextResponse.json(result, { status: result.status === 'created' ? 201 : 200 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Blog agent run failed'
    console.error('[agent:manual] failed:', error)
    return NextResponse.json(
      { error: message },
      { status: error instanceof AgentConfigError ? 503 : 500 },
    )
  } finally {
    if (inFlight === run) inFlight = null
  }
}
