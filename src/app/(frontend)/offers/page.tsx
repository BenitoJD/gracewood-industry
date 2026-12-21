import { ArrowRight, Check } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { BuyDirectBadges } from '@/components/offers/BuyDirectBadges'
import { OfferAnchorCard } from '@/components/offers/OfferAnchorCard'
import { OffersBanner } from '@/components/offers/OffersBanner'
import { PackageShowcase } from '@/components/offers/PackageShowcase'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Container, LineHeading, Section } from '@/components/ui/Section'
import { getFAQs, getGalleryAlbums, getPackages, getSiteSettings, one } from '@/lib/data'
import { formatINR } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, faqSchema, itemListSchema } from '@/lib/seo'
import type { PackageDoc } from '@/lib/types'

export async function generateMetadata(): Promise<Metadata> {
  const packages = await getPackages()
  return buildMetadata({
    title: 'CNC Job-Work Packages for Trade Partners',
    description:
      'Compare Gracewood CNC job-work packages for cutting, pressing, banding and boring. Indicative per-sheet rates, clear scope and a live job-work estimator.',
    path: '/offers',
    image: packages[0]?.heroImage,
  })
}

function packageCounts(pkg: PackageDoc) {
  let included = 0
  let optional = 0
  for (const room of pkg.rooms || []) {
    for (const item of room.items || []) {
      if (item.inclusionType === 'optional') optional += 1
      else included += 1
    }
  }
  return { included, optional }
}

