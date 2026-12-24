import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Locale } from '@/i18n/config'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Format integer rupees in Indian grouping: 637000 -> "₹6,37,000" */
export function formatINR(value?: number | null, opts?: { compact?: boolean }): string {
  if (value === null || value === undefined || Number.isNaN(value)) return 'On request'
  if (opts?.compact) {
    const lakhs = value / 100000
    const formatted = lakhs >= 100 ? lakhs.toFixed(0) : lakhs.toFixed(2).replace(/\.?0+$/, '')
    return `₹${formatted} Lac`
  }
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value)}`
}

/** 637000 -> "₹6.37 Lac" */
export function formatLakh(value?: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) return 'On request'
  const lakhs = value / 100000
  const formatted = lakhs >= 100 ? lakhs.toFixed(0) : lakhs.toFixed(2)
  return `₹${formatted} Lac`
}

export function savingPercent(original?: number | null, offer?: number | null): number | null {
  if (!original || !offer || original <= offer) return null
  return Math.round(((original - offer) / original) * 100)
}

/** Standard reducing-balance EMI */
export function calcEmi(principal: number, annualRatePercent: number, tenureMonths: number): number {
  if (principal <= 0 || tenureMonths <= 0) return 0
  const r = annualRatePercent / 12 / 100
  if (r === 0) return Math.round(principal / tenureMonths)
  const emi = (principal * r * Math.pow(1 + r, tenureMonths)) / (Math.pow(1 + r, tenureMonths) - 1)
  return Math.round(emi)
}

const DATE_LOCALES: Record<Locale, string> = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
}

export function formatDate(value?: string | Date | null, locale: Locale = 'en'): string {
  if (!value) return ''
  const d = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat(DATE_LOCALES[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(d)
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

export function waLink(number: string, message?: string): string {
  const digits = number.replace(/[^\d]/g, '')
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${digits}${text}`
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}

export function roomsSummary(rooms?: { name: string }[] | null): string {
  if (!rooms?.length) return ''
  return rooms.map((r) => r.name).join(' · ')
}

/**
 * Payload may return absolute media URLs (e.g. http://localhost:3000/api/media/file/x.png).
 * next/image needs either a relative path for local files or a configured remote host -
 * strip our own origin so local media always resolves against localPatterns.
 */
export function normalizeMediaUrl(url?: string | null): string | null {
  if (!url) return null
  if (/^https?:\/\//i.test(url)) {
    try {
      const u = new URL(url)
      const site = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : null
      if (u.hostname === 'localhost' || u.hostname === '127.0.0.1' || (site && u.host === site.host)) {
        return `${u.pathname}${u.search}`
      }
    } catch {
      return url
    }
  }
  return url
}

export function initials(name?: string): string {
  if (!name) return 'G'
  const parts = name
    .replace(/[&]/g, ' ')
    .split(/\s+/)
    .map((p) => p.replace(/[^\p{L}\p{N}]/gu, ''))
    .filter((p) => p && p.toLowerCase() !== 'and')
  if (!parts.length) return 'G'
  const firstTwo = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '')
  return firstTwo.join('') || 'G'
}
