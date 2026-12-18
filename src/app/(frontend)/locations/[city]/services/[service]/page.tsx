import { ArrowRight, Check, Clock, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PackageCard } from '@/components/cards/Cards'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import {
  getFAQs,
  getLeadSettings,
  getLocations,
  getPackages,
  getServices,
  getShowrooms,
  getSiteSettings,
  one,
} from '@/lib/data'
import { waLink } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, faqSchema, serviceSchema } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ city: string; service: string }> }

async function resolve(citySlug: string, serviceSlug: string) {
  const [locations, services] = await Promise.all([getLocations(), getServices()])
  const location = locations.find((l) => l.slug === citySlug)
  const service = services.find((s) => s.slug === serviceSlug)
  return { location, service, locations, services }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: citySlug, service: serviceSlug } = await params
  const { location, service } = await resolve(citySlug, serviceSlug)
  if (!location || !service) return {}
  return buildMetadata({
    title: `${service.name} in ${location.city} — ${location.state}`,
    description: `${service.name} in ${location.city}: ${service.tagline} Gracewood Industry offers factory-direct pricing, free site measurement in ${location.city} and an itemised written quote.`.slice(0, 160),
    path: `/locations/${location.slug}/services/${service.slug}`,
    image: service.heroImage || location.heroImage,
  })
}

