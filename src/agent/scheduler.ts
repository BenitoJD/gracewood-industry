import { existsSync } from 'node:fs'
import type { Payload } from 'payload'
import { prewarmBlogPostTranslations } from '@/lib/translate-server'
import { runDailyAgent } from './pipeline'
import { createPayloadAgentStore, loadAgentPayload } from './store'
import { dueSlotsForCatchUpInTimeZone, latestDueSlotInTimeZone, type DueAgentSlot } from './time'
import type { AgentEnv, AgentStore, DailyAgentResult } from './types'

const DEFAULT_INTERVAL_MINUTES = 10
const STARTUP_DELAY_MS = 15_000
const GATED_RETRY_MS = 30_000
const RETRY_BASE_MS = 15 * 60 * 1000
const RETRY_MAX_MS = 2 * 60 * 60 * 1000
const TICK_TIMEOUT_MS = 10 * 60 * 1000
const DRAIN_FILE = process.env.DRAIN_FILE || '/tmp/draining'
const PROMOTION_GATE_FILE = process.env.PROMOTION_GATE_FILE || '/app/gate/draining'

export type SchedulerBackoffEntry = { failures: number; nextAttemptAt: number }
export type SchedulerBackoff = Map<string, SchedulerBackoffEntry>

export type SchedulerTickOptions = {
  now?: Date
  env?: AgentEnv
  payload?: Payload
  store?: AgentStore
  run?: typeof runDailyAgent
  skipGateCheck?: boolean
  backoff?: SchedulerBackoff
  logger?: Pick<Console, 'log' | 'warn' | 'error'>
}

export type SchedulerTickResult =
  | { status: 'gated' }
  | { status: 'backoff'; due: DueAgentSlot; retryAt: string }
  | { status: 'already-created'; due: DueAgentSlot; postId?: number }
  | {
      status: 'created'
      due: DueAgentSlot
      result: Extract<DailyAgentResult, { status: 'created' }>
    }
  | {
      status: 'skipped'
      due: DueAgentSlot
      result: Extract<DailyAgentResult, { status: 'skipped' }>
    }
  | { status: 'failed'; due: DueAgentSlot; error: string }

const defaultBackoff: SchedulerBackoff = new Map()

