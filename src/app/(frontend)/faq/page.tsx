import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { getFAQs, getSiteSettings } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, faqSchema } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Frequently Asked Questions: Cost, Process, Warranty & More',
    description: 'Answers to common questions about Gracewood Industry home interiors: costs, packages, timelines, materials, warranty and service areas.',
    path: '/faq',
  })
}

export default async function FAQPage() {
  const [faqs, site] = await Promise.all([getFAQs(), getSiteSettings()])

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
        showBreadcrumbs={false}
        showEyebrow={false}
        showDescription={false}
        title={
          <>
            <strong className="border-b-2 border-white font-medium">Questions, answered</strong>
            <em>honestly.</em>
          </>
        }
        crumbs={[{ name: 'FAQ', path: '/faq' }]}
      />

      <section className="bg-white py-[46px] pb-[50px] min-[576px]:pb-[55px] min-[576px]:pt-[50px] min-[992px]:pb-[60px] min-[992px]:pt-[75px]">
        <div className="mx-auto w-full max-w-[1275px] px-5">
          <h2 className="mb-3 text-center text-[22px] font-bold leading-7 text-black min-[576px]:mb-[25px] min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[30px] min-[993px]:text-left min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
            FAQ’s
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
              FAQs are being updated. Please call{' '}
              <a href={`tel:${site.phoneE164}`} className="text-[#814882] underline">
                {site.phone}
              </a>{' '}
              for any questions.
            </p>
          )}

          <div className="flex justify-center">
            <Link
              href="/contact#enquiry"
              className="btn-sweep dl-btn-main mx-auto mb-0 hidden min-h-[45px] min-w-[304px] items-center justify-center rounded-lg px-5 text-[13px] font-medium min-[577px]:inline-flex"
            >
              Contact a Design Consultant for More Details
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
