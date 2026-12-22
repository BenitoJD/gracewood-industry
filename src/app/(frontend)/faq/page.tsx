import type { Metadata } from 'next'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { getFAQs, getGalleryAlbums, getSiteSettings, one } from '@/lib/data'
import { breadcrumbSchema, faqSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return buildLocalizedMetadata({
    title: 'CNC Job Work FAQs: Rates, Files, Materials, Turnaround & More',
    description:
      'Answers to common questions about Gracewood Industry CNC panel job work: rates, cut lists, file formats, materials, turnaround, tolerances and pickup or delivery.',
    path: '/faq',
  })
}

export default async function FAQPage() {
  const [faqs, site, albums] = await Promise.all([getFAQs(), getSiteSettings(), getGalleryAlbums()])

  // Explicit factory machine hero (cold press) instead of a generic material swatch.
  const factoryImages = albums
    .filter((a) => a.albumType === 'factory')
    .flatMap((a) => (a.images || []).map((item) => one(item.image)))
    .filter((media): media is Media => Boolean(media))
  const heroImage = factoryImages[0] ?? null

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
        image={heroImage}
        showBreadcrumbs={false}
        showEyebrow={false}
        showDescription={false}
        title={
          <>
            <strong className="border-b-2 border-white font-medium">Job-work questions,</strong>{' '}
            <em>answered plainly.</em>
          </>
        }
        crumbs={[{ name: 'FAQ', path: '/faq' }]}
      />

      <section className="bg-white py-[46px] pb-[50px] min-[576px]:pb-[55px] min-[576px]:pt-[50px] min-[992px]:pb-[60px] min-[992px]:pt-[75px]">
        <div className="container-page">
        <div className="mx-auto w-full max-w-[1235px]">
          <h2 className="mb-3 text-center text-[22px] font-bold leading-7 text-black min-[576px]:mb-[25px] min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[30px] min-[992px]:text-left min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
            FAQs
          </h2>

          {faqs.length ? (
            <Accordion
              variant="dl"
              numbered
              name="faq"
              defaultFirst
              items={faqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))}
              className="mb-[30px] min-[576px]:mb-[35px] min-[992px]:mb-10 min-[1441px]:mb-[45px]"
            />
          ) : (
            <p className="text-body">
              No FAQs are available online right now. Please call{' '}
              <a href={`tel:${site.phoneE164}`} className="text-[#5a3522] underline">
                {site.phone}
              </a>{' '}
              for any questions.
            </p>
          )}

          <div className="flex justify-center">
            <Link
              href="/contact#enquiry"
              className="btn-sweep dl-btn-main mx-auto mb-0 inline-flex min-h-[45px] w-full max-w-[304px] items-center justify-center rounded-lg px-5 text-[13px] font-medium min-[576px]:w-auto min-[576px]:min-w-[304px]"
            >
              Send Your Cut List for a Quote
            </Link>
          </div>
        </div>
        </div>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