export default async function CityServicePage({ params }: Props) {
  const { city: citySlug, service: serviceSlug } = await params
  const { location, service, locations, services } = await resolve(citySlug, serviceSlug)
  if (!location || !service) notFound()

  const [site, leadSettings, allShowrooms, packages, faqs] = await Promise.all([
    getSiteSettings(),
    getLeadSettings(),
    getShowrooms(),
    getPackages(),
    getFAQs('locations'),
  ])

  const showrooms = allShowrooms.filter((s) => one(s.location)?.id === location.id)
  const localPhone = location.phone || site.phone
  const localPhoneE164 = localPhone.replace(/[^\d+]/g, '')
  const localWhatsapp = location.whatsapp || site.whatsappNumber
  const url = `${process.env.NEXT_PUBLIC_SITE_URL || ''}/locations/${location.slug}/services/${service.slug}`
  const crumbs = [
    { name: 'Locations', path: '/locations' },
    { name: location.city || '', path: `/locations/${location.slug}` },
    { name: service.name || '', path: `/locations/${location.slug}/services/${service.slug}` },
  ]
  const otherServices = services.filter((s) => s.id !== service.id)
  const otherCities = locations.filter((l) => l.id !== location.id)
  const waMessage = `Hi Gracewood Industry, I'm interested in ${service.name} in ${location.city}. Please share the details.`

  const serviceGraph = {
    ...serviceSchema({ name: service.name, slug: service.slug, tagline: service.tagline }, location.city || undefined),
    '@id': `${url}#service`,
    url,
    description: `${service.description || service.tagline}`,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${service.name} in ${location.city}`,
      itemListElement: (service.features || []).map((f) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: f } })),
    },
  }

  return (
    <>
      <JsonLd
        id="city-service-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          serviceGraph,
          ...(faqs.length ? [faqSchema(faqs)] : []),
        ]}
      />
      <PageHero
        eyebrow={`${location.city} · ${location.state}`}
        title={`${service.name} in ${location.city}`}
        description={`${service.tagline} Designed for ${location.city} homes, manufactured at our own factory and installed by our own team.`}
        crumbs={crumbs}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="#city-service-enquiry" variant="brass" size="lg">
            Get a free quote
          </ButtonLink>
          <ButtonLink href={`tel:${localPhoneE164}`} variant="outline" size="lg" external className="border-canvas/30 text-canvas hover:bg-canvas hover:text-evergreen">
            <Phone className="size-4" aria-hidden="true" /> {localPhone}
          </ButtonLink>
          <ButtonLink href={waLink(localWhatsapp, waMessage)} variant="whatsapp" size="lg" external>
            <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
          </ButtonLink>
        </div>
      </PageHero>

      {/* Intro + capabilities */}
      <Section tone="canvas" className="py-12 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="eyebrow mb-3">Overview</p>
            <h2 className="font-display text-3xl text-ink md:text-[2.4rem] md:leading-[1.1]">
              {service.name} for {location.city} homes — factory-direct
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-body">
              {location.intro} For {service.name.toLowerCase()}, our {location.city} team handles everything from the first measurement visit to final handover: {service.description || service.tagline}
            </p>
            {service.features?.length ? (
              <div className="mt-7">
                <h3 className="font-display text-xl text-ink">What’s included</h3>
                <ul className="mt-4 grid gap-2.5 text-[0.9375rem] text-body sm:grid-cols-2">
                  {service.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 rounded-card border border-line bg-card p-3.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <aside className="space-y-5">
            {location.whyChooseUs?.length ? (
              <div className="rounded-card border border-line bg-card p-6 md:p-7">
                <h2 className="font-display text-2xl text-ink">Why {location.city} families choose Gracewood</h2>
                <ul className="mt-4 space-y-3 text-[0.9375rem] text-body">
                  {location.whyChooseUs.map((w) => (
                    <li key={w} className="flex items-start gap-2.5">
                      <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" /> {w}
                    </li>
                  ))}
                </ul>
                {location.areasServed?.length ? (
                  <>
                    <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Areas we cover in {location.city}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {location.areasServed.map((a) => (
                        <span key={a} className="rounded-full bg-sand px-3 py-1 text-sm text-evergreen">{a}</span>
                      ))}
                    </div>
                  </>
                ) : null}
              </div>
            ) : null}

            {showrooms.length ? (
              <div className="rounded-card border border-brass/40 bg-sand/70 p-6">
                <p className="eyebrow mb-2">Visit us</p>
                {showrooms.map((s) => (
                  <div key={s.id} className="mt-2 first:mt-0">
                    <h3 className="font-display text-xl text-ink">{s.name}</h3>
                    <ul className="mt-3 space-y-2 text-sm text-body">
                      <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-brass-dark" aria-hidden="true" /> {s.address}</li>
                      {s.hours ? <li className="flex items-start gap-2.5"><Clock className="mt-0.5 size-4 shrink-0 text-brass-dark" aria-hidden="true" /><span className="whitespace-pre-line">{s.hours}</span></li> : null}
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <ButtonLink href={s.mapsUrl || site.mapsUrl} variant="primary" size="sm" external>Get directions</ButtonLink>
                      <ButtonLink href={`/showrooms/${s.slug}`} variant="outline" size="sm">Showroom details</ButtonLink>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-card border border-brass/40 bg-sand/70 p-6">
                <p className="eyebrow mb-2">Free site visit</p>
                <h3 className="font-display text-xl text-ink">We come to you in {location.city}</h3>
                <p className="mt-2 text-sm text-body">Book a free consultation and site measurement at your home — see samples, layouts and an itemised quote before you decide.</p>
                <ButtonLink href="#city-service-enquiry" variant="primary" size="md" className="mt-4">Book free site visit</ButtonLink>
              </div>
            )}
          </aside>
        </Container>
      </Section>

      {/* Packages */}
      {packages.length ? (
        <Section tone="sand" className="py-12 md:py-16">
          <Container>
            <SectionHeading
              eyebrow={`Popular in ${location.city}`}
              title={`Packages for ${location.city} homes`}
              description={`Indicative starting prices — your final ${service.name.toLowerCase()} quote follows a free site measurement in ${location.city}.`}
              action={<ButtonLink href="/offers" variant="outline" size="md">Compare packages <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>}
            />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {packages.slice(0, 3).map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} featured={Boolean(pkg.badge)} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* FAQ + enquiry */}
      <Section tone="canvas" id="city-service-enquiry" className="scroll-mt-24 py-12 md:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_460px] lg:items-start">
          <div>
            <p className="eyebrow mb-3">Questions from {location.city}</p>
            <h2 className="font-display text-3xl text-ink md:text-[2.4rem] md:leading-[1.1]">Good to know before you start</h2>
            {faqs.length ? (
              <Accordion className="mt-6" items={faqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))} name="city-service-faq" />
            ) : (
              <p className="mt-4 text-body">Call {localPhone} and we’ll answer any question about {service.name.toLowerCase()} in {location.city}.</p>
            )}
            <p className="mt-5 text-sm text-body">
              More questions? <Link href="/faq" className="font-semibold text-evergreen link-underline">Read the full FAQ</Link>
            </p>
          </div>
          <LeadForm
            source="contact"
            defaultCity={location.city || ''}
            interestLabel={`${service.name} in ${location.city}`}
            snapshot={{ kind: 'city_service', city: location.city, service: service.name }}
            title={`Get a free ${service.name.toLowerCase()} quote in ${location.city}`}
            subtitle={`Share a few details — a ${location.city} consultant will call you within ${leadSettings.responseSlaMinutes || 5} minutes during business hours.`}
            submitLabel="Get my free quote"
            slaMinutes={leadSettings.responseSlaMinutes || 5}
            phone={localPhone}
            phoneE164={localPhoneE164}
            whatsappNumber={localWhatsapp}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          />
        </Container>
      </Section>

      {/* Internal linking */}
      <Section tone="sand" className="py-12 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl text-ink">Other services in {location.city}</h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {otherServices.map((s) => (
                <Link key={s.id} href={`/locations/${location.slug}/services/${s.slug}`} className="group flex items-center justify-between gap-3 rounded-card border border-line bg-card px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-brass/60 hover:text-evergreen">
                  {s.name} in {location.city}
                  <ArrowRight className="size-4 shrink-0 text-brass transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
            <Link href={`/locations/${location.slug}`} className="mt-4 inline-flex text-sm font-semibold text-evergreen link-underline">
              Home interiors in {location.city} →
            </Link>
          </div>
          <div>
            <h2 className="font-display text-2xl text-ink">{service.name} in other cities</h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {otherCities.map((l) => (
                <Link key={l.id} href={`/locations/${l.slug}/services/${service.slug}`} className="group flex items-center justify-between gap-3 rounded-card border border-line bg-card px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-brass/60 hover:text-evergreen">
                  {service.name} in {l.city}
                  <ArrowRight className="size-4 shrink-0 text-brass transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
            <Link href={`/services/${service.slug}`} className="mt-4 inline-flex text-sm font-semibold text-evergreen link-underline">
              About our {service.name} service →
            </Link>
          </div>
        </Container>
      </Section>
    </>
  )
}
