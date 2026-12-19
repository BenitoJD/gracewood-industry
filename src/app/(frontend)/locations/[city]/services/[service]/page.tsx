import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import {
  processParagraphFor,
  serviceFaqs,
  serviceIntro,
  serviceProcessSteps,
  serviceSplitCopy,
} from '@/components/locations/content'
import { NumberedFaq } from '@/components/locations/NumberedFaq'
import { PackageBand } from '@/components/locations/PackageBand'
import { PlanningCta } from '@/components/locations/PlanningCta'
import { ProcessStrip } from '@/components/locations/ProcessStrip'
import { DlHeading } from '@/components/locations/typography'
import { JsonLd } from '@/components/seo/JsonLd'
import { SmartImage } from '@/components/ui/SmartImage'
import {
  getFAQs,
  getLeadSettings,
  getLocations,
  getPackages,
  getServices,
  getSiteSettings,
} from '@/lib/data'
import { breadcrumbSchema, buildMetadata, faqSchema, serviceSchema } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ city: string; service: string }> }

async function resolve(citySlug: string, serviceSlug: string) {
  const [locations, services] = await Promise.all([getLocations(), getServices()])
  const location = locations.find((l) => l.slug === citySlug)
  const service = services.find((s) => s.slug === serviceSlug)
  return { location, service, locations, services }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: citySlug, service: serviceSlug } = await params
  const { location, service } = await resolve(citySlug, serviceSlug)
  if (!location || !service) return {}
  return buildMetadata({
    title: `${service.name} in ${location.city}: ${location.state}`,
    description: `${service.name} in ${location.city}: ${service.tagline} Gracewood Industry offers factory-direct pricing, free site measurement in ${location.city} and an itemised written quote.`.slice(0, 160),
    path: `/locations/${location.slug}/services/${service.slug}`,
    image: service.heroImage || location.heroImage,
  })
}

