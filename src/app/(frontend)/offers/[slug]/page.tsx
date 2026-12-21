import { ArrowRight, Star } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LeadForm } from '@/components/forms/LeadForm'
import { OfferAnchorCard } from '@/components/offers/OfferAnchorCard'
import { PackageShowcase } from '@/components/offers/PackageShowcase'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { Reveal } from '@/components/ui/Reveal'
import { Container, Section } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getFAQs, getLeadSettings, getPackageBySlug, getPackages, getSiteSettings, one } from '@/lib/data'
import { cn, formatINR } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, faqSchema, offerSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'

export async function generateStaticParams() {
  const packages = await getPackages()
  return packages.map((p) => ({ slug: p.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const pkg = await getPackageBySlug(slug)
  if (!pkg) return {}
  return buildMetadata({
    title: pkg.seo?.title || `${pkg.title} from ${formatINR(pkg.offerPrice)}/sheet`,
    description:
      pkg.seo?.description ||
      `${pkg.title}: ${pkg.tagline}. Scope groups, indicative per-sheet job-work rates and a written quote after cut-list review. ${pkg.description || ''}`.slice(0, 160),
    path: `/offers/${pkg.slug}`,
    image: pkg.seo?.image || pkg.heroImage,
    noIndex: pkg.seo?.noIndex,
  })
}

export default async function PackageDetailPage({ params }: Props) {
  const { slug } = await params
  const [pkg, allPackages, faqs, site, leadSettings] = await Promise.all([
    getPackageBySlug(slug),
    getPackages(),
    getFAQs('cost'),
    getSiteSettings(),
    getLeadSettings(),
  ])
  if (!pkg) notFound()

  const others = allPackages.filter((p) => p.id !== pkg.id).slice(0, 2)
  const crumbs = [
    { name: 'Job-work packages', path: '/offers' },
    { name: pkg.title, path: `/offers/${pkg.slug}` },
  ]
  const pageFaqs = faqs.slice(0, 6)
  const graph: Record<string, unknown>[] = [
    offerSchema(pkg),
    breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
    ...(pageFaqs.length ? [faqSchema(pageFaqs)] : []),
  ]

  const heroMedia = one<Media>(pkg.heroImage)
  const galleryExtra = (pkg.gallery || [])
    .map((g) => one<Media>(g))
    .filter((g): g is Media => Boolean(g && g.id !== heroMedia?.id))

  return (
    <>
      <JsonLd id="package-schema" data={graph} />
      <style
        dangerouslySetInnerHTML={{
          __html:
            '@media (max-width: 1023px){body:has(#package-detail) header:not(.fixed){background-color:#f7f2e9}}',
        }}
      />
      <div id="package-detail" className="bg-[#f7f2e9] min-[992px]:mt-10">
        {/* D'LIFE single-offers showpiece: same package construction as /offers, standalone under the white header */}
        <section className="pb-[50px] pt-[35px] min-[992px]:pb-[85px] min-[992px]:pt-[60px]">
          <div className="container-page">
            <PackageShowcase pkg={pkg} index={0} mode="detail" priority className="mt-[35px] min-[992px]:mt-10" />
          </div>
        </section>

        {/* Fine-tune the scope - quiet band */}
        <section className="bg-white py-8 min-[992px]:py-10">
          <div className="container-page">
            <div className="mx-auto grid max-w-[1080px] gap-5 min-[992px]:grid-cols-[0.7fr_1.3fr] min-[992px]:gap-12">
              <div>
                <h2 className="text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4a4038]">
                  Fine-tune the scope
                </h2>
                <Link
                  href={`/estimate?pkg=${pkg.slug}`}
                  className="mt-4 inline-flex items-center gap-1 text-[15px] font-medium text-[#1f3d30] link-underline"
                >
                  Customise in the estimator <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="space-y-4 text-[15px] leading-[24px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                {pkg.description ? <p>{pkg.description}</p> : null}
                {pkg.customisationNote ? <p>{pkg.customisationNote}</p> : null}
              </div>
            </div>
          </div>
        </section>

        {/* Notices / footnotes + optional compact gallery */}
        {pkg.footnotes?.length || galleryExtra.length ? (
          <section className="py-8 min-[992px]:py-10">
            <div className="container-page">
              <div
                className={cn(
                  'mx-auto grid max-w-[1080px] gap-8',
                  pkg.footnotes?.length && galleryExtra.length
                    ? 'min-[992px]:grid-cols-[minmax(0,1fr)_380px] min-[992px]:items-start'
                    : 'max-w-[760px]',
                )}
              >
                {pkg.footnotes?.length ? (
                  <div>
                    <h2 className="text-[16px] font-medium leading-normal text-black">Terms &amp; notes</h2>
                    <ul className="mt-3 space-y-2 text-[14px] leading-[22px] text-[#4a4038] min-[992px]:text-[15px]">
                      {pkg.footnotes.map((f, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="shrink-0 font-semibold text-[#1f3d30]">{f.mark}</span>
                          <span>{f.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {galleryExtra.length ? (
                  <div className={cn('grid gap-4', galleryExtra.length > 1 && 'min-[576px]:grid-cols-2')}>
                    {galleryExtra.map((g, i) => (
                      <div key={g.id ?? i} className="relative aspect-[16/10] overflow-hidden bg-white">
                        <SmartImage
                          media={g}
                          label={`${pkg.title} job-work preview ${i + 1}`}
                          seed={`${pkg.slug}-extra-${i}`}
                          sizes="(min-width: 992px) 380px, 100vw"
                        />
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        {/* Lead form #enquiry */}
        <Section tone="sand" id="enquiry" className="py-8 md:py-10">
          <Container className="grid gap-10 min-[992px]:grid-cols-[0.85fr_1.15fr] min-[992px]:items-start">
            <div>
              <h2 className="text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4a4038]">
                Want this workflow for your cut list?
              </h2>
              <p className="mt-4 text-[15px] leading-[24px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                Share a few details and our production team will call you within {leadSettings.responseSlaMinutes || 5} minutes during business hours. Send your cut list, DXF/DWG or PDF and we’ll review the nesting, confirm the operations and send a written, itemised quote. We machine your parts; we do not design, assemble or install.
              </p>
              <ul className="mt-6 space-y-2.5 text-[15px] text-[#4a4038]">
                {['Cut-list review before you commit', 'Indicative per-sheet rates', 'Written quote, GST extra'].map((p) => (
                  <li key={p} className="flex items-center gap-2">
                    <Star className="size-4 text-[#d9a441]" aria-hidden="true" /> {p}
                  </li>
                ))}
              </ul>
            </div>
            <LeadForm
              source="package_enquiry"
              packageInterest={pkg.id}
              interestLabel={`${pkg.title} (${pkg.bhk}): from ${formatINR(pkg.offerPrice)}/sheet`}
              snapshot={{ kind: 'package', package: pkg.title, slug: pkg.slug, offerPrice: pkg.offerPrice }}
              title={`Get a job-work quote for ${pkg.title}`}
              subtitle="Share your cut list details and sheet count so we can prepare a written quote."
              submitLabel="Get my job-work quote"
              slaMinutes={leadSettings.responseSlaMinutes || 5}
              phone={site.phone}
              phoneE164={site.phoneE164}
              whatsappNumber={site.whatsappNumber}
              turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
            />
          </Container>
        </Section>

        {pageFaqs.length ? (
          <Section tone="canvas" className="py-8 md:py-10">
            <Container className="grid gap-10 min-[992px]:grid-cols-[0.8fr_1.2fr]">
              <div>
                <h2 className="text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4a4038]">
                  Good to know before you send your cut list
                </h2>
                <Link href="/faq" className="mt-5 inline-flex text-sm font-semibold text-[#1f3d30] link-underline">
                  Read all FAQs
                </Link>
              </div>
              <Accordion
                items={pageFaqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))}
                name="pkg-faq"
              />
            </Container>
          </Section>
        ) : null}

        {others.length ? (
          <Section tone="sand" className="py-8 md:py-10">
            <Container>
              <div className="mb-6 text-center md:mb-8">
                <h2 className="text-[22px] font-bold leading-[28px] text-black min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4a4038]">
                  Compare other job-work workflows
                </h2>
              </div>
              <div className="mx-auto grid max-w-[860px] gap-5 min-[576px]:grid-cols-2">
                {others.map((p, i) => (
                  <Reveal key={p.id} delay={i * 0.08} className="h-full">
                    <OfferAnchorCard pkg={p} href={`/offers/${p.slug}`} />
                  </Reveal>
                ))}
              </div>
              <div className="mt-8 text-center">
                <Link href="/offers" className="inline-flex items-center gap-1 text-sm font-semibold text-[#1f3d30] link-underline">
                  Compare all job-work packages <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </Container>
          </Section>
        ) : null}
      </div>
    </>
  )
}

export const dynamic = 'force-dynamic'
