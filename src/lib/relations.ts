import { normalizeMediaUrl } from './format'
import type { Media } from '@/payload-types'

/** Helpers to narrow Payload relationship values (objects vs numeric IDs). Pure & client-safe. */

export function one<T>(value: T | number | null | undefined): T | null {
  return value && typeof value === 'object' ? (value as T) : null
}

export function many<T>(value: (T | number)[] | null | undefined): T[] {
  if (!value) return []
  return value.filter((v): v is T => Boolean(v) && typeof v === 'object')
}

export function mediaUrl(media: Media | number | null | undefined): string | null {
  const m = one(media)
  return m?.url ? normalizeMediaUrl(m.url) : null
}

export function mediaAlt(media: Media | number | null | undefined): string {
  return one(media)?.alt || ''
}

/** Prefer Payload's 1200×630 OG variant when available. */
export function mediaOgUrl(media: Media | number | null | undefined): string | null {
  const m = one(media)
  if (!m) return null
  const url = m.sizes?.og?.url || m.url
  return url ? normalizeMediaUrl(url) : null
}
