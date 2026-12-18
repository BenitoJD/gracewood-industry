import { getLocations, getPackages, getRooms, getSiteSettings } from '@/lib/data'
import { waLink } from '@/lib/format'
import { HeaderClient } from './HeaderClient'

export async function Header() {
  const [site, rooms, packages, locations] = await Promise.all([
    getSiteSettings(),
    getRooms(),
    getPackages(),
    getLocations(),
  ])

  return (
    <HeaderClient
      siteName={site.siteName}
      phone={site.phone}
      phoneE164={site.phoneE164}
      whatsappHref={waLink(site.whatsappNumber, site.whatsappMessage)}
      email={site.email}
      hours={site.hours}
      addressLines={site.addressLines}
      tickerCities={site.tickerCities || []}
      rooms={rooms.map((r) => ({ name: r.name, slug: r.slug, tagline: r.tagline }))}
      packages={packages.map((p) => ({ title: p.title, slug: p.slug, bhk: p.bhk, offerPrice: p.offerPrice }))}
      locations={locations.map((l) => ({
        city: l.city,
        slug: l.slug,
        state: l.state || 'Tamil Nadu',
        phone: l.phone || null,
      }))}
    />
  )
}
