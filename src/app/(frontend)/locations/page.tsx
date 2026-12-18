import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { LocationCard } from '@/components/cards/Cards'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getLocations, getShowrooms, getSiteSettings } from '@/lib/data'
import { waLink } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, localBusinessSchema } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  const locations = await getLocations()
  return buildMetadata({
    title: 'Locations & Showroom — Nagercoil, Kanyakumari, Tirunelveli, Thiruvananthapuram',
    description:
      'Visit our factory and experience centre in Nagercoil, or book a free home consultation in Kanyakumari, Tirunelveli and Thiruvananthapuram.',
    path: '/locations',
    image: locations[0]?.heroImage,
  })
}

export default async function LocationsPage() {
  const [locations, showrooms, site] = await Promise.all([getLocations(), getShowrooms(), getSiteSettings()])
  const showroom = showrooms[0]
  const serviceAreas = locations.filter((l) => l.isServiceArea !== false)
  const homeLocation = locations.find((l) => l.isServiceArea === false) || locations[0]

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
        eyebrow="Locations"
        title={
          <>
            Factory in Nagercoil. <em className="font-light italic text-brass-light">Serving homes across the region.</em>
          </>
        }
        description="Walk into our factory and experience centre in Chettikulam, Nagercoil — or book a free consultation and site measurement at your home."
        crumbs={[{ name: 'Locations', path: '/locations' }]}
      />

      {showroom ? (
        <Section tone="canvas" className="py-12 md:py-16">
          <Container>
            <SectionHeading eyebrow="Visit us" title="Our factory & experience centre" description="See the machines, touch the materials and meet the people who will build your interiors." />
            <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="relative aspect-[16/10] min-w-0 overflow-hidden rounded-panel border border-line">
                <SmartImage media={showroom.coverImage} label={showroom.name} seed={showroom.slug} sizes="(min-width: 1024px) 55vw, 100vw" priority />
              </div>
              <div className="min-w-0 rounded-card border border-line bg-card p-6 md:p-8">
                <h3 className="font-display text-2xl text-ink">{showroom.name}</h3>
                <ul className="mt-5 space-y-3.5 text-[0.9375rem] text-body">
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-brass-dark" aria-hidden="true" />
                    <span>{showroom.address}</span>
                  </li>
                  {showroom.phones?.map((p) => (
                    <li key={p} className="flex items-center gap-3">
                      <Phone className="size-5 shrink-0 text-brass-dark" aria-hidden="true" />
                      <a href={`tel:${p.replace(/[^\d+]/g, '')}`} className="font-medium text-ink hover:text-evergreen">{p}</a>
                    </li>
                  ))}
                  {showroom.email ? (
                    <li className="flex items-center gap-3">
                      <Mail className="size-5 shrink-0 text-brass-dark" aria-hidden="true" />
                      <a href={`mailto:${showroom.email}`} className="min-w-0 break-all hover:text-evergreen">{showroom.email}</a>
                    </li>
                  ) : null}
                  {showroom.hours ? (
                    <li className="flex items-start gap-3">
                      <Clock className="mt-0.5 size-5 shrink-0 text-brass-dark" aria-hidden="true" />
                      <span className="whitespace-pre-line">{showroom.hours}</span>
                    </li>
                  ) : null}
                </ul>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <ButtonLink href={showroom.mapsUrl || site.mapsUrl} variant="primary" size="md" external>
                    <MapPin className="size-4" aria-hidden="true" /> Get directions
                  </ButtonLink>
                  <ButtonLink
                    href={waLink(site.whatsappNumber, 'Hi Gracewood Industry, I would like to visit your factory and experience centre in Nagercoil.')}
                    variant="whatsapp"
                    size="md"
                    external
                  >
                    <MessageCircle className="size-4" aria-hidden="true" /> Book a visit on WhatsApp
                  </ButtonLink>
                  <ButtonLink href={`/showrooms/${showroom.slug}`} variant="outline" size="md">
                    Showroom details
                  </ButtonLink>
                </div>
              </div>
            </div>
          </Container>
        </Section>
      ) : null}

      {serviceAreas.length ? (
        <Section tone="sand">
          <Container>
            <SectionHeading eyebrow="Service areas" title="We also deliver and install in" description="Same factory, same team, same transparent pricing — with free site measurement at your home." />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {serviceAreas.map((l) => (
                <LocationCard key={l.id} location={l} />
              ))}
            </div>
            <p className="mt-6 text-sm text-muted">
              Not sure if we cover your area?{' '}
              <a href={waLink(site.whatsappNumber, 'Hi Gracewood Industry, do you serve my area?')} target="_blank" rel="noopener noreferrer" className="font-semibold text-evergreen link-underline">
                Ask us on WhatsApp
              </a>{' '}
              — we’ll confirm the same day.
            </p>
          </Container>
        </Section>
      ) : null}

      <CtaBand eyebrow="Prefer we come to you?" title="Book a free consultation and site measurement at your home." />
      <div className="hidden">{homeLocation ? <Link href={`/locations/${homeLocation.slug}`}>{homeLocation.city}</Link> : null}</div>
    </>
  )
}

export const dynamic = 'force-dynamic'
