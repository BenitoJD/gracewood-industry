import { existsSync } from 'fs'
import { NextResponse } from 'next/server'
import config from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * Liveness endpoint used by the Docker healthcheck, deploy smoke test and uptime monitors.
 * (Caddy's load-balancer health check uses `/api/ready`, which also honours the promotion gate.)
 * - 503 "draining" when the slot is being taken out of rotation (deploy.sh touches the drain file)
 * - 503 when the database / Payload is not ready
 * - 200 when the app can serve content
 */
const DRAIN_FILE = process.env.DRAIN_FILE || '/tmp/draining'
const NO_STORE = { 'Cache-Control': 'no-store' }

export async function GET() {
  if (existsSync(DRAIN_FILE)) {
    return NextResponse.json({ status: 'draining' }, { status: 503, headers: NO_STORE })
  }
  try {
    const payload = await getPayload({ config })
    await payload.count({ collection: 'packages' })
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
