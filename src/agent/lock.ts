import type { Payload } from 'payload'

type PoolClient = {
  query: (sql: string, values?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }>
  release: (error?: Error) => void
}

type PoolLike = {
  connect: () => Promise<PoolClient>
}

const LOCK_NAMESPACE = 'gracewood-agent-daily'

export type AgentSlotLock = { acquired: true; release: () => Promise<void> } | { acquired: false }

/**
 * Cross-process slot lock backed by a Postgres advisory lock held on one pooled connection.
 * Prevents the in-app scheduler, GitHub Actions, manual triggers and overlapping blue/green
 * slots from generating two posts for the same time slot at once. The lock is automatically
 * released by Postgres if the process crashes or the container is stopped mid-run.
 */
export async function tryAcquireAgentSlotLock(
  payload: Payload,
  slotKey: string,
): Promise<AgentSlotLock> {
  const pool = (payload.db as unknown as { pool?: PoolLike }).pool
  // Non-Postgres / mock stores have no shared pool; callers still benefit from their in-process guard.
  if (!pool) return { acquired: true, release: async () => {} }

  const client = await pool.connect()
  let released = false
  const release = async () => {
    if (released) return
    released = true
    try {
      await client.query('SELECT pg_advisory_unlock(hashtext($1), hashtext($2))', [
        LOCK_NAMESPACE,
        slotKey,
      ])
    } catch (error) {
      console.warn(
        '[agent:daily] failed to release slot lock:',
        error instanceof Error ? error.message : error,
      )
    } finally {
      client.release()
    }
  }

  try {
    const result = await client.query(
      'SELECT pg_try_advisory_lock(hashtext($1), hashtext($2)) AS acquired',
      [LOCK_NAMESPACE, slotKey],
    )
    if (result.rows[0]?.acquired === true) return { acquired: true, release }
    released = true
    client.release()
    return { acquired: false }
  } catch (error) {
    released = true
    client.release(error instanceof Error ? error : undefined)
    throw error
  }
}
