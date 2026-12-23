// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import type { Payload } from 'payload'
import { tryAcquireAgentSlotLock } from '@/agent/lock'
import { runDailyAgentSchedulerTick, type SchedulerBackoff } from '@/agent/scheduler'
import type { AgentStore, DailyAgentResult } from '@/agent/types'

const ENV = { AGENT_TIMEZONE: 'Asia/Kolkata', NEXT_PUBLIC_SITE_URL: 'https://gracewood.test' }

function makeStore(existingBySlot: Record<string, { id: number; title?: string | null }> = {}) {
  const state = {
    bySlot: existingBySlot,
    slotChecks: [] as string[],
    sinceChecks: [] as Date[],
  }
  const store: AgentStore = {
    findExistingTitles: async () => [],
    findAiDraftSince: async (since) => {
      state.sinceChecks.push(since)
      return null
    },
    findAiPostBySlotKey: async (slotKey, fallbackLegacySince) => {
      state.slotChecks.push(slotKey)
      state.sinceChecks.push(fallbackLegacySince as Date)
      return state.bySlot[slotKey] ?? null
    },
    slugExists: async () => false,
    listCategories: async () => [],
    findOrCreateAuthor: async () => 1,
    createMedia: async () => ({ id: 1 }),
    createDraft: async () => ({ id: 1 }),
    logRun: async () => {},
  }
  return { store, state }
}

const createdResult = (postId = 55): DailyAgentResult => ({
  status: 'created',
  postId,
  title: 'Fresh CNC guide',
  slug: 'fresh-cnc-guide',
  adminUrl: 'https://gracewood.test/admin/collections/blog-posts/55',
  publicUrl: 'https://gracewood.test/blog/fresh-cnc-guide',
  topic: 'CNC guide',
  sources: 3,
  images: 2,
  published: true,
  slot: 'morning',
})

const silentLogger = { log: () => {}, warn: () => {}, error: () => {} }

describe('runDailyAgentSchedulerTick', () => {
  it('runs the latest due slot explicitly when no AI post exists for that slot occurrence', async () => {
    const { store, state } = makeStore()
    const now = new Date('2026-12-23T04:10:00.000Z') // 09:40 IST — morning slot missed
    const run = vi.fn(async (_options: Record<string, unknown>) => createdResult())
    const backoff: SchedulerBackoff = new Map()

    const result = await runDailyAgentSchedulerTick({
      now,
      env: ENV,
      store,
      run: run as never,
      backoff,
      skipGateCheck: true,
      logger: silentLogger,
    })

    expect(state.slotChecks).toEqual(['2026-12-23:morning'])
    expect(run).toHaveBeenCalledTimes(1)
    expect(run.mock.calls[0]?.[0]).toMatchObject({
      store,
      slot: 'morning',
      now,
      env: ENV,
    })
    expect(result).toMatchObject({
      status: 'created',
      due: { key: '2026-12-23:morning', slot: 'morning', date: '2026-12-23' },
    })
    expect(backoff.size).toBe(0)
  })

  it('catches up yesterday evening shortly after midnight using the correct occurrence key', async () => {
    const { store, state } = makeStore()
    const now = new Date('2026-12-22T20:30:00.000Z') // 02:00 IST on Dec 23
    const run = vi.fn(async (_options: Record<string, unknown>) => ({
      ...createdResult(),
      slot: 'evening' as const,
    }))

    const result = await runDailyAgentSchedulerTick({
      now,
      env: ENV,
      store,
      run: run as never,
      backoff: new Map(),
      skipGateCheck: true,
      logger: silentLogger,
    })

    expect(state.slotChecks).toEqual(['2026-12-22:evening'])
    expect(run.mock.calls[0]?.[0]).toMatchObject({ slot: 'evening' })
    expect(result).toMatchObject({ status: 'created', due: { key: '2026-12-22:evening' } })
  })

  it('catches up both of today\x27s due slots oldest-first when both are missing', async () => {
    const { store, state } = makeStore()
    const now = new Date('2026-12-23T14:00:00.000Z') // 19:30 IST
    const run = vi.fn(async (options: { slot?: string }) => ({
      ...createdResult(),
      slot: options.slot === 'evening' ? ('evening' as const) : ('morning' as const),
    }))
    const backoff: SchedulerBackoff = new Map()

    const first = await runDailyAgentSchedulerTick({
      now,
      env: ENV,
      store,
      run: run as never,
      backoff,
      skipGateCheck: true,
      logger: silentLogger,
    })
    expect(first).toMatchObject({ status: 'created', due: { key: '2026-12-23:morning' } })
    expect(run.mock.calls[0]?.[0]).toMatchObject({ slot: 'morning' })

    // Once the morning post exists, the next tick catches up the evening slot.
    state.bySlot['2026-12-23:morning'] = { id: 55, title: 'Morning post' }
    const second = await runDailyAgentSchedulerTick({
      now: new Date('2026-12-23T14:10:00.000Z'),
      env: ENV,
      store,
      run: run as never,
      backoff,
      skipGateCheck: true,
      logger: silentLogger,
    })
    expect(second).toMatchObject({ status: 'created', due: { key: '2026-12-23:evening' } })
    expect(run).toHaveBeenCalledTimes(2)
    expect(run.mock.calls[1]?.[0]).toMatchObject({ slot: 'evening' })
  })

  it('does not regenerate a slot whose post was deliberately deleted after a successful run', async () => {
    const { store } = makeStore()
    store.hasCompletedSlotRun = async (slotKey) => slotKey === '2026-12-23:morning'
    const run = vi.fn(async () => createdResult())

    const result = await runDailyAgentSchedulerTick({
      now: new Date('2026-12-23T04:10:00.000Z'),
      env: ENV,
      store,
      run: run as never,
      backoff: new Map(),
      skipGateCheck: true,
      logger: silentLogger,
    })

    expect(result).toMatchObject({ status: 'already-created', due: { key: '2026-12-23:morning' } })
    expect(run).not.toHaveBeenCalled()
  })

  it('does nothing when the due slot already has an AI post', async () => {
    const { store } = makeStore({ '2026-12-23:morning': { id: 42, title: 'Already live' } })
    const run = vi.fn(async () => createdResult())

    const result = await runDailyAgentSchedulerTick({
      now: new Date('2026-12-23T04:10:00.000Z'),
      env: ENV,
      store,
      run: run as never,
      backoff: new Map(),
      skipGateCheck: true,
      logger: silentLogger,
    })

    expect(result).toMatchObject({ status: 'already-created', postId: 42 })
    expect(run).not.toHaveBeenCalled()
  })

  it('backs off exponentially after a failure and recovers on a later tick', async () => {
    const { store } = makeStore()
    const backoff: SchedulerBackoff = new Map()
    const now = new Date('2026-12-23T04:10:00.000Z')
    const failing = vi.fn(async () => {
      throw new Error('LLM timeout')
    })
    const succeeding = vi.fn(async () => createdResult(77))

    const first = await runDailyAgentSchedulerTick({
      now,
      env: ENV,
      store,
      run: failing as never,
      backoff,
      skipGateCheck: true,
      logger: silentLogger,
    })
    expect(first).toMatchObject({ status: 'failed', error: 'LLM timeout' })
    expect(backoff.get('2026-12-23:morning')).toEqual({
      failures: 1,
      nextAttemptAt: now.getTime() + 15 * 60 * 1000,
    })

    // 5 minutes later: still inside the 15-minute backoff window → no new LLM call.
    const duringBackoff = await runDailyAgentSchedulerTick({
      now: new Date('2026-12-23T04:15:00.000Z'),
      env: ENV,
      store,
      run: succeeding as never,
      backoff,
      skipGateCheck: true,
      logger: silentLogger,
    })
    expect(duringBackoff.status).toBe('backoff')
    expect(succeeding).not.toHaveBeenCalled()

    // After the backoff window: retry happens and clears the failure state on success.
    const recovered = await runDailyAgentSchedulerTick({
      now: new Date('2026-12-23T04:26:00.000Z'),
      env: ENV,
      store,
      run: succeeding as never,
      backoff,
      skipGateCheck: true,
      logger: silentLogger,
    })
    expect(recovered).toMatchObject({ status: 'created', result: { postId: 77 } })
    expect(succeeding).toHaveBeenCalledTimes(1)
    expect(backoff.size).toBe(0)
  })

  it('treats an in-progress run lock as a normal skip without failure backoff', async () => {
    const { store } = makeStore()
    const backoff: SchedulerBackoff = new Map()
    const run = vi.fn(async () => ({
      status: 'skipped' as const,
      reason: 'already-running-this-slot',
      slot: 'morning' as const,
    }))

    const result = await runDailyAgentSchedulerTick({
      now: new Date('2026-12-23T04:10:00.000Z'),
      env: ENV,
      store,
      run: run as never,
      backoff,
      skipGateCheck: true,
      logger: silentLogger,
    })

    expect(result).toMatchObject({
      status: 'skipped',
      result: { reason: 'already-running-this-slot' },
    })
    expect(backoff.size).toBe(0)
  })
})

