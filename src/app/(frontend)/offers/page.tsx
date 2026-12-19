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
import { formatINR, savingPercent } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, faqSchema, itemListSchema } from '@/lib/seo'
import type { PackageDoc } from '@/lib/types'

export async function generateMetadata(): Promise<Metadata> {
  const packages = await getPackages()
  return buildMetadata({
    title: 'Package Offers: Factory-Direct Home Interiors',
    description:
      'Compare Gracewood Industry home interior packages for 2BHK and 3BHK homes. Transparent inclusions, room-by-room breakdown and a live estimator to customise your package.',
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
  const crumbs = [{ name: 'Package offers', path: '/offers' }]
  const graph: Record<string, unknown>[] = [
    breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
    itemListSchema(
      packages.map((p) => ({ name: `${p.title}: ${p.bhk} interior package`, url: `/offers/${p.slug}`, description: `${p.tagline}. From ${formatINR(p.offerPrice)}.` })),
      'Home interior package offers',
    ),
  ]
  if (faqs.length) graph.push(faqSchema(faqs))

  // Deterministic wide banner: site hero image, falling back to the first interior gallery album.
  const interiorAlbum = albums.find((a) => a.albumType === 'interior') ?? albums[0]
  const banner =
    site.heroImage ||
    one(interiorAlbum?.cover) ||
    one(interiorAlbum?.images?.[0]?.image) ||
    one(packages[0]?.heroImage) ||
    null

  const savings = packages
    .map((p) => savingPercent(p.originalPrice, p.offerPrice))
    .filter((n): n is number => typeof n === 'number')
  const maxSaving = savings.length ? Math.max(...savings) : 31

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
            Premium Package Offers for Interior Design
          </LineHeading>

          {/* Mobile-only intro copy (desktop defers this to the Buy Direct block) */}
          <p className="mx-auto max-w-[640px] text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:hidden">
            Each Gracewood package starts with the rooms and items most families need, then you make it yours. Remove what you don’t need for a credit, add products from our catalogue, and see your price change live in the estimator.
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

              <BuyDirectBadges maxSaving={maxSaving} />
            </>
          ) : (
            <p className="mt-8 text-center text-body">
              Packages are being updated. Call {site.phone} for the latest offers.
            </p>
          )}
        </div>
      </section>

      {/* Compare table — Gracewood extra, kept below the D'LIFE-parity core */}
      <Section id="compare" tone="sand">
        <Container>
          <div className="mb-8 text-center md:mb-11">
            <h2 className="text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4c4c4c]">
              Compare the packages at a glance
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-[24px] text-[#4c4c4c] min-[992px]:text-[16px]">
              What changes between Craft, Signature and Signature Luxe, and what stays the same.
            </p>
          </div>
          <div className="overflow-x-auto border border-line bg-white">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-[#f4f2ee]">
                  <th scope="col" className="w-44 px-5 py-4 text-xs font-medium uppercase tracking-[0.08em] text-[#4c4c4c]">
                    Feature
                  </th>
                  {packages.map((p) => (
                    <th key={p.id} scope="col" className="px-5 py-4">
                      <span className="block text-[18px] font-bold uppercase tracking-[0.02em] text-[#814882]">{p.title}</span>
                      <span className="mt-0.5 block text-xs font-normal text-[#4c4c4c]">
                        {p.bhk} · {p.tagline}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-line">
                  <th scope="row" className="px-5 py-4 font-medium text-black">
                    Offer price
                  </th>
                  {packages.map((p) => (
                    <td key={p.id} className="px-5 py-4">
                      <span className="text-[18px] font-semibold text-[#814882]">{formatINR(p.offerPrice)}</span>{' '}
                      <span className="text-xs text-[#4c4c4c] line-through decoration-[#d80f0f] decoration-[1.5px]">
                        {formatINR(p.originalPrice)}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-line">
                  <th scope="row" className="px-5 py-4 font-medium text-black">
                    Rooms covered
                  </th>
                  {packages.map((p) => (
                    <td key={p.id} className="px-5 py-4 text-[#4c4c4c]">
                      {p.rooms?.length || 0} rooms
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-line">
                  <th scope="row" className="px-5 py-4 font-medium text-black">
                    Included items
                  </th>
                  {packages.map((p) => {
                    const counts = packageCounts(p)
                    return (
                      <td key={p.id} className="px-5 py-4 text-[#4c4c4c]">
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
                    <td key={p.id} className="px-5 py-4 text-[#4c4c4c]">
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
                          <li key={h} className="flex items-start gap-1.5 text-[#4c4c4c]">
                            <Check className="mt-0.5 size-3.5 shrink-0 text-[#814882]" aria-hidden="true" /> {h}
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-[#4c4c4c] md:hidden">On mobile, swipe the table sideways to compare all three packages.</p>
        </Container>
      </Section>

      {/* How customisation works */}
      <Section tone="canvas">
        <Container className="grid gap-10 min-[992px]:grid-cols-[0.9fr_1.1fr] min-[992px]:items-start">
          <div>
            <h2 className="text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4c4c4c]">
              A package is a starting point, not a cage
            </h2>
            <p className="mt-4 text-[15px] leading-[24px] text-[#4c4c4c] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
              Every home is different. That’s why each package is fully customisable: adjust it in the estimator, or sit with our designer to plan it room by room.
            </p>
            <ButtonLink href="/estimate" variant="primary" size="lg" className="mt-6">
              Customise in the estimator <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="grid gap-4 min-[576px]:grid-cols-3">
            {[
              { t: 'Remove', d: 'Don’t need an item? Remove it and get a credit towards your total.' },
              { t: 'Add', d: 'Pick from optional add-ons or anything in our product catalogue.' },
              { t: 'Upgrade', d: 'Change materials, finishes, hardware or bed sizes: priced after measurement.' },
            ].map((c, i) => (
              <div key={c.t} className="border border-line bg-white p-5">
                <span className="text-[13px] font-medium text-[#814882]">0{i + 1}</span>
                <h3 className="mt-2 text-[20px] font-medium text-black">{c.t}</h3>
                <p className="mt-1.5 text-[15px] leading-[24px] text-[#4c4c4c]">{c.d}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {faqs.length ? (
        <Section tone="sand">
          <Container className="grid gap-10 min-[992px]:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4c4c4c]">
                What you should know before choosing a package
              </h2>
              <p className="mt-4 text-[15px] leading-[24px] text-[#4c4c4c] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                Still unsure? Call {site.phone}: we’ll walk you through the numbers with no pressure.
              </p>
              <Link href="/faq" className="mt-5 inline-flex text-sm font-semibold text-[#814882] link-underline">
                Read all FAQs
              </Link>
            </div>
            <Accordion items={faqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))} name="offers-faq" defaultFirst />
          </Container>
        </Section>
      ) : null}

      <CtaBand eyebrow="Still comparing?" title="Let a designer price your exact layout for free." />
    </>
  )
}

export const dynamic = 'force-dynamic'
