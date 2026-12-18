import { ArrowRight, Check, Clock, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LocationCard, PackageCard, ProjectCard, TestimonialCard } from '@/components/cards/Cards'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import {
  getFAQs,
  getLeadSettings,
  getLocations,
  getPackages,
  getProjects,
  getServices,
  getShowrooms,
  getSiteSettings,
  getTestimonials,
  one,
} from '@/lib/data'
import { waLink } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, faqSchema, locationSchema } from '@/lib/seo'


export async function generateStaticParams() {
  const locations = await getLocations()
  return locations.map((l) => ({ city: l.slug }))
}

type Props = { params: Promise<{ city: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: slug } = await params
  const locations = await getLocations()
  const loc = locations.find((l) => l.slug === slug)
  if (!loc) return {}
  return buildMetadata({
    title: loc.seo?.title || `Home Interior Designers in ${loc.city} — Factory-Direct`,
    description:
      loc.seo?.description ||
      `Custom home interiors, modular kitchens and wardrobes for homes in ${loc.city}. Designed for your space, made at our own factory, installed by our own team. Free consultation and estimate.`,
    path: `/locations/${loc.slug}`,
    image: loc.seo?.image || loc.heroImage,
    noIndex: loc.seo?.noIndex,
  })
}

export default async function LocationDetailPage({ params }: Props) {
  const { city: slug } = await params
  const [locations, allShowrooms, packages, projects, services, testimonials, faqs, site, leadSettings] = await Promise.all([
    getLocations(),
    getShowrooms(),
    getPackages(),
    getProjects(),
    getServices(),
    getTestimonials(),
    getFAQs('locations'),
    getSiteSettings(),
    getLeadSettings(),
  ])
  const location = locations.find((l) => l.slug === slug)
  if (!location) notFound()

  const showrooms = allShowrooms.filter((s) => one(s.location)?.id === location.id)
  const localPhone = location.phone || site.phone
  const localPhoneE164 = localPhone.replace(/[^\d+]/g, '')
  const localWhatsapp = location.whatsapp || site.whatsappNumber
  const cityProjects = projects.filter((p) => p.city?.toLowerCase() === location.city?.toLowerCase()).slice(0, 3)
  const cityTestimonials = testimonials
    .filter((t) => t.city?.toLowerCase() === location.city?.toLowerCase())
    .concat(testimonials.filter((t) => t.city?.toLowerCase() !== location.city?.toLowerCase()))
    .slice(0, 3)
  const nearby = (location.nearbyLocations || []).map((n) => one(n)).filter(Boolean)
  const pageFaqs = faqs.length ? faqs : []
  const url = `${process.env.NEXT_PUBLIC_SITE_URL || ''}/locations/${location.slug}`
  const crumbs = [
    { name: 'Locations', path: '/locations' },
    { name: location.city || '', path: `/locations/${location.slug}` },
  ]

  return (
    <>
      <JsonLd
        id="location-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          locationSchema(location, url, site),
          ...(pageFaqs.length ? [faqSchema(pageFaqs)] : []),
        ]}
      />
      <PageHero
        eyebrow={location.isServiceArea === false ? 'Showroom & factory' : 'Service area'}
        title={`Home Interior Designers in ${location.city}`}
        description={location.tagline}
        crumbs={crumbs}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="#city-enquiry" variant="brass" size="lg">
            Get a free estimate
          </ButtonLink>
          <ButtonLink href={`tel:${localPhoneE164}`} variant="outline" size="lg" external className="border-canvas/30 text-canvas hover:bg-canvas hover:text-evergreen">
            <Phone className="size-4" aria-hidden="true" /> {localPhone}
          </ButtonLink>
          <ButtonLink
            href={waLink(localWhatsapp, `Hi Gracewood Industry, I'm planning home interiors in ${location.city}. Please share details.`)}
            variant="whatsapp"
            size="lg"
            external
          >
            <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
          </ButtonLink>
        </div>
      </PageHero>

      {/* Intro + why */}
      <Section tone="canvas" className="py-12 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-lg leading-relaxed text-body">{location.intro}</p>
            {location.description ? <p className="mt-4 leading-relaxed text-body">{location.description}</p> : null}
            {location.areasServed?.length ? (
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Areas we cover in {location.city}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {location.areasServed.map((a) => (
                    <span key={a} className="rounded-full bg-sand px-3 py-1 text-sm text-evergreen">{a}</span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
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
            </div>
          ) : null}
        </Container>
      </Section>

      {/* Showrooms or service-area note */}
      {showrooms.length ? (
        <Section tone="sand" className="py-12 md:py-16">
          <Container>
            <SectionHeading eyebrow="Visit us" title={`Our ${location.city} showroom & factory`} />
            <div className="grid gap-6 md:grid-cols-2">
              {showrooms.map((s) => (
                <div key={s.id} className="rounded-card border border-line bg-card p-6 md:p-7">
                  <h3 className="font-display text-2xl text-ink">{s.name}</h3>
                  <ul className="mt-4 space-y-3 text-[0.9375rem] text-body">
                    <li className="flex items-start gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-brass-dark" aria-hidden="true" /> {s.address}</li>
                    {s.phones?.map((p) => (
                      <li key={p} className="flex items-center gap-3"><Phone className="size-5 shrink-0 text-brass-dark" aria-hidden="true" /><a className="font-medium text-ink hover:text-evergreen" href={`tel:${p.replace(/[^\d+]/g, '')}`}>{p}</a></li>
                    ))}
                    {s.hours ? <li className="flex items-start gap-3"><Clock className="mt-0.5 size-5 shrink-0 text-brass-dark" aria-hidden="true" /><span className="whitespace-pre-line">{s.hours}</span></li> : null}
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <ButtonLink href={s.mapsUrl || site.mapsUrl} variant="primary" size="md" external>Get directions</ButtonLink>
                    <ButtonLink href={`/showrooms/${s.slug}`} variant="outline" size="md">Showroom details <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </Section>
      ) : (
        <Section tone="sand" className="py-10 md:py-14">
          <Container>
            <div className="flex flex-col items-start justify-between gap-5 rounded-card border border-line bg-card p-6 sm:flex-row sm:items-center md:p-8">
              <div>
                <h2 className="font-display text-2xl text-ink">We come to you in {location.city}</h2>
                <p className="mt-2 max-w-xl text-body">No showroom needed — book a free consultation and site measurement at your home, and see samples and 3D layouts in person.</p>
              </div>
              <ButtonLink href="#city-enquiry" variant="primary" size="lg" className="shrink-0">Book free site visit</ButtonLink>
            </div>
          </Container>
        </Section>
      )}

      {/* Packages */}
      {packages.length ? (
        <Section tone="canvas" className="py-12 md:py-16">
          <Container>
            <SectionHeading
              eyebrow={`Popular in ${location.city}`}
              title="Packages, delivered to your door"
              description={`Indicative starting prices for ${location.city} homes — your final quote follows a free site measurement.`}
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

      {/* Services in this city (city × service landing pages) */}
      {services.length ? (
        <Section tone="canvas" className="py-12 md:py-16">
          <Container>
            <SectionHeading
              eyebrow={`${location.city} services`}
              title={`What we do for ${location.city} homes`}
              description={`Explore each service for ${location.city} — inclusions, local coverage and a free quote.`}
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <Link
                  key={s.id}
                  href={`/locations/${location.slug}/services/${s.slug}`}
                  className="group flex items-center justify-between gap-4 rounded-card border border-line bg-card px-5 py-4 transition-colors hover:border-brass/60"
                >
                  <div>
                    <p className="font-display text-lg text-ink group-hover:text-evergreen">
                      {s.name} in {location.city}
                    </p>
                    <p className="line-clamp-1 text-xs text-muted">{s.tagline}</p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-brass transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* Projects */}
      {cityProjects.length ? (
        <Section tone="sand" className="py-12 md:py-16">
          <Container>
            <SectionHeading eyebrow={`Recent work in ${location.city}`} title={`Homes we’ve delivered in ${location.city}`} action={<ButtonLink href="/projects" variant="outline" size="md">All projects</ButtonLink>} />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {cityProjects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* Testimonials */}
      {cityTestimonials.length ? (
        <Section tone="canvas" className="py-12 md:py-16">
          <Container>
            <SectionHeading eyebrow="Client stories" title={`What ${location.city} families say`} />
            <div className="grid gap-6 md:grid-cols-3">
              {cityTestimonials.map((t) => (
                <TestimonialCard key={t.id} t={t} compact />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* FAQs + form */}
      <Section tone="sand" id="city-enquiry" className="scroll-mt-24 py-12 md:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_460px] lg:items-start">
          <div>
            <p className="eyebrow mb-3">Questions from {location.city}</p>
            <h2 className="font-display text-3xl text-ink md:text-[2.4rem] md:leading-[1.1]">Good to know before you start</h2>
            {pageFaqs.length ? (
              <Accordion className="mt-6" items={pageFaqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))} name="city-faq" />
            ) : (
              <p className="mt-4 text-body">Call {localPhone} and we’ll answer any question about interiors in {location.city}.</p>
            )}
            <p className="mt-5 text-sm text-body">
              More questions? <Link href="/faq" className="font-semibold text-evergreen link-underline">Read the full FAQ</Link>
            </p>
          </div>
          <LeadForm
            source="free_estimate"
            defaultCity={location.city || ''}
            title={`Get a free estimate for your ${location.city} home`}
            subtitle={`Tell us a little about your space. A ${location.city} design consultant will call you within ${leadSettings.responseSlaMinutes || 5} minutes during business hours.`}
            submitLabel="Get my free estimate"
            slaMinutes={leadSettings.responseSlaMinutes || 5}
            phone={localPhone}
            phoneE164={localPhoneE164}
            whatsappNumber={localWhatsapp}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          />
        </Container>
      </Section>

      {nearby.length ? (
        <Section tone="canvas" className="py-12 md:py-16">
          <Container>
            <SectionHeading eyebrow="Nearby" title="We also serve these locations" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {nearby.map((l) => (l ? <LocationCard key={l.id} location={l} /> : null))}
            </div>
          </Container>
        </Section>
      ) : null}

      <CtaBand defaultCity={location.city || ''} eyebrow={`Planning interiors in ${location.city}?`} title="Let’s turn your floor plan into a home you love." />
    </>
  )
}

export const dynamic = 'force-dynamic'
