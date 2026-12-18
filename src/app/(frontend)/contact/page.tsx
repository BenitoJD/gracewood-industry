import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { getFAQs, getLeadSettings, getLocations, getPackageBySlug, getShowrooms, getSiteSettings } from '@/lib/data'
import { formatLakh, waLink } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, faqSchema } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Contact Gracewood Industry — Free Consultation & Site Visit',
    description:
      'Talk to a Gracewood design consultant. Call +91 63740 43346, WhatsApp us, or request a callback — we reply within 5 minutes during business hours.',
    path: '/contact',
  })
}

type Props = { searchParams: Promise<{ package?: string; product?: string; service?: string }> }

export default async function ContactPage({ searchParams }: Props) {
  const sp = await searchParams
  const [site, leadSettings, faqs, showrooms, locations] = await Promise.all([
    getSiteSettings(),
    getLeadSettings(),
    getFAQs('general'),
    getShowrooms(),
    getLocations(),
  ])
  const pkg = sp.package ? await getPackageBySlug(sp.package) : null
  const showroom = showrooms[0]
  const generalFaqs = faqs.slice(0, 6)
  const interest = pkg ? `${pkg.title} (${pkg.bhk}) — ${formatLakh(pkg.offerPrice)}` : sp.product ? `Product: ${sp.product}` : sp.service ? `Service: ${sp.service}` : undefined

  return (
    <>
      <JsonLd
        id="contact-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]),
          ...(generalFaqs.length ? [faqSchema(generalFaqs)] : []),
        ]}
      />
      <PageHero
        eyebrow="Contact us"
        title={
          <>
            Let’s talk about <em className="font-light italic text-brass-light">your home.</em>
          </>
        }
        description="Call, WhatsApp or leave your details — a Gracewood design consultant will get back to you within minutes during business hours."
        crumbs={[{ name: 'Contact', path: '/contact' }]}
      />

      <Section tone="canvas" id="enquiry" className="scroll-mt-24 py-12 md:py-16">
        <Container>
          <div className="mb-9 text-center">
            <h2 className="relative font-display text-[24px] font-normal leading-snug text-black md:text-[34px]">
              <span className="absolute inset-x-0 top-1/2 h-px bg-[#e2e2e2]" aria-hidden="true" />
              <span className="relative z-10 inline-block bg-white px-5">Contact Our Interior Design Team</span>
            </h2>
          </div>
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <LeadForm
            id="contact-form"
            source={pkg ? 'package_enquiry' : 'free_estimate'}
            packageInterest={pkg?.id}
            interestLabel={interest}
            defaultBhk={pkg?.bhk}
            defaultCity={sp.package ? 'Nagercoil' : ''}
            title={pkg ? `Get the ${pkg.title} package — exact quote` : 'Tell us about your project'}
            subtitle="A few quick questions so we can connect you with the right designer. No spam, ever."
            submitLabel={pkg ? 'Get my exact quote' : 'Get my free estimate'}
            slaMinutes={leadSettings.responseSlaMinutes || 5}
            phone={site.phone}
            phoneE164={site.phoneE164}
            whatsappNumber={site.whatsappNumber}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          />

          <div className="min-w-0 space-y-5">
            <div className="min-w-0 rounded-card border border-line bg-card p-6 md:p-7">
              <h2 className="font-display text-2xl text-ink">Reach us directly</h2>
              <ul className="mt-5 space-y-4 text-[0.9375rem] text-body">
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 size-5 shrink-0 text-brass-dark" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Call</p>
                    <a href={`tel:${site.phoneE164}`} className="font-medium text-ink hover:text-evergreen">{site.phone}</a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 size-5 shrink-0 text-whatsapp" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">WhatsApp</p>
                    <a href={waLink(site.whatsappNumber, site.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="font-medium text-ink hover:text-evergreen">
                      Chat with a designer →
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 size-5 shrink-0 text-brass-dark" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Email</p>
                    <a href={`mailto:${site.email}`} className="break-all font-medium text-ink hover:text-evergreen">{site.email}</a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-brass-dark" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Factory & experience centre</p>
                    <p className="text-ink">{site.addressLines.join(', ')}</p>
                    <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex text-sm font-semibold text-evergreen link-underline">
                      Get directions →
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 size-5 shrink-0 text-brass-dark" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Hours</p>
                    <p className="text-ink">{site.hours}</p>
                  </div>
                </li>
              </ul>
            </div>

            {showroom ? (
              <div className="min-w-0 rounded-card border border-[#e2e2e2] bg-[#f8f0e7] p-6">
                <p className="eyebrow mb-2">Visit us</p>
                <h3 className="font-display text-xl text-ink">{showroom.name}</h3>
                <p className="mt-2 text-sm text-body">{showroom.address}</p>
                <p className="mt-3 whitespace-pre-line text-sm text-body">{showroom.hours}</p>
              </div>
            ) : null}
          </div>
          </div>
        </Container>
      </Section>

      <Section tone="sand" className="py-12 md:py-16">
        <Container>
          <SectionHeading eyebrow="Where we work" title="We serve these locations" action={<Link href="/locations" className="text-sm font-semibold text-evergreen link-underline">All locations →</Link>} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {locations.map((l) => (
              <a key={l.id} href={`/locations/${l.slug}`} className="group rounded-card border border-line bg-card p-5 transition-colors hover:border-evergreen/50">
                <p className="font-display text-lg text-ink group-hover:text-evergreen">{l.city}</p>
                <p className="mt-0.5 text-xs text-muted">{l.isServiceArea === false ? 'Showroom & factory' : `Service area · ${l.state}`}</p>
              </a>
            ))}
          </div>
        </Container>
      </Section>

      {generalFaqs.length ? (
        <Section tone="canvas" className="py-12 md:py-16">
          <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="eyebrow mb-3">Before you ask</p>
              <h2 className="font-display text-3xl text-ink md:text-[2.4rem] md:leading-[1.1]">Quick answers</h2>
              <p className="mt-4 text-body">Can’t find what you need? Call {site.phone} — a real person answers during business hours.</p>
            </div>
            <Accordion items={generalFaqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))} name="contact-faq" />
          </Container>
        </Section>
      ) : null}
    </>
  )
}

export const dynamic = 'force-dynamic'
