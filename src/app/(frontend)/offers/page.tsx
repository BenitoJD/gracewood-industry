import { ArrowRight, Check, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PackageCard } from '@/components/cards/Cards'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { getFAQs, getPackages, getSiteSettings } from '@/lib/data'
import { formatINR } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, faqSchema, itemListSchema } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const packages = await getPackages()
  return buildMetadata({
    title: 'Package Offers — Factory-Direct Home Interiors',
    description:
      'Compare Gracewood Industry home interior packages for 2BHK and 3BHK homes. Transparent inclusions, room-by-room breakdown and a live estimator to customise your package.',
    path: '/offers',
    image: packages[0]?.heroImage,
  })
}

export default async function OffersPage() {
  const [packages, faqs, site] = await Promise.all([getPackages(), getFAQs('cost'), getSiteSettings()])
  const crumbs = [{ name: 'Package offers', path: '/offers' }]
  const graph: Record<string, unknown>[] = [
    breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
    itemListSchema(
      packages.map((p) => ({ name: `${p.title} — ${p.bhk} interior package`, url: `/offers/${p.slug}`, description: `${p.tagline}. From ${formatINR(p.offerPrice)}.` })),
      'Home interior package offers',
    ),
  ]
  if (faqs.length) graph.push(faqSchema(faqs))

  return (
    <>
      <JsonLd id="offers-schema" data={graph} />
      <PageHero
        eyebrow="Package offers"
        title={
          <>
            Clear packages. <em className="font-light italic text-brass-light">Honest prices.</em>
          </>
        }
        description="Each package starts with the rooms and items most families need — then you make it yours. Remove what you don’t need for a credit, add products from our catalogue, and see your price change live in the estimator."
        crumbs={crumbs}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/estimate" variant="brass" size="lg">
            <Sparkles className="size-4" aria-hidden="true" /> Build my package & get a live estimate
          </ButtonLink>
          <ButtonLink href="#compare" variant="outline" size="lg" className="border-canvas/30 text-canvas hover:bg-canvas hover:text-evergreen">
            Compare packages
          </ButtonLink>
        </div>
      </PageHero>

      <Section tone="canvas">
        <Container>
          <div className="mb-9 text-center">
            <h2 className="relative font-display text-[24px] font-normal leading-snug text-black md:text-[34px]">
              <span className="absolute inset-x-0 top-1/2 h-px bg-[#e2e2e2]" aria-hidden="true" />
              <span className="relative z-10 inline-block bg-white px-5">Premium Package Offers for Interior Design</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-[#4c4c4c]">
              Starting prices for the standard configuration. Every package can be tailored to your layout after a free site measurement.
            </p>
          </div>
          {packages.length ? (
            <>
              <div className="snap-rail">
                {packages.map((pkg, i) => (
                  <Reveal key={pkg.id} delay={i * 0.06} className="h-full">
                    <PackageCard pkg={pkg} featured={Boolean(pkg.badge)} />
                  </Reveal>
                ))}
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-muted lg:hidden" aria-hidden="true">
                <span className="inline-block h-px w-6 bg-brass" /> Swipe to compare packages
              </p>
            </>
          ) : (
            <p className="rounded-card border border-dashed border-line bg-card p-8 text-center text-body">
              Packages are being updated. Call {site.phone} for the latest offers.
            </p>
          )}
          <p className="mt-6 text-xs leading-relaxed text-muted">
            Prices are indicative starting prices and exclude GST, electrical points and site-specific civil work. Offers are subject to site measurement and final scope confirmation. Hettich hardware carries the manufacturer’s warranty.
          </p>
        </Container>
      </Section>

      {/* Compare table */}
      <Section id="compare" tone="sand">
        <Container>
          <SectionHeading
            eyebrow="Side by side"
            title="Compare the packages at a glance"
            description="What changes between Craft, Signature and Signature Luxe — and what stays the same."
          />
          <div className="overflow-x-auto rounded-card border border-line bg-card">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas">
                  <th scope="col" className="w-44 px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Feature</th>
                  {packages.map((p) => (
                    <th key={p.id} scope="col" className="px-5 py-4">
                      <span className="block font-display text-xl text-ink">{p.title}</span>
                      <span className="mt-0.5 block text-xs font-medium text-muted">{p.bhk} · {p.tagline}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-line">
                  <th scope="row" className="px-5 py-4 font-medium text-ink">Offer price</th>
                  {packages.map((p) => (
                    <td key={p.id} className="px-5 py-4">
                      <span className="font-display text-xl text-evergreen">{formatINR(p.offerPrice)}</span>{' '}
                      <span className="text-xs text-muted line-through">{formatINR(p.originalPrice)}</span>
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-line">
                  <th scope="row" className="px-5 py-4 font-medium text-ink">Rooms covered</th>
                  {packages.map((p) => (
                    <td key={p.id} className="px-5 py-4 text-body">{p.rooms?.length || 0} rooms</td>
                  ))}
                </tr>
                <tr className="border-b border-line">
                  <th scope="row" className="px-5 py-4 font-medium text-ink">Included items</th>
                  {packages.map((p) => (
                    <td key={p.id} className="px-5 py-4 text-body">
                      {(p.rooms || []).reduce((sum, r) => sum + (r.items?.length || 0), 0)} items
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-line">
                  <th scope="row" className="px-5 py-4 font-medium text-ink">Best for</th>
                  {packages.map((p) => (
                    <td key={p.id} className="px-5 py-4 text-body">{p.people || '—'}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 font-medium text-ink">Highlights</th>
                  {packages.map((p) => (
                    <td key={p.id} className="px-5 py-4">
                      <ul className="space-y-1.5">
                        {(p.highlights || []).map((h) => (
                          <li key={h} className="flex items-start gap-1.5 text-body">
                            <Check className="mt-0.5 size-3.5 shrink-0 text-brass-dark" aria-hidden="true" /> {h}
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-muted">On mobile, swipe the table sideways to compare all three packages.</p>
        </Container>
      </Section>

      {/* How customisation works */}
      <Section tone="canvas">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow mb-3">Made to fit you</p>
            <h2 className="font-display text-3xl text-ink md:text-[2.5rem] md:leading-[1.1]">A package is a starting point — not a cage</h2>
            <p className="mt-4 text-body">
              Every home is different. That’s why each package is fully customisable — adjust it in the estimator, or sit with our designer to plan it room by room.
            </p>
            <ButtonLink href="/estimate" variant="primary" size="lg" className="mt-6">
              Customise in the estimator <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { t: 'Remove', d: 'Don’t need an item? Remove it and get a credit towards your total.' },
              { t: 'Add', d: 'Pick from optional add-ons or anything in our product catalogue.' },
              { t: 'Upgrade', d: 'Change materials, finishes, hardware or bed sizes — priced after measurement.' },
            ].map((c, i) => (
              <div key={c.t} className="rounded-card border border-line bg-card p-5">
                <span className="font-display text-sm text-brass">0{i + 1}</span>
                <h3 className="mt-2 font-display text-xl text-ink">{c.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-body">{c.d}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {faqs.length ? (
        <Section tone="sand">
          <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="eyebrow mb-3">Pricing questions</p>
              <h2 className="font-display text-3xl text-ink md:text-[2.4rem] md:leading-[1.1]">What you should know before choosing a package</h2>
              <p className="mt-4 text-body">Still unsure? Call {site.phone} — we’ll walk you through the numbers with no pressure.</p>
              <Link href="/faq" className="mt-5 inline-flex text-sm font-semibold text-evergreen link-underline">
                Read all FAQs
              </Link>
            </div>
            <Accordion items={faqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))} name="offers-faq" defaultFirst />
          </Container>
        </Section>
      ) : null}

      <CtaBand eyebrow="Still comparing?" title="Let a designer price your exact layout — free." />
    </>
  )
}

export const dynamic = 'force-dynamic'