export default async function CityServicePage({ params }: Props) {
  const { city: citySlug, service: serviceSlug } = await params
  const { location, service, locations, services } = await resolve(citySlug, serviceSlug)
  if (!location || !service) notFound()

  const [site, leadSettings, packages, faqs] = await Promise.all([
    getSiteSettings(),
    getLeadSettings(),
    getPackages(),
    getFAQs('locations'),
  ])

  const localPhone = location.phone || site.phone
  const localPhoneE164 = localPhone.replace(/[^\d+]/g, '')
  const localWhatsapp = location.whatsapp || site.whatsappNumber
  const url = `${process.env.NEXT_PUBLIC_SITE_URL || ''}/locations/${location.slug}/services/${service.slug}`
  const crumbs = [
    { name: 'Locations', path: '/locations' },
    { name: location.city || '', path: `/locations/${location.slug}` },
    { name: service.name || '', path: `/locations/${location.slug}/services/${service.slug}` },
  ]
  const otherServices = services.filter((s) => s.id !== service.id)
  const otherCities = locations.filter((l) => l.id !== location.id)

  const pageFaqs = serviceFaqs({ service, location, dbFaqs: faqs, phone: localPhone })
  const features = (service.features || []).filter(Boolean)
  const included = features.length
    ? features
    : [
        'Factory-direct pricing with no dealer margins',
        `Free site measurement in ${location.city}`,
        'Own CNC production and quality checks',
        'Installation by our own trained crew',
        '10-year woodwork warranty and lifetime service support',
      ]
  const splitMedia = service.heroImage || location.heroImage

  const serviceGraph = {
    ...serviceSchema({ name: service.name, slug: service.slug, tagline: service.tagline }, location.city || undefined),
    '@id': `${url}#service`,
    url,
    description: `${service.description || service.tagline}`,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${service.name} in ${location.city}`,
      itemListElement: (service.features || []).map((f) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: f } })),
    },
  }

  return (
    <>
      <JsonLd
        id="city-service-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          serviceGraph,
          faqSchema(pageFaqs.map((f) => ({ question: f.question, answer: typeof f.answer === 'string' ? f.answer : '' }))),
        ]}
      />

      <PageHero
        ratio="city"
        title={
          <>
            <span className="border-b-2 border-white">{service.name}</span>{' '}
            <em>in {location.city}</em>
          </>
        }
        image={splitMedia}
      />

      {/* Centered intro */}
      <section className="bg-white pb-[16px] pt-[42px] min-[992px]:pb-[18px] min-[992px]:pt-[76px]">
        <div className="container-page">
          <DlHeading bold className="mb-[18px] min-[992px]:mb-[30px]">
            {service.name} in {location.city}
          </DlHeading>
          <p className="mx-auto max-w-[1320px] text-justify font-display text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
            {serviceIntro(service, location)}
          </p>
        </div>
      </section>

      {/* Split image + copy with purple-dot included list */}
      <section className="bg-[#f8f8f8] pb-[40px] pt-[36px] min-[992px]:pb-[68px] min-[992px]:pt-[58px]">
        <div className="container-page">
          <div className="grid items-center gap-[26px] min-[992px]:grid-cols-2 min-[992px]:gap-[60px]">
            <div className="relative order-1 aspect-[4/3] w-full overflow-hidden bg-[#e9e4ea]">
              <SmartImage
                media={splitMedia}
                label={`${service.name} in ${location.city}`}
                seed={`${service.slug}-${location.slug}`}
                sizes="(min-width: 992px) 50vw, 100vw"
              />
            </div>
            <div className="order-2 min-w-0">
              <h3 className="mb-[10px] font-display text-[22px] font-medium leading-[24px] text-[#212529] min-[992px]:mb-[15px] min-[992px]:text-[33px] min-[992px]:font-normal min-[992px]:leading-[33.6px]">
                {service.name} for {location.city} Homes
              </h3>
              <p className="text-left font-display text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:text-justify min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                {serviceSplitCopy(service, location)}
              </p>

              <h4 className="mt-[22px] text-[16px] font-medium leading-[22px] text-[#292929] min-[992px]:text-[18px]">What’s included</h4>
              <ul className="mt-3 space-y-2.5">
                {included.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                    <span className="mt-[8px] size-[6px] shrink-0 rounded-full bg-[#814882] min-[992px]:mt-[10px]" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-[24px] min-[992px]:mt-[30px]">
                <Link href="#city-service-enquiry" className="dl-btn-main btn-sweep mx-0">
                  Get a Free Quote
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process strip */}
      <section className="bg-white pb-[34px] pt-[14px] min-[992px]:pb-[56px] min-[992px]:pt-[22px]">
        <ProcessStrip
          heading={`How Your ${service.name} Project Moves Forward`}
          steps={serviceProcessSteps(service.slug)}
          paragraph={processParagraphFor(location)}
        />
      </section>

      {/* Packages */}
      <PackageBand
        packages={packages}
        city={location.city}
        tone="sand"
        subline={`Indicative starting prices for ${location.city} homes. Your final quote follows a free site measurement.`}
      />

      {/* FAQ */}
      {pageFaqs.length ? (
        <section className="bg-white pb-[50px] pt-[35px] min-[992px]:pb-[60px] min-[992px]:pt-[75px]">
          <div className="container-page">
            <NumberedFaq title="FAQ" name={`service-faq-${location.slug}-${service.slug}`} items={pageFaqs} />
          </div>
        </section>
      ) : null}

      {/* Enquiry form */}
      <section id="city-service-enquiry" className="bg-[#f8f8f8] pb-[42px] pt-[40px] min-[992px]:pb-[66px] min-[992px]:pt-[62px]">
        <div className="container-page">
          <div className="mx-auto max-w-[920px]">
            <DlHeading className="mb-[12px]">
              Get a Free {service.name} Quote in {location.city}
            </DlHeading>
            <p className="mx-auto mb-[24px] max-w-2xl text-center text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:mb-[34px] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
              Share a few details: a {location.city} consultant will call you within {leadSettings.responseSlaMinutes || 5}{' '}
              minutes during business hours.
            </p>
            <LeadForm
              source="contact"
              defaultCity={location.city || ''}
              interestLabel={`${service.name} in ${location.city}`}
              snapshot={{ kind: 'city_service', city: location.city, service: service.name }}
              submitLabel="Get my free quote"
              slaMinutes={leadSettings.responseSlaMinutes || 5}
              phone={localPhone}
              phoneE164={localPhoneE164}
              whatsappNumber={localWhatsapp}
              turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
              className="rounded-[2px] border-[#e2e2e2] shadow-[0_2px_25px_rgba(0,0,0,0.07)]"
            />
          </div>
        </div>
      </section>

      {/* Internal linking */}
      <section className="border-t border-[#ededed] bg-white pb-[36px] pt-[36px] min-[992px]:pb-[52px] min-[992px]:pt-[54px]">
        <div className="container-page grid gap-[30px] min-[992px]:grid-cols-2 min-[992px]:gap-[60px]">
          <div>
            <h2 className="mb-3 font-display text-[22px] font-medium leading-[24px] text-[#292929] min-[992px]:text-[24px] min-[992px]:leading-[28.8px]">
              Other services in {location.city}
            </h2>
            <div className="grid gap-x-6 min-[576px]:grid-cols-2">
              {otherServices.map((s) => (
                <Link
                  key={s.id}
                  href={`/locations/${location.slug}/services/${s.slug}`}
                  className="group flex items-center justify-between gap-3 border-b border-[#e2e2e2] py-2.5 text-[15px] text-[#4c4c4c] transition-colors hover:text-[#814882]"
                >
                  <span>
                    {s.name} in {location.city}
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-[#814882] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
            <Link
              href={`/locations/${location.slug}`}
              className="mt-4 inline-flex text-[15px] font-medium text-[#814882] hover:underline"
            >
              Home interiors in {location.city} →
            </Link>
          </div>
          <div>
            <h2 className="mb-3 font-display text-[22px] font-medium leading-[24px] text-[#292929] min-[992px]:text-[24px] min-[992px]:leading-[28.8px]">
              {service.name} in other cities
            </h2>
            <div className="grid gap-x-6 min-[576px]:grid-cols-2">
              {otherCities.map((l) => (
                <Link
                  key={l.id}
                  href={`/locations/${l.slug}/services/${service.slug}`}
                  className="group flex items-center justify-between gap-3 border-b border-[#e2e2e2] py-2.5 text-[15px] text-[#4c4c4c] transition-colors hover:text-[#814882]"
                >
                  <span>
                    {service.name} in {l.city}
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-[#814882] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
            <Link
              href={`/services/${service.slug}`}
              className="mt-4 inline-flex text-[15px] font-medium text-[#814882] hover:underline"
            >
              About our {service.name} service →
            </Link>
          </div>
        </div>
      </section>

      <PlanningCta id="callback" href="/estimate" />
    </>
  )
}
