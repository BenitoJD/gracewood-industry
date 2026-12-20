import { existsSync } from 'fs'
import { NextResponse } from 'next/server'
import config from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const DRAIN_FILE = process.env.DRAIN_FILE || '/tmp/draining'
const PROMOTION_GATE_FILE = process.env.PROMOTION_GATE_FILE || '/app/gate/draining'
const NO_STORE = { 'Cache-Control': 'no-store' }

type PoolLike = { query: (sql: string) => Promise<unknown> }

// Cache a successful DB probe briefly so frequent Caddy health checks don't hit Postgres/Payload
// every time. On failure the next probe retries immediately.
let dbReady = { ok: false, checkedAt: 0 }

async function isDbReady(): Promise<boolean> {
  const now = Date.now()
  if (dbReady.ok && now - dbReady.checkedAt < 10_000) return true
  const payload = await getPayload({ config })
  const pool = (payload.db as unknown as { pool?: PoolLike }).pool
  if (pool) await pool.query('SELECT 1')
  else await payload.count({ collection: 'packages' })
  dbReady = { ok: true, checkedAt: Date.now() }
  return true
}

/**
 * Readiness endpoint used by Caddy's active load-balancer health checks.
 * - 503 while the old slot is draining (/tmp/draining)
 * - 503 while a freshly started slot is waiting for its smoke test (promotion gate file)
 * - 503 when Payload/Postgres is not ready
 * - 200 when the slot can receive live traffic
 */
export async function GET() {
  if (existsSync(DRAIN_FILE)) {
    return NextResponse.json({ status: 'draining' }, { status: 503, headers: NO_STORE })
  }
  if (existsSync(PROMOTION_GATE_FILE)) {
    return NextResponse.json({ status: 'awaiting-promotion' }, { status: 503, headers: NO_STORE })
  }
  try {
    await isDbReady()
    return NextResponse.json({ status: 'ready' }, { headers: NO_STORE })
  } catch (err) {
    dbReady = { ok: false, checkedAt: Date.now() }
    return NextResponse.json(
      { status: 'error', error: err instanceof Error ? err.message : 'unavailable' },
      { status: 503, headers: NO_STORE },
    )
  }
}
