import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DlHeading } from '@/components/locations/typography'
import { NumberedFaq } from '@/components/locations/NumberedFaq'
import { branchFaqs } from '@/components/locations/content'
import {
  CoverageRouteBoard,
  DirectionsPanel,
  FactorySnapshot,
  OnSiteSplit,
  VisitFacts,
} from '@/components/locations/SingleBranchSections'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { ProcessSteps } from '@/components/sections/ProcessSteps'
import { JsonLd } from '@/components/seo/JsonLd'
import { getFAQs, getShowrooms, getSiteSettings } from '@/lib/data'
import { breadcrumbSchema, faqSchema } from '@/lib/seo'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const [showrooms] = await Promise.all([getShowrooms()])
  const showroom = showrooms[0]
  return buildLocalizedMetadata({
    title: 'Factory, Pickup & Service Areas',
    description:
      'One trade-only CNC factory and pickup point in Chettikulam, Nagercoil. Collect machined panels here, or arrange delivery/Porter at actuals across Kanyakumari district and Tirunelveli.',
    path: '/locations',
    image: showroom?.coverImage,
  })
}

export default async function LocationsPage() {
  const [showrooms, site, locationFaqs] = await Promise.all([
    getShowrooms(),
    getSiteSettings(),
    getFAQs('locations'),
  ])
  const showroom = showrooms[0]
  if (!showroom) notFound()

  const faqs = branchFaqs({ showroom, phone: site.phone, dbFaqs: locationFaqs })

  return (
    <>
      <JsonLd
        id="locations-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Factory, pickup & service areas', path: '/locations' }]),
          ...(faqs.length ? [faqSchema(faqs.map((f) => ({ question: f.question, answer: String(f.answer || '') })))] : []),
        ]}
      />

      <PageHero
        ratio="contact"
        title={
          <>
            <span className="border-b-2 border-white">Factory &amp; pickup point</span>{' '}
            <em>in Nagercoil</em>
          </>
        }
        image={showroom.coverImage}
      />

      <section className="bg-white pb-[30px] pt-[30px] min-[992px]:pb-[46px] min-[992px]:pt-[54px]">
        <div className="container-page">
          <VisitFacts showroom={showroom} site={site} />
          <div className="mt-[28px] grid gap-5 min-[992px]:mt-[38px] min-[992px]:grid-cols-[1.05fr_0.95fr] min-[992px]:items-start min-[992px]:gap-[52px]">
            <DlHeading bold align="left" className="mb-0 max-w-[520px]">
              One address. Every batch machined here.
            </DlHeading>
            <div className="space-y-3 text-[15px] leading-[24px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
              <p>
                Gracewood Industry runs a trade-only CNC job-work factory and pickup point in Chettikulam, Nagercoil.
                Carpenters, kitchen and wardrobe studios, interior makers and fit-out contractors hand over boards and a cut
                list at the counter, see cold press lamination, CNC nesting, edge banding and side boring run, and collect
                labelled panels when the batch is packed.
              </p>
              <p>
                Pickup is at Chettikulam, Nagercoil. We serve trade partners across Nagercoil, Kanyakumari district and
                Tirunelveli. These are service areas for pickup and delivery/Porter at actuals, not branch offices. Every
                batch is machined by our own team under this one roof.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CoverageRouteBoard showroom={showroom} site={site} />
      <OnSiteSplit showroom={showroom} />
      <DirectionsPanel showroom={showroom} site={site} />
      <FactorySnapshot />

      <section className="bg-white pb-[34px] pt-[28px] min-[992px]:pb-[64px] min-[992px]:pt-[48px]">
        <div className="container-page">
          <DlHeading className="mb-[22px] min-[992px]:mb-[34px]">From cut list to labelled panels, one roof</DlHeading>
          <ProcessSteps />
        </div>
      </section>

      <section className="bg-white pb-[42px] pt-[18px] min-[992px]:pb-[70px] min-[992px]:pt-[26px]">
        <div className="container-page">
          <NumberedFaq title="Factory, pickup & service-area FAQ" name="locations-faq" items={faqs} />
        </div>
      </section>

      <CtaBand
        title="Send the cut list. Collect at Chettikulam, or ask for delivery."
        points={[
          'Pickup at our Chettikulam, Nagercoil factory, or delivery/Porter at actuals',
          'Indicative rates confirmed after cut-list review, GST extra',
          'Bring your own boards, or ask us to quote material separately',
        ]}
        defaultCity="Nagercoil"
      />
    </>
  )
}

export const dynamic = 'force-dynamic'
