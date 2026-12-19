import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { BranchDirectory } from '@/components/locations/BranchDirectory'
import { buildBranchEntries } from '@/components/locations/directoryData'
import { ExperienceCentreCards } from '@/components/locations/ExperienceCentreCards'
import { PlanningCta } from '@/components/locations/PlanningCta'
import { DlHeading } from '@/components/locations/typography'
import { JsonLd } from '@/components/seo/JsonLd'
import { getGalleryAlbums, getLocations, getShowrooms, getSiteSettings, one } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, localBusinessSchema } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const locations = await getLocations()
  return buildMetadata({
    title: 'Locations & Showroom: Nagercoil, Kanyakumari, Tirunelveli, Thiruvananthapuram',
    description:
      'Visit our factory and experience centre in Nagercoil, or book a free home consultation in Kanyakumari, Tirunelveli and Thiruvananthapuram.',
    path: '/locations',
    image: locations[0]?.heroImage,
  })
}

export default async function LocationsPage() {
  const [locations, showrooms, site, albums] = await Promise.all([
    getLocations(),
    getShowrooms(),
    getSiteSettings(),
    getGalleryAlbums(),
  ])
  const showroom = showrooms[0]
  const homeLocation = locations.find((l) => l.isServiceArea === false) || locations[0]
  const showroomLocation = showroom ? one(showroom.location) : null
  const showroomCityLocation =
    showroomLocation && typeof showroomLocation === 'object'
      ? locations.find((l) => l.id === showroomLocation.id) || homeLocation
      : homeLocation

  const interiorAlbum = albums.find((a) => a.albumType !== 'factory') || albums[0]
  const heroImage =
    one(showroom?.coverImage) ||
    one(interiorAlbum?.images?.[0]?.image) ||
    one(interiorAlbum?.cover) ||
    one(homeLocation?.heroImage) ||
    null

  const branches = buildBranchEntries({
    locations,
    showrooms,
    sitePhone: site.phone,
    sitePhoneE164: site.phoneE164,
    siteMapsUrl: site.mapsUrl,
    siteHours: site.hours,
  })

  const introCopy = `Gracewood Industry is a factory-direct home interior company based in Chettikulam, Nagercoil. Our factory and experience centre sit under one roof, where you can see materials, hardware and finishes up close and watch furniture being cut on our own CNC machines. From here our designers and installation crew serve homes across Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram. We do not run franchise showrooms: every project is handled by our own team, with itemised written quotes and the same factory-direct pricing. Scroll down to find your nearest branch, service area and map, or call or WhatsApp us at ${site.phone} to book a free consultation and site measurement.`

  return (
    <>
      <JsonLd
        id="locations-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Locations', path: '/locations' }]),
          ...(showroom ? [localBusinessSchema(showroom, site)] : []),
        ]}
      />
      <PageHero
        ratio="contact"
        title={
          <>
            <span className="border-b-2 border-white">Visit Our Factory</span>{' '}
            <em>Across Tamil Nadu &amp; Kerala</em>
          </>
        }
        image={heroImage}
      />

      <section className="bg-white pb-[28px] pt-[35px] min-[992px]:pb-[42px] min-[992px]:pt-[62px]">
        <div className="container-page">
          <DlHeading bold className="mb-[22px] min-[992px]:mb-[34px]">
            Our Locations &amp; Experience Centre
          </DlHeading>
          <p className="mx-auto max-w-[1320px] text-justify font-display text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
            {introCopy}
          </p>
        </div>
      </section>

      {/* State tabs + branch cards (desktop) / accordion (mobile) */}
      <BranchDirectory branches={branches} />

      {showroom && showroomCityLocation ? (
        <ExperienceCentreCards
          city={showroomCityLocation.city}
          location={showroomCityLocation}
          showrooms={[showroom]}
          nearestShowroom={showroom}
          sitePhone={site.phone}
          siteMapsUrl={site.mapsUrl}
          visitHref="/contact#enquiry"
          after={
            <div className="mx-auto flex max-w-[1000px] flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-[#e2e2e2] pt-6">
              <span className="text-[15px] text-[#4c4c4c]">Explore each location:</span>
              {locations.map((l) => (
                <Link
                  key={l.id}
                  href={`/locations/${l.slug}`}
                  className="text-[15px] font-medium text-[#814882] hover:underline"
                >
                  {l.city}
                </Link>
              ))}
            </div>
          }
        />
      ) : null}

      <PlanningCta />
    </>
  )
}

export const dynamic = 'force-dynamic'
