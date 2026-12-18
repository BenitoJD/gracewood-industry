import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getLeadSettings, getShowroomBySlug, getShowrooms, getSiteSettings, mediaUrl, one } from '@/lib/data'
import { waLink } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, localBusinessSchema } from '@/lib/seo'


export async function generateStaticParams() {
  const showrooms = await getShowrooms()
  return showrooms.map((s) => ({ slug: s.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const showroom = await getShowroomBySlug(slug)
  if (!showroom) return {}
  return buildMetadata({
    title: showroom.seo?.title || `${showroom.name} — Visit Our Factory & Experience Centre`,
    description: showroom.seo?.description || `Visit ${showroom.name}: ${showroom.address}. See materials, finishes and live CNC production. Book a free consultation.`,
    path: `/showrooms/${showroom.slug}`,
    image: showroom.seo?.image || showroom.coverImage,
  })
}

export default async function ShowroomPage({ params }: Props) {
  const { slug } = await params
  const [showroom, site, leadSettings] = await Promise.all([getShowroomBySlug(slug), getSiteSettings(), getLeadSettings()])
  if (!showroom) notFound()
  const location = one(showroom.location)
  const gallery = (showroom.gallery || [])
    .map((g) => {
      const m = one(g)
      const url = mediaUrl(g)
      return m && url ? { id: m.id, url, alt: m.alt } : null
    })
    .filter((g): g is { id: number; url: string; alt: string } => Boolean(g))
  const crumbs = [
    { name: 'Locations', path: '/locations' },
    { name: location?.city || 'Showroom', path: location ? `/locations/${location.slug}` : '/locations' },
    { name: showroom.name, path: `/showrooms/${showroom.slug}` },
  ]
  const phone = showroom.phones?.[0] || site.phone
  const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(showroom.address)}&output=embed`

  return (
    <>
      <JsonLd
        id="showroom-schema"
        data={[breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]), localBusinessSchema(showroom, site)]}
      />
      <PageHero eyebrow="Showroom & factory" title={showroom.name} description={location?.tagline} crumbs={crumbs}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={showroom.mapsUrl || site.mapsUrl} variant="brass" size="lg" external>
            <MapPin className="size-4" aria-hidden="true" /> Get directions
          </ButtonLink>
          <ButtonLink href={`tel:${phone.replace(/[^\d+]/g, '')}`} variant="outline" size="lg" external className="border-canvas/30 text-canvas hover:bg-canvas hover:text-evergreen">
            <Phone className="size-4" aria-hidden="true" /> {phone}
          </ButtonLink>
        </div>
      </PageHero>

      <Section tone="canvas" className="py-12 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="min-w-0">
            <div className="relative aspect-[16/10] overflow-hidden rounded-panel border border-line">
              <SmartImage media={showroom.coverImage} label={showroom.name} seed={showroom.slug} sizes="(min-width: 1024px) 55vw, 100vw" priority />
            </div>
            {gallery.length > 1 ? (
              <div className="mt-3 grid grid-cols-3 gap-3">
                {gallery.slice(1, 4).map((g) => (
                  <div key={g.id} className="relative aspect-[4/3] overflow-hidden rounded-card border border-line">
                    <Image src={g.url} alt={g.alt || showroom.name || ''} fill sizes="(min-width: 1024px) 18vw, 33vw" className="object-cover" />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="min-w-0 rounded-card border border-line bg-card p-6 md:p-8">
            <h2 className="font-display text-2xl text-ink">Plan your visit</h2>
            <ul className="mt-5 space-y-4 text-[0.9375rem] text-body">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-brass-dark" aria-hidden="true" />
                <span>
                  {showroom.address}
                  {showroom.landmark ? <span className="mt-0.5 block text-sm text-muted">Landmark: {showroom.landmark}</span> : null}
                </span>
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
              <ButtonLink href={waLink(showroom.whatsapp || site.whatsappNumber, `Hi Gracewood Industry, I would like to visit ${showroom.name}.`)} variant="whatsapp" size="md" external>
                <MessageCircle className="size-4" aria-hidden="true" /> Book a visit on WhatsApp
              </ButtonLink>
              <ButtonLink href={showroom.mapsUrl || site.mapsUrl} variant="outline" size="md" external>
                Open in Google Maps
              </ButtonLink>
            </div>
            <div className="mt-6 overflow-hidden rounded-card border border-line">
              <iframe
                title={`Map to ${showroom.name}`}
                src={mapEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-64 w-full"
              />
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="sand" id="visit" className="scroll-mt-24 py-12 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="min-w-0">
            <p className="eyebrow mb-3">Book a visit</p>
            <h2 className="font-display text-3xl text-ink md:text-[2.4rem] md:leading-[1.1]">Prefer a guided walkthrough? We’ll keep time for you.</h2>
            <p className="mt-4 text-body">
              Tell us when you’d like to visit and what you’re planning. We’ll confirm your slot on WhatsApp and have samples ready for your rooms.
            </p>
          </div>
          <div className="min-w-0">
            <LeadForm
              source="contact"
              variant="compact"
              defaultCity={location?.city || ''}
              interestLabel={`Visit request: ${showroom.name}`}
              title="Request a visit slot"
              subtitle={`We’ll call you within ${leadSettings.responseSlaMinutes || 5} minutes during business hours to confirm.`}
              submitLabel="Request visit slot"
              slaMinutes={leadSettings.responseSlaMinutes || 5}
              phone={site.phone}
              phoneE164={site.phoneE164}
              whatsappNumber={site.whatsappNumber}
              turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
            />
          </div>
        </Container>
      </Section>
    </>
  )
}

export const dynamic = 'force-dynamic'
