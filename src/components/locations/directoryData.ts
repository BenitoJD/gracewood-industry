import type { BranchCardEntry } from '@/components/locations/BranchDirectory'
import { one } from '@/lib/data'
import type { Location, Showroom } from '@/lib/types'
import { telHref } from '@/lib/format'

export function mapsSearchUrl(city: string, state?: string | null) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([city, state || 'Tamil Nadu', 'India'].join(', '))}`
}

export function prettyPhone(phone: string) {
  return phone.trim()
}

export function buildBranchEntries({
  locations,
  showrooms,
  sitePhone,
  sitePhoneE164,
  siteMapsUrl,
  siteHours,
}: {
  locations: Location[]
  showrooms: Showroom[]
  sitePhone: string
  sitePhoneE164: string
  siteMapsUrl: string
  siteHours: string
}): BranchCardEntry[] {
  const sorted = [...locations].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99) || a.id - b.id)
  return sorted.map((loc) => {
    const showroom = showrooms.find((s) => {
      const l = one(s.location)
      return l && typeof l === 'object' && l.id === loc.id
    })
    if (showroom) {
      const phone = showroom.phones?.[0] || loc.phone || sitePhone
      return {
        id: `loc-${loc.id}`,
        state: loc.state || 'Tamil Nadu',
        city: loc.city,
        name: showroom.name,
        kind: 'showroom',
        address: showroom.address,
        phone: prettyPhone(phone),
        phoneE164: showroom.phones?.[0] ? telHref(showroom.phones[0]).replace('tel:', '') : loc.phone ? telHref(loc.phone).replace('tel:', '') : sitePhoneE164,
        hours: showroom.hours || siteHours,
        mapUrl: showroom.mapsUrl || siteMapsUrl || mapsSearchUrl(loc.city, loc.state),
        href: `/locations/${loc.slug}`,
      }
    }
    const phone = loc.phone || sitePhone
    return {
      id: `loc-${loc.id}`,
      state: loc.state || 'Tamil Nadu',
      city: loc.city,
      name: `${loc.city}`,
      kind: 'service',
      areas: loc.areasServed || [],
      phone: prettyPhone(phone),
      phoneE164: loc.phone ? telHref(loc.phone).replace('tel:', '') : sitePhoneE164,
      mapUrl: mapsSearchUrl(loc.city, loc.state),
      href: `/locations/${loc.slug}`,
    }
  })
}
