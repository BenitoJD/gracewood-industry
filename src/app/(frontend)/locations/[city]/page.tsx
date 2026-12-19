import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import {
  awardCopy,
  awardHeading,
  cityFaqs,
  cityIntro,
  editorialRowsFor,
  processParagraphFor,
} from '@/components/locations/content'
import { EditorialRows } from '@/components/locations/EditorialRows'
import { ExperienceCentreCards } from '@/components/locations/ExperienceCentreCards'
import { NumberedFaq } from '@/components/locations/NumberedFaq'
import { PackageBand } from '@/components/locations/PackageBand'
import { PlanningCta } from '@/components/locations/PlanningCta'
import { ProcessStrip } from '@/components/locations/ProcessStrip'
import { RoomMosaic } from '@/components/locations/RoomMosaic'
import { DlHeading } from '@/components/locations/typography'
import { VideoReviews } from '@/components/locations/VideoReviews'
import { JsonLd } from '@/components/seo/JsonLd'
import {
  getFAQs,
  getGalleryAlbums,
  getLeadSettings,
  getLocations,
  getPackages,
  getRooms,
  getServices,
  getShowrooms,
  getSiteSettings,
  getTestimonials,
  getVideos,
  one,
} from '@/lib/data'
import type { Location, Media } from '@/lib/types'
import { breadcrumbSchema, buildMetadata, faqSchema, locationSchema } from '@/lib/seo'

export async function generateStaticParams() {
  const locations = await getLocations()
  return locations.map((l) => ({ city: l.slug }))
}

type Props = { params: Promise<{ city: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: slug } = await params
  const locations = await getLocations()
  const loc = locations.find((l) => l.slug === slug)
  if (!loc) return {}
  return buildMetadata({
    title: loc.seo?.title || `Home Interior Designers in ${loc.city}: Factory-Direct`,
    description:
      loc.seo?.description ||
      `Custom home interiors, modular kitchens and wardrobes for homes in ${loc.city}. Designed for your space, made at our own factory, installed by our own team. Free consultation and estimate.`,
    path: `/locations/${loc.slug}`,
    image: loc.seo?.image || loc.heroImage,
    noIndex: loc.seo?.noIndex,
  })
}

