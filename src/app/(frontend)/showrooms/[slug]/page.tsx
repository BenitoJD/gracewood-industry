import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import { extraLandmark, showroomFaqs, showroomIntro } from '@/components/locations/content'
import { NumberedFaq } from '@/components/locations/NumberedFaq'
import { PlanningCta } from '@/components/locations/PlanningCta'
import { DlHeading } from '@/components/locations/typography'
import { JsonLd } from '@/components/seo/JsonLd'
import { SmartImage } from '@/components/ui/SmartImage'
import {
  getGalleryAlbums,
  getLeadSettings,
  getLocations,
  getShowroomBySlug,
  getShowrooms,
  getSiteSettings,
  one,
} from '@/lib/data'
import { waLink } from '@/lib/format'
import type { Media } from '@/lib/types'
import { breadcrumbSchema, buildMetadata, localBusinessSchema } from '@/lib/seo'

export async function generateStaticParams() {
  const showrooms = await getShowrooms()
  return showrooms.map((s) => ({ slug: s.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const showroom = await getShowroomBySlug(slug)
  if (!showroom) return {}
  return buildMetadata({
    title: showroom.seo?.title || 'Visit Our Factory & Experience Centre',
    description:
      showroom.seo?.description || `Visit ${showroom.name}: ${showroom.address}. See materials, finishes and live CNC production. Book a free consultation.`,
    path: `/showrooms/${showroom.slug}`,
    image: showroom.seo?.image || showroom.coverImage,
  })
}

export default async function ShowroomPage({ params }: Props) {
  const { slug } = await params
  const [showroom, site, leadSettings, locations, albums] = await Promise.all([
    getShowroomBySlug(slug),
    getSiteSettings(),
    getLeadSettings(),
    getLocations(),
    getGalleryAlbums(),
  ])
  if (!showroom) notFound()

  const location = one(showroom.location)
  const locationObj = location && typeof location === 'object' ? location : null
  const locationId = locationObj?.id
  const currentLocation = locationObj || locations.find((l) => l.id === locationId) || locations[0] || null
  const city = currentLocation?.city || 'Nagercoil'

  const coverMedia = one(showroom.coverImage)
  const galleryMedia = (showroom.gallery || [])
    .map((g) => one(g))
    .filter((m): m is Media => Boolean(m && typeof m === 'object' && m.url))
  const mediaList: Media[] = []
  for (const m of [coverMedia, ...galleryMedia]) {
    if (m && m.url && !mediaList.some((x) => x.id === m.id)) mediaList.push(m)
  }
  const factoryImgs = albums
    .filter((a) => a.albumType === 'factory')
    .flatMap((a) => (a.images || []).map((i) => one(i.image)))
    .filter((m): m is Media => Boolean(m && typeof m === 'object'))
  const interiorImgs = albums
    .filter((a) => a.albumType !== 'factory')
    .flatMap((a) => (a.images || []).map((i) => one(i.image)))
    .filter((m): m is Media => Boolean(m && typeof m === 'object'))
  const editorialImage = factoryImgs[0] || interiorImgs[0] || coverMedia || null

  const crumbs = [
    { name: 'Locations', path: '/locations' },
    { name: city, path: currentLocation ? `/locations/${currentLocation.slug}` : '/locations' },
    { name: showroom.name, path: `/showrooms/${showroom.slug}` },
  ]
  const phone = showroom.phones?.[0] || site.phone
  const phoneE164 = phone.replace(/[^\d+]/g, '')
  const mapUrl = showroom.mapsUrl || site.mapsUrl
  const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(showroom.address)}&output=embed`
  const faqs = showroomFaqs(showroom, currentLocation)
  const otherLocations = locations.filter((l) => l.id !== currentLocation?.id)
  const coverageCopy = [currentLocation?.intro, currentLocation?.description]
    .map((s) => (s || '').trim())
    .filter(Boolean)
    .join(' ')
  const areas = (currentLocation?.areasServed || []).filter(Boolean)
  const whyVisit = (currentLocation?.whyChooseUs || []).filter(Boolean)
  const whyVisitFallback = [
    'Walk into our factory and see exactly how your furniture is made',
    'Compare materials, hardware and finishes in person',
    'Talk layouts, budgets and timelines with our own designers',
  ]
  const whyVisitList = whyVisit.length ? whyVisit : whyVisitFallback
  const landmarkText = extraLandmark(showroom)

  return (
    <>
      <JsonLd
        id="showroom-schema"
        data={[breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]), localBusinessSchema(showroom, site)]}
      />

      <PageHero
        ratio="city"
        title={
          <>
            <span className="border-b-2 border-white">Gracewood Factory</span>{' '}
            <em>&amp; Experience Centre</em>
          </>
        }
        image={showroom.coverImage}
      />

      {/* Intro + gallery showcase */}
      <section className="bg-white pb-[18px] pt-[42px] min-[992px]:pb-[26px] min-[992px]:pt-[76px]">
        <div className="container-page">
          <DlHeading bold className="mb-[18px] min-[992px]:mb-[30px]">
            Visit Our Factory &amp; Experience Centre In {city}
          </DlHeading>
          <p className="mx-auto mb-[26px] max-w-[1320px] text-justify font-display text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:mb-[34px] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
            {showroomIntro(showroom, currentLocation)}
          </p>

          {mediaList.length === 1 ? (
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#e9e4ea]">
              <SmartImage
                media={mediaList[0]}
                label={showroom.name}
                seed={`${showroom.slug}-cover`}
                sizes="100vw"
                priority
              />
            </div>
          ) : mediaList.length === 2 ? (
            <div className="grid grid-cols-1 gap-[6px] min-[576px]:grid-cols-2">
              {mediaList.map((m, i) => (
                <div key={m.id} className="relative aspect-[4/3] overflow-hidden bg-[#e9e4ea]">
                  <SmartImage
                    media={m}
                    alt={m.alt || showroom.name}
                    label={showroom.name}
                    seed={`${showroom.slug}-${i}`}
                    sizes="(min-width: 640px) 50vw, 100vw"
                    priority={i === 0}
                  />
                </div>
              ))}
            </div>
          ) : mediaList.length >= 3 ? (
            <div className="grid grid-cols-1 gap-[6px] min-[576px]:grid-cols-2 min-[992px]:grid-cols-3">
              {mediaList.map((m, i) => (
                <div key={m.id} className="relative aspect-[4/3] overflow-hidden bg-[#e9e4ea]">
                  <SmartImage
                    media={m}
                    alt={m.alt || showroom.name}
                    label={showroom.name}
                    seed={`${showroom.slug}-${i}`}
                    sizes="(min-width: 992px) 33vw, (min-width: 640px) 50vw, 100vw"
                    priority={i === 0}
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* Template B 3-col info row: coverage | showroom address | map */}
      <section className="bg-white pb-[34px] pt-[12px] min-[992px]:pb-[58px] min-[992px]:pt-[20px]">
        <div className="container-page">
          <div className="grid gap-[26px] min-[992px]:grid-cols-3 min-[992px]:gap-[16px]">
            <div>
              <h3 className="mb-[10px] text-[14px] font-medium uppercase leading-[18px] tracking-[0.02em] text-[#814882] min-[992px]:mb-[15px] min-[992px]:text-[20px] min-[992px]:leading-[24px]">
                What You’ll Find
              </h3>
              <p className="text-justify text-[15px] leading-[26px] text-[#4c4c4c] min-[992px]:text-[17px] min-[992px]:leading-[26px]">
                {coverageCopy ||
                  `Our factory and experience centre brings design, manufacturing and finishes together under one roof, so you can see exactly how your interiors will be made before you commit.`}
              </p>
              {areas.length ? (
                <p className="mt-3 text-[14px] leading-[24px] text-[#4c4c4c]/85 min-[992px]:text-[15px]">
                  <span className="font-medium text-[#292929]">Areas we serve:</span> {areas.slice(0, 6).join(', ')}
                  {areas.length > 6 ? ' and nearby towns' : ''}
                </p>
              ) : null}
              {currentLocation ? (
                <Link
                  href={`/locations/${currentLocation.slug}`}
                  className="mt-4 inline-flex text-[15px] font-medium text-[#814882] hover:underline"
                >
                  Explore interiors in {city} →
                </Link>
              ) : null}
            </div>

            <div>
              <h3 className="mb-[10px] text-[14px] font-medium uppercase leading-[18px] tracking-[0.02em] text-[#814882] min-[992px]:mb-[15px] min-[992px]:text-[20px] min-[992px]:leading-[24px]">
                Showroom Address:
              </h3>
              <p className="mb-[16px] text-[15px] leading-[26px] text-[#4c4c4c] min-[992px]:mb-[22px] min-[992px]:text-[17px] min-[992px]:leading-[26px]">
                {showroom.address}
                {landmarkText ? (
                  <span className="mt-1 block text-[14px] leading-[22px] text-[#4c4c4c]/75">Landmark: {landmarkText}</span>
                ) : null}
              </p>
              <p className="text-[15px] leading-[26px] text-[#4c4c4c] min-[992px]:text-[17px] min-[992px]:leading-[26px]">
                Call:{' '}
                <a href={`tel:${phoneE164}`} className="transition-colors hover:text-[#814882]">
                  {phone}
                </a>
              </p>
              {showroom.hours ? (
                <p className="mt-3 flex items-start gap-2 whitespace-pre-line text-[14px] leading-[24px] text-[#4c4c4c]/85 min-[992px]:text-[15px]">
                  <Clock className="mt-1 size-4 shrink-0 text-[#814882]" aria-hidden="true" />
                  <span>{showroom.hours}</span>
                </p>
              ) : null}
              {showroom.email ? (
                <p className="mt-2 flex items-start gap-2 text-[14px] leading-[24px] text-[#4c4c4c]/85 min-[992px]:text-[15px]">
                  <Mail className="mt-1 size-4 shrink-0 text-[#814882]" aria-hidden="true" />
                  <a href={`mailto:${showroom.email}`} className="break-all hover:text-[#814882]">
                    {showroom.email}
                  </a>
                </p>
              ) : null}
            </div>

            <div>
              <div className="h-[200px] w-full overflow-hidden bg-[#f2f2f2] min-[576px]:h-[240px] min-[992px]:h-[270px]">
                <iframe
                  title={`Map to ${showroom.name}`}
                  src={mapEmbed}
                  loading="eager"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-[15px] font-medium text-[#814882] hover:underline min-[992px]:text-[16px]"
              >
                <MapPin className="size-[18px]" strokeWidth={1.7} aria-hidden="true" /> Open in Google Maps
              </a>
            </div>
          </div>

          <div className="mt-[26px] flex flex-wrap items-center justify-center gap-[12px] border-t border-[#ededed] pt-[24px] min-[992px]:mt-[36px]">
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="dl-btn-main btn-sweep mx-0">
              <MapPin className="size-4" aria-hidden="true" /> Get Directions
            </a>
            <a
              href={`tel:${phoneE164}`}
              className="dl-btn-main btn-sweep mx-0 border border-[#814882] bg-white text-[#814882] [--sweep-color:#814882] hover:border-[#814882] hover:text-white"
            >
              <Phone className="size-4" aria-hidden="true" /> Call {phone}
            </a>
            <a
              href={waLink(showroom.whatsapp || site.whatsappNumber, `Hi Gracewood Industry, I would like to visit ${showroom.name}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2 text-[14px] font-medium text-[#814882] hover:underline min-[992px]:text-[15px]"
            >
              <MessageCircle className="size-4" aria-hidden="true" /> Book a visit on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Why visit editorial */}
      <section className="bg-[#f8f8f8] pb-[38px] pt-[38px] min-[992px]:pb-[66px] min-[992px]:pt-[64px]">
        <div className="container-page">
          <div className="grid items-center gap-[26px] min-[992px]:grid-cols-2 min-[992px]:gap-[60px]">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#e9e4ea]">
              <SmartImage
                media={editorialImage}
                label={`Inside ${showroom.name}`}
                seed={`${showroom.slug}-why-visit`}
                sizes="(min-width: 992px) 50vw, 100vw"
              />
            </div>
            <div className="min-w-0">
              <h2 className="mb-[12px] font-display text-[22px] font-medium leading-[26px] text-[#212529] min-[992px]:mb-[15px] min-[992px]:text-[33px] min-[992px]:font-normal min-[992px]:leading-[33.6px]">
                See the Machines, Touch the Materials, Meet the Makers
              </h2>
              <p className="text-left font-display text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:text-justify min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                A visit takes the guesswork out of your interiors. You can compare laminates, veneers, hardware and
                finishes in person, see how panels are cut and edged on our own machines, and talk through layouts and
                budgets with the designers who will handle your project. Bring your floor plan or measurements if you
                have them; if not, our team can guide you on what to bring.
              </p>
              <ul className="mt-5 space-y-2.5">
                {whyVisitList.map((w) => (
                  <li key={w} className="flex items-start gap-3 text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                    <span className="mt-[8px] size-[6px] shrink-0 rounded-full bg-[#814882] min-[992px]:mt-[10px]" aria-hidden="true" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-[24px] min-[992px]:mt-[30px]">
                <Link href="/gallery" className="dl-btn-main btn-sweep mx-0">
                  Explore Our Interiors
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visit form */}
      <section id="visit" className="bg-white pb-[40px] pt-[40px] min-[992px]:pb-[68px] min-[992px]:pt-[66px]">
        <div className="container-page grid gap-[26px] min-[992px]:grid-cols-[0.85fr_1.15fr] min-[992px]:items-center min-[992px]:gap-[50px]">
          <div className="min-w-0">
            <DlHeading align="left" className="mb-[14px] min-[992px]:mb-[18px]">
              Book a Guided Walkthrough
            </DlHeading>
            <p className="text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
              Tell us when you’d like to visit and what you’re planning. We’ll confirm your slot on WhatsApp and have
              samples ready for your rooms.
            </p>
            <p className="mt-4 flex items-start gap-2 text-[14px] leading-[24px] text-[#4c4c4c]/85 min-[992px]:text-[15px]">
              <Clock className="mt-1 size-4 shrink-0 text-[#814882]" aria-hidden="true" />
              <span className="whitespace-pre-line">{showroom.hours || site.hours}</span>
            </p>
          </div>
          <div className="min-w-0">
            <LeadForm
              source="contact"
              variant="compact"
              defaultCity={city}
              interestLabel={`Visit request: ${showroom.name}`}
              title="Request a visit slot"
              subtitle={`We’ll call you within ${leadSettings.responseSlaMinutes || 5} minutes during business hours to confirm.`}
              submitLabel="Request visit slot"
              slaMinutes={leadSettings.responseSlaMinutes || 5}
              phone={site.phone}
              phoneE164={site.phoneE164}
              whatsappNumber={site.whatsappNumber}
              turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
              className="rounded-[2px] border-[#e2e2e2] shadow-[0_2px_25px_rgba(0,0,0,0.07)]"
            />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-[#ededed] bg-white pb-[34px] pt-[32px] min-[992px]:pb-[46px] min-[992px]:pt-[46px]">
        <div className="container-page">
          <NumberedFaq title="Showroom FAQ" name={`showroom-faq-${showroom.slug}`} items={faqs} />
        </div>
      </section>

      {/* Nearby service areas */}
      {otherLocations.length ? (
        <section className="bg-white pb-[38px] min-[992px]:pb-[56px]">
          <div className="container-page">
            <DlHeading className="mb-[16px] min-[992px]:mb-[22px]">Nearby Service Areas We Cover</DlHeading>
            <p className="mb-5 max-w-3xl text-[15px] leading-[24px] text-[#4c4c4c] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
              Our Nagercoil factory and installation team also take up complete home interior projects across these
              service areas. Site visits are by appointment, with the same factory-direct pricing.
            </p>
            <div className="grid gap-[14px] min-[576px]:grid-cols-2 min-[992px]:grid-cols-3">
              {otherLocations.map((l) => (
                <Link
                  key={l.id}
                  href={`/locations/${l.slug}`}
                  className="group flex items-center justify-between gap-3 border border-[#e2e2e2] bg-white px-5 py-4 transition-colors hover:border-[#814882]"
                >
                  <div>
                    <p className="text-[18px] font-medium leading-[24px] text-[#292929] transition-colors group-hover:text-[#814882]">
                      {l.city}
                    </p>
                    <p className="mt-0.5 text-[13px] leading-[20px] text-[#818285]">
                      {l.state || 'Tamil Nadu'} · Service area
                    </p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-[#814882] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
            <Link href="/locations" className="mt-5 inline-flex text-[15px] font-medium text-[#814882] hover:underline">
              View all locations &amp; maps →
            </Link>
          </div>
        </section>
      ) : null}

      <PlanningCta id="callback" href="/estimate" />
    </>
  )
}

export const dynamic = 'force-dynamic'
