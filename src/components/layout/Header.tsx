import { getRooms, getSiteSettings } from '@/lib/data'
import { waLink } from '@/lib/format'
import { HeaderClient } from './HeaderClient'

export async function Header() {
  const [site, rooms] = await Promise.all([getSiteSettings(), getRooms()])

  return (
    <HeaderClient
      siteName={site.siteName}
      phone={site.phone}
      phoneE164={site.phoneE164}
      whatsappHref={waLink(site.whatsappNumber, site.whatsappMessage)}
      email={site.email}
      hours={site.hours}
      addressLines={site.addressLines}
      mapsUrl={site.mapsUrl}
      tickerCities={site.tickerCities || []}
      rooms={rooms.map((r) => ({ name: r.name, slug: r.slug, tagline: r.tagline }))}
    />
  )
}
