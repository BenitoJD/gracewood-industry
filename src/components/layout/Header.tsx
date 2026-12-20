import { getLocations, getRooms, getSiteSettings } from '@/lib/data'
import { HeaderClient } from './HeaderClient'

export async function Header() {
  const [site, rooms, locations] = await Promise.all([
    getSiteSettings(),
    getRooms(),
    getLocations(),
  ])

  return (
    <HeaderClient
      phone={site.phone}
      phoneE164={site.phoneE164}
      tickerCities={site.tickerCities || []}
      rooms={rooms.map((r) => ({ name: r.name, slug: r.slug, tagline: r.tagline }))}
      locations={locations.map((l) => ({
        city: l.city,
        slug: l.slug,
        state: l.state || 'Tamil Nadu',
        phone: l.phone || null,
      }))}
    />
  )
}
