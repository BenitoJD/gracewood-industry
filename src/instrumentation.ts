/**
 * Runs once per Next.js server instance. Starts the production-only daily content agent
 * scheduler (self-healing catch-up for the 06:00 / 18:00 IST slots). Guarded so builds,
 * tests, dev servers and edge runtimes never start timers or touch the database.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  if (process.env.NODE_ENV !== 'production') return
  if (process.env.NEXT_PHASE === 'phase-production-build') return
  const schedulerFlag = (process.env.AGENT_SCHEDULER_ENABLED || '').trim().toLowerCase()
  if (['false', '0', 'off', 'no'].includes(schedulerFlag)) return

  const { startDailyAgentScheduler } = await import('./agent/scheduler')
  startDailyAgentScheduler()
}
