/** Split `now` into the local morning (00:00–11:59) or evening (12:00–23:59) slot in `timeZone`. */
export function startOfSlotInTimeZone(
  now: Date,
  timeZone: string,
  slotOverride?: 'morning' | 'evening',
): { slot: 'morning' | 'evening'; since: Date } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    hour: '2-digit',
  }).formatToParts(now)
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? 0)
  const dayStart = startOfDayInTimeZone(now, timeZone)
  const slot = slotOverride ?? (hour < 12 ? 'morning' : 'evening')
  if (slot === 'morning') return { slot, since: dayStart }
  // India has no DST, so local noon is always 12 hours after local midnight.
  return { slot, since: new Date(dayStart.getTime() + 12 * 60 * 60 * 1000) }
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
