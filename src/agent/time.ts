export type AgentSlot = 'morning' | 'evening'

export type DueAgentSlot = {
  slot: AgentSlot
  /** Local calendar date of the slot (YYYY-MM-DD in `timeZone`). */
  date: string
  /** Stable id for the slot, e.g. `2026-12-23:morning`. */
  key: string
  /** Instant the scheduled run is due (06:00 / 18:00 local by default). */
  dueAt: Date
  /** Start of the slot's dedupe window (local midnight / local noon). */
  since: Date
}

const HOUR_MS = 60 * 60 * 1000
const DEFAULT_DUE_HOURS = { morning: 6, evening: 18 }

/**
 * Resolve the logical slot occurrence for a run. Without an explicit slot it targets the latest
 * due slot occurrence (same as the scheduler). An explicit slot override resolves the most recent
 * scheduled occurrence of that slot at or before `now`, so delayed or cross-midnight runs stay
 * attached to their intended slot instead of leaking into the next slot's window.
 */
export function startOfSlotInTimeZone(
  now: Date,
  timeZone: string,
  slotOverride?: AgentSlot,
): DueAgentSlot {
  if (!slotOverride) return latestDueSlotInTimeZone(now, timeZone)

  const dayStart = startOfDayInTimeZone(now, timeZone)
  const today = formatLocalDate(dayStart, timeZone)
  const yesterdayStart = new Date(dayStart.getTime() - 24 * HOUR_MS)
  const morningDue = new Date(dayStart.getTime() + DEFAULT_DUE_HOURS.morning * HOUR_MS)
  const eveningDue = new Date(dayStart.getTime() + DEFAULT_DUE_HOURS.evening * HOUR_MS)

  if (slotOverride === 'morning') {
    if (now.getTime() >= morningDue.getTime()) {
      return {
        slot: 'morning',
        date: today,
        key: `${today}:morning`,
        dueAt: morningDue,
        since: dayStart,
      }
    }
    const previousDate = formatLocalDate(new Date(dayStart.getTime() - HOUR_MS), timeZone)
    return {
      slot: 'morning',
      date: previousDate,
      key: `${previousDate}:morning`,
      dueAt: new Date(yesterdayStart.getTime() + DEFAULT_DUE_HOURS.morning * HOUR_MS),
      since: yesterdayStart,
    }
  }
  if (now.getTime() >= eveningDue.getTime()) {
    return {
      slot: 'evening',
      date: today,
      key: `${today}:evening`,
      dueAt: eveningDue,
      since: new Date(dayStart.getTime() + 12 * HOUR_MS),
    }
  }
  const previousDate = formatLocalDate(new Date(dayStart.getTime() - HOUR_MS), timeZone)
  return {
    slot: 'evening',
    date: previousDate,
    key: `${previousDate}:evening`,
    dueAt: new Date(yesterdayStart.getTime() + DEFAULT_DUE_HOURS.evening * HOUR_MS),
    since: new Date(dayStart.getTime() - 12 * HOUR_MS),
  }
}

/**
 * Due slot occurrences the scheduler should reconcile right now: today's already-due slots
 * (oldest first, so a missed morning is still caught up even after 18:00) or, before today's
 * morning due time, yesterday's evening slot.
 */
export function dueSlotsForCatchUpInTimeZone(
  now: Date,
  timeZone: string,
  dueHours: { morning?: number; evening?: number } = {},
): DueAgentSlot[] {
  const latest = latestDueSlotInTimeZone(now, timeZone, dueHours)
  const morningHour = dueHours.morning ?? DEFAULT_DUE_HOURS.morning
  const eveningHour = dueHours.evening ?? DEFAULT_DUE_HOURS.evening
  const dayStart = startOfDayInTimeZone(now, timeZone)
  const today = formatLocalDate(dayStart, timeZone)
  const morningDue = new Date(dayStart.getTime() + morningHour * HOUR_MS)
  const eveningDue = new Date(dayStart.getTime() + eveningHour * HOUR_MS)
  const dueToday: DueAgentSlot[] = []
  if (now.getTime() >= morningDue.getTime()) {
    dueToday.push({
      slot: 'morning',
      date: today,
      key: `${today}:morning`,
      dueAt: morningDue,
      since: dayStart,
    })
  }
  if (now.getTime() >= eveningDue.getTime()) {
    dueToday.push({
      slot: 'evening',
      date: today,
      key: `${today}:evening`,
      dueAt: eveningDue,
      since: new Date(dayStart.getTime() + 12 * HOUR_MS),
    })
  }
  return dueToday.length ? dueToday : [latest]
}

/**
 * Return the most recent scheduled slot whose due time has passed in `timeZone`.
 * Defaults to 06:00 (morning) and 18:00 (evening) local time, matching the twice-daily trigger.
 */
export function latestDueSlotInTimeZone(
  now: Date,
  timeZone: string,
  dueHours: { morning?: number; evening?: number } = {},
): DueAgentSlot {
  const morningHour = dueHours.morning ?? DEFAULT_DUE_HOURS.morning
  const eveningHour = dueHours.evening ?? DEFAULT_DUE_HOURS.evening
  const dayStart = startOfDayInTimeZone(now, timeZone)
  const morningDue = new Date(dayStart.getTime() + morningHour * HOUR_MS)
  const eveningDue = new Date(dayStart.getTime() + eveningHour * HOUR_MS)
  const today = formatLocalDate(dayStart, timeZone)

  if (now.getTime() >= eveningDue.getTime()) {
    return {
      slot: 'evening',
      date: today,
      key: `${today}:evening`,
      dueAt: eveningDue,
      since: new Date(dayStart.getTime() + 12 * HOUR_MS),
    }
  }
  if (now.getTime() >= morningDue.getTime()) {
    return {
      slot: 'morning',
      date: today,
      key: `${today}:morning`,
      dueAt: morningDue,
      since: dayStart,
    }
  }

  // Before today's morning due time the latest due slot is yesterday's evening.
  const previousDayStart = new Date(dayStart.getTime() - 24 * HOUR_MS)
  const previousDate = formatLocalDate(new Date(dayStart.getTime() - HOUR_MS), timeZone)
  return {
    slot: 'evening',
    date: previousDate,
    key: `${previousDate}:evening`,
    dueAt: new Date(previousDayStart.getTime() + eveningHour * HOUR_MS),
    since: new Date(previousDayStart.getTime() + 12 * HOUR_MS),
  }
}

/** Return the UTC instant corresponding to 00:00 local time on `now`'s calendar day in `timeZone`. */
export function startOfDayInTimeZone(now: Date, timeZone: string): Date {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0)
  const guess = Date.UTC(get('year'), get('month') - 1, get('day'), 0, 0, 0)
  const offset = tzOffsetMs(new Date(guess), timeZone)
  return new Date(guess - offset)
}

function tzOffsetMs(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date)
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0)
  const asUTC = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  )
  return asUTC - date.getTime()
}

/** YYYY-MM-DD in the given time zone, used in prompts. */
export function formatLocalDate(now: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '00'
  return `${get('year')}-${get('month')}-${get('day')}`
}