export default async function OffersPage() {
  const [packages, faqs, site, albums] = await Promise.all([
    getPackages(),
    getFAQs('cost'),
    getSiteSettings(),
    getGalleryAlbums(),
  ])
  const crumbs = [{ name: 'Job-work packages', path: '/offers' }]
  const graph: Record<string, unknown>[] = [
    breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
    itemListSchema(
      packages.map((p) => ({
        name: `${p.title}: job-work package (${p.bhk})`,
        url: `/offers/${p.slug}`,
        description: `${p.tagline}. From ${formatINR(p.offerPrice)} per 8×4 sheet; indicative, GST extra.`,
      })),
      'CNC job-work packages',
    ),
  ]
  if (faqs.length) graph.push(faqSchema(faqs))

  // Deterministic wide banner: site hero image, falling back to the factory album, then any album.
  const factoryAlbum =
    albums.find((a) => a.albumType === 'factory') ??
    albums.find((a) => a.albumType === 'interior') ??
    albums[0]
  const banner =
    site.heroImage ||
    one(factoryAlbum?.cover) ||
    one(factoryAlbum?.images?.[0]?.image) ||
    one(packages[0]?.heroImage) ||
    null

  return (
    <>
      <JsonLd id="offers-schema" data={graph} />
      <OffersBanner media={banner} />

      <section
        id="offers"
        className="bg-white pb-[50px] pt-[35px] min-[576px]:pb-[70px] min-[576px]:pt-[45px] min-[992px]:pb-[85px] min-[992px]:pt-[60px] min-[1441px]:pb-[100px] min-[1441px]:pt-[75px]"
      >
        <div className="container-page">
          <LineHeading as="h1" wide>
            Job-Work Packages for Trade Partners
          </LineHeading>

          {/* Mobile-only intro copy (desktop defers this to the trade rates block) */}
          <p className="mx-auto max-w-[640px] text-justify text-[15px] leading-[22px] text-[#4a4038] min-[992px]:hidden">
            Each Gracewood job-work package is a starting scope for your cut list: CNC cutting and nesting on its own, or a complete panel kit with pressing, banding, boring and labelling. Bring your own boards or ask us to quote material separately, adjust the operations in the estimator, and confirm the final rate after cut-list review.
          </p>

          {packages.length ? (
            <>
              {/* Desktop-only top anchor cards */}
              <div className="mt-[50px] hidden min-[992px]:block">
                <div className="-m-2 flex flex-wrap">
                  {packages.map((pkg, i) => (
                    <div key={pkg.id} className="w-1/3 p-2">
                      <Reveal delay={i * 0.08} className="h-full">
                        <OfferAnchorCard pkg={pkg} href={`#${pkg.slug}`} />
                      </Reveal>
                    </div>
                  ))}
                </div>
              </div>

              {/* Full-width package showpieces */}
              <div className="mt-[35px] min-[992px]:mt-8">
                {packages.map((pkg, i) => (
                  <Reveal
                    key={pkg.id}
                    delay={i * 0.04}
                    direction="fade"
                    className={i < packages.length - 1 ? 'mb-[28px] min-[992px]:mb-[32px]' : undefined}
                  >
                    <PackageShowcase pkg={pkg} index={i} mode="listing" priority={i === 0} />
                  </Reveal>
                ))}
              </div>

              <BuyDirectBadges />
            </>
          ) : (
            <p className="mt-8 text-center text-body">
              Job-work packages aren’t available online right now. Call {site.phone} for current rates.
            </p>
          )}
        </div>
      </section>

      {/* Compare table - Gracewood extra, kept below the D'LIFE-parity core */}
      <Section id="compare" tone="sand">
        <Container>
          <div className="mb-8 text-center md:mb-11">
            <h2 className="text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4a4038]">
              Compare the job-work packages at a glance
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-[24px] text-[#4a4038] min-[992px]:text-[16px]">
              What changes between the three workflows, and what stays the same.
            </p>
          </div>
          <div className="overflow-x-auto border border-line bg-white">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-[#f4f2ee]">
                  <th scope="col" className="w-44 px-5 py-4 text-xs font-medium uppercase tracking-[0.08em] text-[#4a4038]">
                    Feature
                  </th>
                  {packages.map((p) => (
                    <th key={p.id} scope="col" className="px-5 py-4">
                      <span className="block text-[18px] font-bold uppercase tracking-[0.02em] text-[#1f3d30]">{p.title}</span>
                      <span className="mt-0.5 block text-xs font-normal text-[#4a4038]">
                        {p.bhk} · {p.tagline}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-line">
                  <th scope="row" className="px-5 py-4 font-medium text-black">
                    Indicative from rate
                  </th>
                  {packages.map((p) => (
                    <td key={p.id} className="px-5 py-4">
                      <span className="text-[18px] font-semibold text-[#1f3d30]">From {formatINR(p.offerPrice)}</span>{' '}
                      <span className="text-xs text-[#4a4038]">/ 8×4 sheet*</span>
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-line">
                  <th scope="row" className="px-5 py-4 font-medium text-black">
                    Scope groups
                  </th>
                  {packages.map((p) => (
                    <td key={p.id} className="px-5 py-4 text-[#4a4038]">
                      {p.rooms?.length || 0} scope groups
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-line">
                  <th scope="row" className="px-5 py-4 font-medium text-black">
                    Operations included
                  </th>
                  {packages.map((p) => {
                    const counts = packageCounts(p)
                    return (
                      <td key={p.id} className="px-5 py-4 text-[#4a4038]">
                        {counts.included} included
                        {counts.optional ? ` + ${counts.optional} optional add-ons` : ''}
                      </td>
                    )
                  })}
                </tr>
                <tr className="border-b border-line">
                  <th scope="row" className="px-5 py-4 font-medium text-black">
                    Best for
                  </th>
                  {packages.map((p) => (
                    <td key={p.id} className="px-5 py-4 text-[#4a4038]">
                      {p.people || '-'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 font-medium text-black">
                    Highlights
                  </th>
                  {packages.map((p) => (
                    <td key={p.id} className="px-5 py-4">
                      <ul className="space-y-1.5">
                        {(p.highlights || []).map((h) => (
                          <li key={h} className="flex items-start gap-1.5 text-[#4a4038]">
                            <Check className="mt-0.5 size-3.5 shrink-0 text-[#1f3d30]" aria-hidden="true" /> {h}
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-[#4a4038] md:hidden">On mobile, swipe the table sideways to compare all three job-work packages.</p>
          <p className="mt-3 text-xs leading-[20px] text-[#4a4038]">
            *Indicative starting rates per 8×4 sheet for customer-supplied boards; GST extra. Final quote confirmed after cut-list review. Material supply available on request and quoted separately.
          </p>
        </Container>
      </Section>

      {/* How customisation works */}
      <Section tone="canvas">
        <Container className="grid gap-10 min-[992px]:grid-cols-[0.9fr_1.1fr] min-[992px]:items-start">
          <div>
            <h2 className="text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4a4038]">
              Fine-tune the workflow to your cut list
            </h2>
            <p className="mt-4 text-[15px] leading-[24px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
              Every cut list is different. Treat each package as a starting scope: adjust the operations in the estimator, or send your drawing and we’ll confirm the scope and rate in a written quote. We machine your parts; we do not design, assemble or install.
            </p>
            <ButtonLink href="/estimate" variant="primary" size="lg" className="mt-6">
              Open the job-work estimator <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="grid gap-4 min-[576px]:grid-cols-3">
            {[
              { t: 'Remove', d: 'Don’t need an operation? Remove it for a per-sheet credit; the final scope is confirmed after cut-list review.' },
              { t: 'Add', d: 'Add optional cold press lamination, edge banding or side boring, or ask us to quote material supply separately.' },
              { t: 'Upgrade', d: 'Change tape thickness, boring pattern or material supply: priced on enquiry and confirmed in writing.' },
            ].map((c, i) => (
              <div key={c.t} className="border border-line bg-white p-5">
                <span className="text-[13px] font-medium text-[#1f3d30]">0{i + 1}</span>
                <h3 className="mt-2 text-[20px] font-medium text-black">{c.t}</h3>
                <p className="mt-1.5 text-[15px] leading-[24px] text-[#4a4038]">{c.d}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {faqs.length ? (
        <Section tone="sand">
          <Container className="grid gap-10 min-[992px]:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4a4038]">
                What you should know before choosing a workflow
              </h2>
              <p className="mt-4 text-[15px] leading-[24px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                Still unsure? Call {site.phone} or send your cut list: we’ll review the drawings and walk you through the rates with no pressure.
              </p>
              <Link href="/faq" className="mt-5 inline-flex text-sm font-semibold text-[#1f3d30] link-underline">
                Read all FAQs
              </Link>
            </div>
            <Accordion items={faqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))} name="offers-faq" defaultFirst />
          </Container>
        </Section>
      ) : null}

      <CtaBand
        eyebrow="Still comparing?"
        title="Have a cut list ready? Let’s price your job work."
        points={['Cut-list review before you commit', 'Indicative per-sheet rates, GST extra', 'Customer-supplied or Gracewood-supplied material']}
      />
    </>
  )
}

export const dynamic = 'force-dynamic'