function isSlotGated(): boolean {
  return existsSync(DRAIN_FILE) || existsSync(PROMOTION_GATE_FILE)
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function isSchedulerEnabled(raw = process.env.AGENT_SCHEDULER_ENABLED): boolean {
  if (raw === undefined) return true
  const normalized = raw.trim().toLowerCase()
  return !['false', '0', 'off', 'no'].includes(normalized)
}

/**
 * One scheduler tick: find the latest due slot (06:00 / 18:00 in AGENT_TIMEZONE) and run it
 * only when no AI post exists for that exact slot occurrence. Failures back off exponentially.
 * Safe to call repeatedly and from multiple processes: the pipeline holds a Postgres advisory
 * lock plus the persisted slot key for cross-process deduplication.
 */
export async function runDailyAgentSchedulerTick(
  options: SchedulerTickOptions = {},
): Promise<SchedulerTickResult> {
  const now = options.now ? new Date(options.now) : new Date()
  const env = options.env ?? process.env
  const logger = options.logger ?? console
  const timeZone = env.AGENT_TIMEZONE || 'Asia/Kolkata'

  if (!options.skipGateCheck && isSlotGated()) return { status: 'gated' }

  const latest = latestDueSlotInTimeZone(now, timeZone)
  const candidates = dueSlotsForCatchUpInTimeZone(now, timeZone)
  const backoff = options.backoff ?? defaultBackoff

  const eligible = candidates.filter((due) => {
    const failure = backoff.get(due.key)
    return !(failure && now.getTime() < failure.nextAttemptAt)
  })
  if (!eligible.length) {
    const retries = candidates
      .map((due) => backoff.get(due.key)?.nextAttemptAt)
      .filter((value): value is number => typeof value === 'number' && value > now.getTime())
    const retryAt = retries.length ? Math.min(...retries) : now.getTime()
    return { status: 'backoff', due: latest, retryAt: new Date(retryAt).toISOString() }
  }

  let activeDue = latest
  try {
    const payload = options.payload ?? (options.store ? undefined : await loadAgentPayload())
    const store = options.store ?? createPayloadAgentStore(payload)
    let selected: DueAgentSlot | null = null
    let latestPostId: number | undefined

    for (const due of eligible) {
      activeDue = due
      const existing = store.findAiPostBySlotKey
        ? await store.findAiPostBySlotKey(due.key, due.since)
        : await store.findAiDraftSince(due.since)
      if (existing) {
        backoff.delete(due.key)
        if (due.key === latest.key) latestPostId = existing.id
        continue
      }
      if (store.hasCompletedSlotRun && (await store.hasCompletedSlotRun(due.key))) {
        backoff.delete(due.key)
        continue
      }
      selected = due
      break
    }

    if (!selected) {
      return { status: 'already-created', due: latest, postId: latestPostId }
    }

    const due = selected
    const run = options.run ?? runDailyAgent
    const result = await run({ payload, store, slot: due.slot, now, env })

    if (result.status === 'created') {
      backoff.delete(due.key)
      logger.log(
        `[agent:scheduler] created ${due.key}: post #${result.postId} "${result.title}" (${result.images} image(s), ${result.sources} source(s))`,
      )
      if (
        result.postId &&
        process.env.NODE_ENV === 'production' &&
        process.env.AGENT_MOCK !== 'true'
      ) {
        void prewarmBlogPostTranslations(result.postId).catch((error: unknown) => {
          logger.warn?.(
            `[agent:scheduler] translation prewarm failed for post #${result.postId}: ${errorMessage(error)}`,
          )
        })
      }
      return { status: 'created', due, result }
    }

    if (result.reason === 'already-created-this-slot') {
      backoff.delete(due.key)
      return { status: 'already-created', due, postId: result.postId }
    }
    // Another process holds the slot lock: the next tick will see its post or retry cleanly.
    return { status: 'skipped', due, result }
  } catch (error) {
    const previousFailure = backoff.get(activeDue.key)
    const failures = (previousFailure?.failures ?? 0) + 1
    const delay = Math.min(RETRY_BASE_MS * 2 ** (failures - 1), RETRY_MAX_MS)
    const nextAttemptAt = now.getTime() + delay
    backoff.set(activeDue.key, { failures, nextAttemptAt })
    logger.error(
      `[agent:scheduler] ${activeDue.key} failed (attempt ${failures}); retrying in ${Math.round(delay / 60000)}m: ${errorMessage(error)}`,
    )
    return { status: 'failed', due: activeDue, error: errorMessage(error) }
  }
}

type SchedulerGlobal = typeof globalThis & {
  __gracewoodAgentScheduler?: { started: boolean }
}

const schedulerGlobal = globalThis as SchedulerGlobal

/**
 * Start the in-process production scheduler. Runs inside the active Next.js server so the
 * twice-daily content agent is fulfilled even if GitHub Actions cron is delayed or dropped,
 * and automatically catches up a missed slot on boot/next tick. Idempotent per process.
 */
export function startDailyAgentScheduler(): void {
  if (!isSchedulerEnabled()) return
  if (schedulerGlobal.__gracewoodAgentScheduler?.started) return
  schedulerGlobal.__gracewoodAgentScheduler = { started: true }

  const parsedInterval = Number.parseInt(process.env.AGENT_SCHEDULER_INTERVAL_MINUTES || '', 10)
  const intervalMinutes =
    Number.isFinite(parsedInterval) && parsedInterval > 0
      ? parsedInterval
      : DEFAULT_INTERVAL_MINUTES
  const intervalMs = intervalMinutes * 60_000

  const tickWithTimeout = async (): Promise<
    SchedulerTickResult | { status: 'timeout' } | { status: 'tick-error' }
  > => {
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      return await Promise.race([
        runDailyAgentSchedulerTick().catch((error) => {
          console.error('[agent:scheduler] tick failed:', errorMessage(error))
          return { status: 'tick-error' as const }
        }),
        new Promise<{ status: 'timeout' }>((resolve) => {
          timer = setTimeout(() => resolve({ status: 'timeout' }), TICK_TIMEOUT_MS)
          timer.unref?.()
        }),
      ])
    } finally {
      if (timer) clearTimeout(timer)
    }
  }

  const scheduleNext = (delayMs: number) => {
    const timer = setTimeout(async () => {
      let nextDelay = intervalMs
      try {
        const result = await tickWithTimeout()
        if (result.status === 'gated') {
          nextDelay = GATED_RETRY_MS
        } else if (result.status === 'timeout') {
          console.error(
            `[agent:scheduler] tick timed out after ${TICK_TIMEOUT_MS / 60000}m; continuing on next interval`,
          )
        }
      } catch (error) {
        console.error('[agent:scheduler] tick failed:', errorMessage(error))
      }
      scheduleNext(nextDelay)
    }, delayMs)
    timer.unref?.()
  }

  console.log(
    `[agent:scheduler] enabled: checks every ${intervalMinutes}m and catches up today's due 06:00/18:00 slots`,
  )
  scheduleNext(STARTUP_DELAY_MS)
}
