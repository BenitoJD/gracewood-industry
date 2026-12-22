import { ArrowRight, Check, Download } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { OffersBanner } from '@/components/offers/OffersBanner'
import { RateGrid } from '@/components/rates/RateGrid'
import { RateTable } from '@/components/rates/RateTable'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { ButtonLink } from '@/components/ui/Button'
import { Container, LineHeading, Section } from '@/components/ui/Section'
import { getFAQs, getGalleryAlbums, getSiteSettings, one } from '@/lib/data'
import { RATE_CATEGORIES, RATE_FOOTNOTE, formatRate } from '@/lib/rates'
import { breadcrumbSchema, faqSchema, itemListSchema } from '@/lib/seo'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return buildLocalizedMetadata({
    title: 'Price List: CNC Cutting, Lamination, Edge Banding, Drilling & Assembly',
    description:
      'Gracewood Industry price list: laminate finishes from ₹170, cutting charge from ₹350, edgeband lipping from ₹8/R.ft, holes ₹25, factory assembling ₹150/Sq.ft and on-site installation ₹450/Sq.ft. Indicative, GST extra.',
    path: '/offers',
  })
}

export default async function OffersPage() {
  const [faqs, site, albums] = await Promise.all([getFAQs('cost'), getSiteSettings(), getGalleryAlbums()])
  const crumbs = [{ name: 'Price list', path: '/offers' }]
  const graph: Record<string, unknown>[] = [
    breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
    itemListSchema(
      RATE_CATEGORIES.flatMap((category) =>
        category.items.map((item) => ({
          name: `${item.label}: ${formatRate(item)} · ${category.name}`,
          url: `/offers#${item.id}`,
          description: item.note,
        })),
      ),
      'Gracewood Industry price list',
    ),
  ]
  if (faqs.length) graph.push(faqSchema(faqs))

  // Deterministic wide banner: site hero image, falling back to the factory album, then any album.
  const factoryAlbum =
    albums.find((a) => a.albumType === 'factory') ??
    albums.find((a) => a.albumType === 'interior') ??
    albums[0]
  const banner = site.heroImage || one(factoryAlbum?.cover) || one(factoryAlbum?.images?.[0]?.image) || null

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
            Price List
          </LineHeading>
          <p className="mx-auto mt-4 max-w-[760px] text-center text-[15px] leading-[24px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
            Every rate is listed separately, so you can check each item against your cut list. All prices are indicative
            and GST extra; the final written quote is confirmed after cut-list / site review.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/estimate" variant="primary" size="lg">
              Build an estimate with these rates <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
            <a
              href="/rates/gracewood-price-list.png"
              download="gracewood-price-list.png"
              className="inline-flex h-[45px] items-center gap-2 rounded-[8px] border border-[#5a3522] px-5 text-[13px] font-medium text-[#5a3522] transition-colors hover:bg-[#5a3522] hover:text-white"
            >
              <Download className="size-4" aria-hidden="true" /> Download price list
            </a>
          </div>

          <div className="mt-[50px] min-[992px]:mt-[60px]">
            <RateGrid />
          </div>
        </div>
      </section>

      {/* Branded rate-card poster */}
      <Section id="rate-card" tone="sand">
        <Container>
          <div className="grid gap-10 min-[992px]:grid-cols-[0.85fr_1.15fr] min-[992px]:items-center">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#5a3522]">Shareable rate card</p>
              <h2 className="mt-2 text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4a4038]">
                Our full price list on one card
              </h2>
              <p className="mt-4 text-[15px] leading-[24px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                Download and share the Gracewood rate card with your team. It lists laminate finishes, cutting and machining,
                edgeband lipping, drilling, factory assembling and on-site installation charges separately.
              </p>
              <ul className="mt-6 space-y-2.5 text-[15px] text-[#4a4038]">
                {[
                  'Every price listed separately by category',
                  'Assembly & installation charges included',
                  'Indicative prices, GST extra, confirmed in writing',
                ].map((p) => (
                  <li key={p} className="flex items-center gap-2">
                    <Check className="size-4 text-[#5a3522]" aria-hidden="true" /> {p}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="/rates/gracewood-price-list.png"
                  download="gracewood-price-list.png"
                  className="inline-flex h-[45px] items-center gap-2 rounded-[8px] bg-[#5a3522] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#6d4428]"
                >
                  <Download className="size-4" aria-hidden="true" /> Download PNG
                </a>
                <a
                  href="/rates/gracewood-price-list.jpg"
                  download="gracewood-price-list.jpg"
                  className="inline-flex h-[45px] items-center gap-2 rounded-[8px] border border-[#5a3522] px-5 text-[13px] font-medium text-[#5a3522] transition-colors hover:bg-[#5a3522] hover:text-white"
                >
                  <Download className="size-4" aria-hidden="true" /> Download JPG
                </a>
              </div>
            </div>
            <div className="mx-auto w-full max-w-[520px] overflow-hidden border border-[#e4d9cb] bg-white shadow-[0_10px_36px_rgba(42,30,22,0.14)]">
              <Image
                src="/rates/gracewood-price-list.jpg"
                alt="Gracewood Industry price list: laminate finishes, cutting & machining, edgeband lipping, drilling & assembly, and assembly & installation rates"
                width={1080}
                height={1620}
                sizes="(min-width: 992px) 520px, 100vw"
                className="h-auto w-full"
              />
            </div>
          </div>
        </Container>
      </Section>

      {/* Quick reference table */}
      <Section tone="white">
        <Container className="max-w-[920px]">
          <div className="mb-7 text-center">
            <h2 className="text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4a4038]">
              Price list at a glance
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-[24px] text-[#4a4038] min-[992px]:text-[16px]">
              A simple reading view of every rate. All prices are indicative and GST extra.
            </p>
          </div>
          <RateTable />
          <p className="mt-4 text-xs leading-[20px] text-[#4a4038]">*{RATE_FOOTNOTE}</p>
        </Container>
      </Section>

      {/* How quoting works */}
      <Section tone="canvas">
        <Container className="grid gap-10 min-[992px]:grid-cols-[0.9fr_1.1fr] min-[992px]:items-start">
          <div>
            <h2 className="text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4a4038]">
              How your quote is built
            </h2>
            <p className="mt-4 text-[15px] leading-[24px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
              Send your cut list or drawing and we will confirm the processes, quantities and material option in writing.
              We now also offer factory assembling and on-site installation at the listed rates. Design and finishing remain
              outside our scope.
            </p>
            <ButtonLink href="/contact" variant="primary" size="lg" className="mt-6">
              Send your cut list <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="grid gap-4 min-[576px]:grid-cols-3">
            {[
              { t: 'List', d: 'Each process is priced separately: laminate finish, cutting, edgeband lipping, drilling, assembly or installation.' },
              { t: 'Confirm', d: 'We review your cut list or site details, confirm quantities and send a written quote with GST extra.' },
              { t: 'Machine', d: 'Once approved, we machine, check and pack your panels, or schedule factory assembly / on-site installation.' },
            ].map((c, i) => (
              <div key={c.t} className="border border-line bg-white p-5">
                <span className="text-[13px] font-medium text-[#5a3522]">0{i + 1}</span>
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
                What you should know before ordering
              </h2>
              <p className="mt-4 text-[15px] leading-[24px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                Still unsure? Call {site.phone} or send your cut list: we’ll review the drawings and walk you through the rates with no pressure.
              </p>
              <Link href="/faq" className="mt-5 inline-flex text-sm font-semibold text-[#5a3522] link-underline">
                Read all FAQs
              </Link>
              <div className="mt-7 rounded-[8px] border border-[#e4d9cb] bg-white/70 p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5a3522]">
                  What to send for a quote
                </p>
                <ul className="mt-3 space-y-2 text-[14px] leading-[21px] text-[#4a4038]">
                  {[
                    'Cut list (Excel / PDF) or DXF / DWG drawing',
                    'Board thickness, laminate and edge-tape choice',
                    'Sheet count, boring notes and batch reference',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-[8px] size-[5px] shrink-0 rounded-full bg-[#5a3522]" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] font-medium text-[#5a3522]">
                  <a href={`tel:${site.phoneE164}`} className="hover:underline">
                    Call {site.phone}
                  </a>
                  <a
                    href={`https://wa.me/${site.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    WhatsApp your list →
                  </a>
                </div>
              </div>
            </div>
            <Accordion items={faqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))} name="offers-faq" defaultFirst />
          </Container>
        </Section>
      ) : null}

      <CtaBand
        eyebrow="Still comparing?"
        title="Have a cut list ready? Let’s price your job work."
        points={['Cut-list review before you commit', 'Every rate listed separately, GST extra', 'Factory assembling & on-site installation available']}
      />
    </>
  )
}

export const dynamic = 'force-dynamic'
