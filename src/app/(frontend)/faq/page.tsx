import { Phone } from 'lucide-react'
import type { Metadata } from 'next'
import { CtaBand } from '@/components/sections/CtaBand'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
import { getFAQs, getSiteSettings } from '@/lib/data'
import { FAQ_CATEGORY_LABELS } from '@/lib/labels'
import { breadcrumbSchema, buildMetadata, faqSchema } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Frequently Asked Questions — Cost, Process, Warranty & More',
    description: 'Answers to common questions about Gracewood Industry home interiors: costs, packages, timelines, materials, warranty and service areas.',
    path: '/faq',
  })
}

export default async function FAQPage() {
  const [faqs, site] = await Promise.all([getFAQs(), getSiteSettings()])
  const groups = new Map<string, typeof faqs>()
  faqs.forEach((f) => {
    const key = f.category || 'general'
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(f)
  })

  return (
    <>
      <JsonLd
        id="faq-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'FAQ', path: '/faq' }]),
          ...(faqs.length ? [faqSchema(faqs)] : []),
        ]}
      />
      <PageHero
        eyebrow="Help centre"
        title={
          <>
            Questions, answered <em className="font-light italic text-brass-light">honestly.</em>
          </>
        }
        description="Everything you might want to know before starting your interiors — costs, timelines, materials, warranty and where we work."
        crumbs={[{ name: 'FAQ', path: '/faq' }]}
      />

      <Section tone="canvas">
        <Container className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Topics</p>
            <nav className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-1" aria-label="FAQ topics">
              {Array.from(groups.keys()).map((key) => (
                <a
                  key={key}
                  href={`#faq-${key}`}
                  className="inline-flex h-9 items-center rounded-full border border-line bg-card px-4 text-sm font-medium text-body transition-colors hover:border-evergreen hover:text-evergreen lg:border-transparent lg:bg-transparent lg:px-2"
                >
                  {FAQ_CATEGORY_LABELS[key] || key}
                </a>
              ))}
            </nav>
            <div className="mt-6 hidden rounded-card border border-line bg-card p-5 lg:block">
              <p className="font-display text-lg text-ink">Still stuck?</p>
              <p className="mt-1 text-sm text-body">Call us — we’ll walk you through it.</p>
              <ButtonLink href={`tel:${site.phoneE164}`} variant="outline" size="md" className="mt-3 w-full" external>
                <Phone className="size-4" aria-hidden="true" /> {site.phone}
              </ButtonLink>
            </div>
          </aside>

          <div className="space-y-10">
            {Array.from(groups.entries()).map(([key, list]) => (
              <div key={key} id={`faq-${key}`} className="scroll-mt-28">
                <h2 className="mb-4 font-display text-2xl text-ink md:text-3xl">{FAQ_CATEGORY_LABELS[key] || key}</h2>
                <Accordion items={list.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))} name={`faq-${key}`} defaultFirst={key === Array.from(groups.keys())[0]} />
              </div>
            ))}
            {faqs.length === 0 ? <p className="text-body">FAQs are being updated. Please call {site.phone} for any questions.</p> : null}
          </div>
        </Container>
      </Section>

      <CtaBand eyebrow="Still have a question?" title="Talk to a designer — no pressure, no obligation." />
    </>
  )
}

export const dynamic = 'force-dynamic'