export default async function LocationDetailPage({ params }: Props) {
  const { city: slug } = await params
  const [locations, allShowrooms, packages, services, testimonials, videos, faqs, site, leadSettings, rooms, albums] =
    await Promise.all([
      getLocations(),
      getShowrooms(),
      getPackages(),
      getServices(),
      getTestimonials(),
      getVideos(),
      getFAQs('locations'),
      getSiteSettings(),
      getLeadSettings(),
      getRooms(),
      getGalleryAlbums(),
    ])
  const location = locations.find((l) => l.slug === slug)
  if (!location) notFound()

  const showrooms = allShowrooms.filter((s) => {
    const l = one(s.location)
    return l && typeof l === 'object' && l.id === location.id
  })
  const nearestShowroom = showrooms[0] || allShowrooms[0] || null
  const localPhone = location.phone || site.phone
  const localPhoneE164 = localPhone.replace(/[^\d+]/g, '')
  const localWhatsapp = location.whatsapp || site.whatsappNumber

  const nearbyRaw = (location.nearbyLocations || []).map((n) => one(n)).filter((n): n is Location => Boolean(n && typeof n === 'object'))
  const nearby = nearbyRaw.length ? nearbyRaw : locations.filter((l) => l.id !== location.id)

  const pageFaqs = cityFaqs({ location, dbFaqs: faqs, packages, phone: localPhone })

  const interiorImgs = albums
    .filter((a) => a.albumType !== 'factory')
    .flatMap((a) => (a.images || []).map((i) => one(i.image)))
    .filter((m): m is Media => Boolean(m && typeof m === 'object'))
  const factoryImgs = albums
    .filter((a) => a.albumType === 'factory')
    .flatMap((a) => (a.images || []).map((i) => one(i.image)))
    .filter((m): m is Media => Boolean(m && typeof m === 'object'))
  const heroMedia = one(location.heroImage)
  const rowImages: (Media | null)[] = [
    interiorImgs[0] || heroMedia || null,
    interiorImgs[3] || factoryImgs[0] || heroMedia || null,
  ]
  const editorialCopy = editorialRowsFor(location)
  const editorialRows = editorialCopy.map((row, i) => ({
    ...row,
    image: rowImages[i] || null,
    seed: `${location.slug}-row-${i + 1}`,
  }))

  const hasCityTestimonial = testimonials.some((t) => t.city?.toLowerCase() === location.city?.toLowerCase())
  const sortedTestimonials = [...testimonials].sort(
    (a, b) =>
      Number(b.city?.toLowerCase() === location.city?.toLowerCase()) -
      Number(a.city?.toLowerCase() === location.city?.toLowerCase()),
  )

  const url = `${process.env.NEXT_PUBLIC_SITE_URL || ''}/locations/${location.slug}`
  const crumbs = [
    { name: 'Locations', path: '/locations' },
    { name: location.city || '', path: `/locations/${location.slug}` },
  ]

  const afterExperience = (
    <div className="mx-auto max-w-[1100px] space-y-3 border-t border-[#e2e2e2] pt-6 text-center">
      {services.length ? (
        <p className="text-[14px] leading-[24px] text-[#4c4c4c] min-[992px]:text-[15px]">
          <span className="font-medium text-[#292929]">Services in {location.city}:</span>{' '}
          {services.map((s, i) => (
            <span key={s.id}>
              {i > 0 ? <span className="mx-1.5 text-[#bdbdbd]">· </span> : null}
              <Link href={`/locations/${location.slug}/services/${s.slug}`} className="text-[#814882] hover:underline">
                {s.name}
              </Link>
            </span>
          ))}
        </p>
      ) : null}
      {nearby.length ? (
        <p className="text-[14px] leading-[24px] text-[#4c4c4c] min-[992px]:text-[15px]">
          <span className="font-medium text-[#292929]">Also serving:</span>{' '}
          {nearby.map((l, i) => (
            <span key={l.id}>
              {i > 0 ? <span className="mx-1.5 text-[#bdbdbd]">· </span> : null}
              <Link href={`/locations/${l.slug}`} className="text-[#814882] hover:underline">
                {l.city}
              </Link>
            </span>
          ))}{' '}
          ·{' '}
          <Link href="/locations" className="text-[#814882] hover:underline">
            All locations
          </Link>
        </p>
      ) : null}
    </div>
  )

  return (
    <>
      <JsonLd
        id="location-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          locationSchema(location, url, site),
          faqSchema(pageFaqs.map((f) => ({ question: f.question, answer: typeof f.answer === 'string' ? f.answer : '' }))),
        ]}
      />

      <PageHero
        ratio="city"
        title={
          <>
            <span className="border-b-2 border-white">Interior Designers in {location.city}</span>{' '}
            <em>Designed for Your Home</em>
          </>
        }
        image={location.heroImage}
      />

      {/* Centered intro */}
      <section className="bg-white pb-[16px] pt-[42px] min-[992px]:pb-[18px] min-[992px]:pt-[76px]">
        <div className="container-page">
          <DlHeading bold className="mb-[18px] min-[992px]:mb-[30px]">
            Interior Designers in {location.city}
          </DlHeading>
          <p className="mx-auto max-w-[1320px] text-justify font-display text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
            {cityIntro(location)}
          </p>
        </div>
      </section>

      {/* Packages band */}
      <PackageBand
        packages={packages}
        city={location.city}
        subline={`Factory-direct package prices for ${location.city} homes. Your final quote follows a free site measurement.`}
      />

      {/* Room mosaic */}
      <RoomMosaic rooms={rooms} ctaHref="#city-enquiry" />

      {/* Experience centre card or service-area row */}
      <ExperienceCentreCards
        city={location.city}
        location={location}
        showrooms={showrooms}
        nearestShowroom={nearestShowroom}
        sitePhone={site.phone}
        siteMapsUrl={site.mapsUrl}
        visitHref="#city-enquiry"
        after={afterExperience}
      />

      {/* 5-circle process strip */}
      <section className="bg-white pb-[34px] pt-[14px] min-[992px]:pb-[56px] min-[992px]:pt-[22px]">
        <ProcessStrip paragraph={processParagraphFor(location)} />
      </section>

      {/* Video / review split + factory-direct trust copy */}
      <VideoReviews
        city={hasCityTestimonial ? location.city : undefined}
        videos={videos}
        testimonials={sortedTestimonials}
        awardHeading={awardHeading(location)}
        awardCopy={awardCopy(location)}
      />

      {/* Alternating editorial rows */}
      <EditorialRows rows={editorialRows} className="pb-0 pt-0" />

      {/* Numbered FAQ */}
      {pageFaqs.length ? (
        <section className="bg-white pb-[50px] pt-[35px] min-[992px]:pb-[60px] min-[992px]:pt-[75px]">
          <div className="container-page">
            <NumberedFaq title="FAQ" name={`city-faq-${location.slug}`} items={pageFaqs} />
          </div>
        </section>
      ) : null}

      {/* Enquiry form */}
      <section id="city-enquiry" className="bg-[#f8f8f8] pb-[42px] pt-[40px] min-[992px]:pb-[66px] min-[992px]:pt-[62px]">
        <div className="container-page">
          <div className="mx-auto max-w-[920px]">
            <DlHeading className="mb-[12px]">Get a Free Estimate for Your {location.city} Home</DlHeading>
            <p className="mx-auto mb-[24px] max-w-2xl text-center text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:mb-[34px] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
              Tell us a little about your space. A {location.city} design consultant will call you within{' '}
              {leadSettings.responseSlaMinutes || 5} minutes during business hours.
            </p>
            <LeadForm
              source="free_estimate"
              defaultCity={location.city || ''}
              submitLabel="Get my free estimate"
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

      <PlanningCta id="callback" href="/estimate" />
    </>
  )
}

export const dynamic = 'force-dynamic'
