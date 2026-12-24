import { describe, expect, it } from 'vitest'
import {
  calcEmi,
  cn,
  formatDate,
  formatINR,
  formatLakh,
  initials,
  normalizeMediaUrl,
  savingPercent,
  slugify,
  telHref,
  waLink,
} from '@/lib/format'

describe('formatINR', () => {
  it('uses Indian digit grouping', () => {
    expect(formatINR(637000)).toBe('₹6,37,000')
    expect(formatINR(1140000)).toBe('₹11,40,000')
    expect(formatINR(15500)).toBe('₹15,500')
  })
  it('handles zero, null and undefined', () => {
    expect(formatINR(0)).toBe('₹0')
    expect(formatINR(null)).toBe('On request')
    expect(formatINR(undefined)).toBe('On request')
  })
  it('supports compact lakh output', () => {
    expect(formatINR(637000, { compact: true })).toBe('₹6.37 Lac')
    expect(formatINR(12000000, { compact: true })).toBe('₹120 Lac')
  })
})

describe('formatLakh', () => {
  it('formats package prices the way offers show them', () => {
    expect(formatLakh(565000)).toBe('₹5.65 Lac')
    expect(formatLakh(1140000)).toBe('₹11.40 Lac')
    expect(formatLakh(1650000)).toBe('₹16.50 Lac')
    expect(formatLakh(12000000)).toBe('₹120 Lac')
    expect(formatLakh(null)).toBe('On request')
  })
})

describe('savingPercent', () => {
  it('rounds the discount percentage', () => {
    expect(savingPercent(785000, 565000)).toBe(28)
    expect(savingPercent(1580000, 1140000)).toBe(28)
    expect(savingPercent(2380000, 1650000)).toBe(31)
  })
  it('returns null when there is no valid discount', () => {
    expect(savingPercent(500000, 600000)).toBeNull()
    expect(savingPercent(500000, 500000)).toBeNull()
    expect(savingPercent(null, 100)).toBeNull()
    expect(savingPercent(100, 0)).toBeNull()
  })
})

describe('calcEmi', () => {
  it('matches the standard reducing-balance formula', () => {
    // ₹1,00,000 at 12% p.a. for 12 months → ≈ ₹8,885 / month
    expect(calcEmi(100000, 12, 12)).toBe(8885)
    // 0% interest splits principal evenly
    expect(calcEmi(120000, 0, 12)).toBe(10000)
  })
  it('handles zero / negative inputs', () => {
    expect(calcEmi(0, 12, 36)).toBe(0)
    expect(calcEmi(100000, 12, 0)).toBe(0)
  })
})

describe('contact helpers', () => {
  it('builds tel: links without spaces', () => {
    expect(telHref('+91 63740 43346')).toBe('tel:+916374043346')
  })
  it('builds WhatsApp links with an encoded message', () => {
    expect(waLink('916374043346', 'Hi there')).toBe('https://wa.me/916374043346?text=Hi%20there')
    expect(waLink('+91 63740 43346')).toBe('https://wa.me/916374043346')
  })
})

describe('slugify', () => {
  it('creates url-safe slugs and trims separators', () => {
    expect(slugify("The Chettikulam Courtyard Home!")).toBe('the-chettikulam-courtyard-home')
    expect(slugify('  Modular Kitchen: 2026  ')).toBe('modular-kitchen-2026')
    expect(slugify("Design 'N' Build")).toBe('design-n-build')
  })
})

describe('normalizeMediaUrl', () => {
  it('strips our own origin so local media works with next/image', () => {
    const origin = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
    expect(normalizeMediaUrl('http://localhost:3000/api/media/file/x.png')).toBe('/api/media/file/x.png')
    expect(normalizeMediaUrl(`${origin}/api/media/file/x.png?v=2`)).toBe('/api/media/file/x.png?v=2')
  })
  it('keeps external URLs and relative paths untouched', () => {
    expect(normalizeMediaUrl('https://i.ytimg.com/vi/abc/hqdefault.jpg')).toBe('https://i.ytimg.com/vi/abc/hqdefault.jpg')
    expect(normalizeMediaUrl('/api/media/file/x.png')).toBe('/api/media/file/x.png')
    expect(normalizeMediaUrl(null)).toBeNull()
  })
})

describe('misc helpers', () => {
  it('formats dates in en-IN long form', () => {
    expect(formatDate('2026-12-18T00:00:00.000Z')).toBe('18 December 2026')
    expect(formatDate(null)).toBe('')
  })
  it('formats dates with native month names for Tamil and Hindi', () => {
    expect(formatDate('2026-12-18T00:00:00.000Z', 'ta')).toBe('18 டிசம்பர், 2026')
    expect(formatDate('2026-12-18T00:00:00.000Z', 'hi')).toBe('18 दिसंबर 2026')
  })
  it('derives initials for avatars', () => {
    expect(initials('Gracewood Design Team')).toBe('GD')
    expect(initials(undefined)).toBe('G')
  })
  it('merges class names', () => {
    expect(cn('px-2', false && 'hidden', 'text-sm')).toBe('px-2 text-sm')
    expect(cn('p-2', 'p-4')).toBe('p-4')
  })
})