describe('tryAcquireAgentSlotLock', () => {
  function fakePayload(clientQuery: ReturnType<typeof vi.fn>) {
    const release = vi.fn()
    const client = { query: clientQuery, release }
    const connect = vi.fn(async () => client)
    const payload = { db: { pool: { connect } } } as unknown as Payload
    return { payload, client, release, connect }
  }

  it('acquires and releases the Postgres advisory lock on the same connection', async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce({ rows: [{ acquired: true }] })
      .mockResolvedValueOnce({ rows: [{ pg_advisory_unlock: true }] })
    const { payload, release, connect } = fakePayload(query)

    const lock = await tryAcquireAgentSlotLock(payload, 'daily:2026-12-23:morning')
    expect(lock.acquired).toBe(true)
    expect(connect).toHaveBeenCalledTimes(1)
    expect(query).toHaveBeenCalledWith(
      'SELECT pg_try_advisory_lock(hashtext($1), hashtext($2)) AS acquired',
      ['gracewood-agent-daily', 'daily:2026-12-23:morning'],
    )
    if (lock.acquired) await lock.release()
    expect(query).toHaveBeenCalledWith('SELECT pg_advisory_unlock(hashtext($1), hashtext($2))', [
      'gracewood-agent-daily',
      'daily:2026-12-23:morning',
    ])
    expect(release).toHaveBeenCalledTimes(1)
    if (lock.acquired) await lock.release()
    expect(release).toHaveBeenCalledTimes(1)
  })

  it('returns busy and releases the client when another process holds the lock', async () => {
    const query = vi.fn().mockResolvedValueOnce({ rows: [{ acquired: false }] })
    const { payload, release } = fakePayload(query)

    const lock = await tryAcquireAgentSlotLock(payload, 'daily:2026-12-23:morning')
    expect(lock.acquired).toBe(false)
    expect(release).toHaveBeenCalledTimes(1)
    expect(query).toHaveBeenCalledTimes(1)
  })

  it('falls back to an uncontended no-op lock when the adapter has no pool', async () => {
    const lock = await tryAcquireAgentSlotLock({ db: {} } as unknown as Payload, 'daily:test')
    expect(lock.acquired).toBe(true)
    if (lock.acquired) await lock.release()
  })
})
