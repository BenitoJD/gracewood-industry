import { NextResponse } from 'next/server'
import config from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * Liveness endpoint used by the Docker healthcheck, deploy smoke test and uptime monitors.
 * (Caddy's load-balancer health check uses `/api/ready`, which also honours the deploy drain
 * marker and promotion gate: this endpoint stays 200 while a slot is being drained.)
 * - 503 when the database / Payload is not ready
 * - 200 when the app can serve content
 */
const NO_STORE = { 'Cache-Control': 'no-store' }
type PoolLike = { query: (sql: string) => Promise<unknown> }

export async function GET() {
  try {
    const payload = await getPayload({ config })
    const pool = (payload.db as unknown as { pool?: PoolLike }).pool
    if (pool) await pool.query('SELECT 1')
    else await payload.count({ collection: 'packages' })
    return NextResponse.json(
      { status: 'ok', service: 'gracewood-industry', time: new Date().toISOString() },
      { headers: NO_STORE },
    )
  } catch (err) {
    return NextResponse.json(
      { status: 'error', error: err instanceof Error ? err.message : 'unavailable' },
      { status: 503, headers: NO_STORE },
    )
  }
}
