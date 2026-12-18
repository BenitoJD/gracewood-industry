import { ArrowRight, Check, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import { ProcessSteps } from '@/components/sections/ProcessSteps'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getLeadSettings, getServiceBySlug, getServices, getSiteSettings } from '@/lib/data'
import { waLink } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, serviceSchema } from '@/lib/seo'


export async function generateStaticParams() {
  const services = await getServices()
  return services.map((s) => ({ slug: s.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const service = await getServiceBySlug(slug)
  if (!service) return {}
  return buildMetadata({
    title: service.seo?.title || `${service.name} — Gracewood Industry`,
    description: service.seo?.description || service.tagline,
    path: `/services/${service.slug}`,
    image: service.seo?.image || service.heroImage,
  })
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params
  const [service, allServices, site, leadSettings] = await Promise.all([getServiceBySlug(slug), getServices(), getSiteSettings(), getLeadSettings()])
  if (!service) notFound()
  const others = allServices.filter((s) => s.id !== service.id)
  const crumbs = [
    { name: 'Services', path: '/services' },
    { name: service.name || '', path: `/services/${service.slug}` },
  ]

  return (
    <>
      <JsonLd
        id="service-schema"
        data={[breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]), { ...serviceSchema({ name: service.name, slug: service.slug, tagline: service.tagline }), '@id': `${process.env.NEXT_PUBLIC_SITE_URL || ''}/services/${service.slug}#service` }]}
      />
      <PageHero eyebrow="Service" title={service.name || ''} description={service.tagline} crumbs={crumbs}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="#service-enquiry" variant="brass" size="lg">
            Get a free quote
          </ButtonLink>
          <ButtonLink
            href={waLink(site.whatsappNumber, `Hi Gracewood Industry, I'd like a quote for ${service.name}.`)}
            variant="whatsapp"
            size="lg"
            external
          >
            <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp us
          </ButtonLink>
        </div>
      </PageHero>

      <Section tone="canvas" className="py-12 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-panel border border-line">
              <SmartImage media={service.heroImage} label={service.name} seed={service.slug} sizes="(min-width: 1024px) 55vw, 100vw" priority />
            </div>
            {service.description ? <p className="mt-7 text-lg leading-relaxed text-body">{service.description}</p> : null}
          </div>
          <div className="rounded-card border border-line bg-card p-6 md:p-8">
            <h2 className="font-display text-2xl text-ink">What we offer</h2>
            <ul className="mt-5 space-y-3.5 text-[0.9375rem] text-body">
              {(service.features || []).map((f) => (
                <li key={f} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success/10">
                    <Check className="size-3 text-success" aria-hidden="true" />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-line pt-5">
              <ButtonLink href={`tel:${site.phoneE164}`} variant="outline" size="md" external>
                <Phone className="size-4" aria-hidden="true" /> {site.phone}
              </ButtonLink>
              <ButtonLink href="/estimate" variant="ghost" size="md">
                Homeowner? Get an estimate <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="sand" className="py-12 md:py-16">
        <Container>
          <SectionHeading eyebrow="Our process" title="How your order moves through the factory" align="center" />
          <ProcessSteps />
        </Container>
      </Section>

      <Section tone="canvas" id="service-enquiry" className="scroll-mt-24 py-12 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <p className="eyebrow mb-3">Request a quote</p>
            <h2 className="font-display text-3xl text-ink md:text-[2.4rem] md:leading-[1.1]">Tell us about your {service.name?.toLowerCase()} requirement</h2>
            <p className="mt-4 text-body">
              Share your drawings, quantities or just a description of what you need. Our team will call you within {leadSettings.responseSlaMinutes || 5} minutes during business hours and send an itemised quote.
            </p>
          </div>
          <LeadForm
            source="contact"
            interestLabel={`Service enquiry: ${service.name}`}
            snapshot={{ kind: 'service', service: service.name, slug: service.slug }}
            title={`Get a quote for ${service.name}`}
            variant="compact"
            submitLabel="Request a quote"
            slaMinutes={leadSettings.responseSlaMinutes || 5}
            phone={site.phone}
            phoneE164={site.phoneE164}
            whatsappNumber={site.whatsappNumber}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          />
        </Container>
      </Section>

      {others.length ? (
        <Section tone="sand" className="py-12 md:py-16">
          <Container>
            <SectionHeading eyebrow="More services" title="Explore what else we do" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((s) => (
                <Link key={s.id} href={`/services/${s.slug}`} className="group flex items-center justify-between gap-4 rounded-card border border-line bg-card px-5 py-4 transition-colors hover:border-brass/60">
                  <div>
                    <p className="font-display text-lg text-ink group-hover:text-evergreen">{s.name}</p>
                    <p className="line-clamp-1 text-xs text-muted">{s.tagline}</p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-brass transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      <CtaBand eyebrow="Planning a project?" title="Get a free consultation and itemised quote." />
    </>
  )
}

export const dynamic = 'force-dynamic'
