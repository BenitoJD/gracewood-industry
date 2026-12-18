import { MessageCircle, ShieldCheck } from 'lucide-react'
import type { Metadata } from 'next'
import { TestimonialCard } from '@/components/cards/Cards'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
import { getSiteSettings, getTestimonials } from '@/lib/data'
import { waLink } from '@/lib/format'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Client Reviews & Testimonials',
    description: 'Read what families across Nagercoil, Kanyakumari and Tirunelveli say about working with Gracewood Industry.',
    path: '/testimonials',
  })
}

export default async function TestimonialsPage() {
  const [testimonials, site] = await Promise.all([getTestimonials(), getSiteSettings()])
  const avg = testimonials.length ? testimonials.reduce((sum, t) => sum + (t.rating || 0), 0) / testimonials.length : 0
  const verifiedCount = testimonials.filter((t) => t.verified).length

  return (
    <>
      <JsonLd
        id="testimonials-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Testimonials', path: '/testimonials' }]),
          { '@type': 'CollectionPage', name: 'Gracewood Industry Client Reviews' },
        ]}
      />
      <PageHero
        eyebrow="Client stories"
        title={
          <>
            Trusted in homes across <em className="font-light italic text-brass-light">Kanyakumari & Tirunelveli.</em>
          </>
        }
        description="We ask every client for honest feedback after handover — the good and the not-so-good — so we keep getting better."
        crumbs={[{ name: 'Testimonials', path: '/testimonials' }]}
      >
        {testimonials.length ? (
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-4xl text-brass-light">{avg.toFixed(1)}</span>
              <span className="text-sm text-canvas/70">average rating</span>
            </div>
            <div className="text-sm text-canvas/70">
              from <strong className="text-canvas">{testimonials.length}</strong> published review{testimonials.length === 1 ? '' : 's'}
              {verifiedCount ? <> · {verifiedCount} verified after handover</> : null}
            </div>
          </div>
        ) : null}
      </PageHero>

      <Section tone="canvas">
        <Container>
          <div className="mb-8 flex flex-col gap-4 rounded-card border border-line bg-sand/60 p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-body">
                <strong className="font-semibold text-ink">Verified reviews.</strong> Reviews marked “Verified client” are collected from delivered projects — linked to the actual home, city and package.
              </p>
            </div>
            <ButtonLink
              href={waLink(site.whatsappNumber, "Hi Gracewood Industry, I'm an existing client and would like to share my feedback about my project.")}
              variant="whatsapp"
              size="md"
              external
              className="shrink-0"
            >
              <MessageCircle className="size-4" aria-hidden="true" /> Share your experience
            </ButtonLink>
          </div>

          {testimonials.length ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <TestimonialCard key={t.id} t={t} />
              ))}
            </div>
          ) : (
            <div className="rounded-card border border-dashed border-line bg-card p-10 text-center">
              <p className="font-display text-2xl text-ink">Reviews coming soon</p>
              <p className="mt-2 text-body">We’re collecting reviews from our recent clients — check back shortly.</p>
            </div>
          )}
        </Container>
      </Section>

      <CtaBand eyebrow="Ready to be our next happy client?" title="Start with a free consultation and itemised quote." />
    </>
  )
}

export const dynamic = 'force-dynamic'
