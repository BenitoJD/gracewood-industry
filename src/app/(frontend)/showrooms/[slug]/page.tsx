import { ArrowRight, Clock, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { notFound } from 'next/navigation'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import { showroomFaqs } from '@/components/locations/content'
import { NumberedFaq } from '@/components/locations/NumberedFaq'
import { DirectionsPanel, VisitFacts } from '@/components/locations/SingleBranchSections'
import { DlHeading } from '@/components/locations/typography'
import { JsonLd } from '@/components/seo/JsonLd'
import { SmartImage } from '@/components/ui/SmartImage'
import { getGalleryAlbums, getLeadSettings, getShowroomBySlug, getShowrooms, getSiteSettings, one } from '@/lib/data'
import { waLink } from '@/lib/format'
import type { Media } from '@/lib/types'
import { breadcrumbSchema, faqSchema, localBusinessSchema } from '@/lib/seo'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateStaticParams() {
  const showrooms = await getShowrooms()
  return showrooms.map((s) => ({ slug: s.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const showroom = await getShowroomBySlug(slug)
  if (!showroom) return {}
  return buildLocalizedMetadata({
    title: showroom.seo?.title || `Factory & Pickup Point, Nagercoil`,
    description:
      showroom.seo?.description ||
      `Visit Gracewood’s only factory and pickup point in Chettikulam, Nagercoil: hand over boards and cut lists, see the CNC machines run and collect labelled panels.`,
    path: `/showrooms/${showroom.slug}`,
    image: showroom.seo?.image || showroom.coverImage,
  })
}

const VISIT_POINTS = [
  'Hand over boards, laminate, edge tape and a cut list or DXF/DWG at the pickup counter.',
  'Review nesting, cut vs finished sizes, grain direction, banding and boring allowances, and the written quote.',
  'Walk the floor to see cold press lamination, CNC nesting and cutting, edge banding and side boring run.',
  'Check a first-article piece against your approved cut list, then collect labelled, bundle-packed panels.',
]

const BRING_POINTS = [
  'Cut list (Excel / PDF)',
  'DXF / DWG',
  'Board thickness & laminate',
  'Edge tape details',
  'Boring drawing or template',
  'Sheet count',
  'Batch reference for pickup',
]

export default async function ShowroomPage({ params }: Props) {
  const { slug } = await params
  const [showroom, site, leadSettings, albums] = await Promise.all([
    getShowroomBySlug(slug),
    getSiteSettings(),
    getLeadSettings(),
    getGalleryAlbums(),
  ])
  if (!showroom) notFound()

  const location = one(showroom.location)
  const locationObj = location && typeof location === 'object' ? location : null
  const city = locationObj?.city || 'Nagercoil'

  const coverMedia = one(showroom.coverImage)
  const galleryMedia = (showroom.gallery || [])
    .map((g) => one(g))
    .filter((m): m is Media => Boolean(m && typeof m === 'object' && m.url))
  const factoryImgs = albums
    .filter((a) => a.albumType === 'factory')
    .flatMap((a) => (a.images || []).map((i) => one(i.image)))
    .filter((m): m is Media => Boolean(m && typeof m === 'object' && m.url))

  const mediaList: Media[] = []
  for (const m of [coverMedia, ...galleryMedia, ...factoryImgs]) {
    if (m && m.url && !mediaList.some((x) => x.id === m.id)) mediaList.push(m)
    if (mediaList.length >= 5) break
  }
  const editorialImage = factoryImgs[0] || coverMedia || galleryMedia[0] || null

  const crumbs = [
    { name: 'Factory, pickup & service areas', path: '/locations' },
    { name: 'Factory & Pickup Point', path: `/showrooms/${showroom.slug}` },
  ]
  const phone = showroom.phones?.[0] || site.phone
  const hours = showroom.hours || site.hours
  const faqs = showroomFaqs(showroom, locationObj)
  const whatsappHref = waLink(
    showroom.whatsapp || site.whatsappNumber,
    `Hi Gracewood Industry, I'd like to plan a factory visit or board drop-off at the Nagercoil factory.`,
  )

  return (
    <>
      <JsonLd
        id="showroom-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          localBusinessSchema(showroom, site),
          ...(faqs.length ? [faqSchema(faqs.map((f) => ({ question: f.question, answer: String(f.answer || '') })))] : []),
        ]}
      />

      <PageHero
        ratio="city"
        title={
          <>
            <span className="border-b-2 border-white">Factory &amp; Pickup Point</span>{' '}
            <em>Chettikulam, Nagercoil</em>
          </>
        }
        image={showroom.coverImage}
      />

      {/* Working-floor intro + gallery + NAP facts */}
      <section className="bg-white pb-[22px] pt-[36px] min-[992px]:pb-[30px] min-[992px]:pt-[66px]">
        <div className="container-page">
          <DlHeading bold className="mb-[16px] min-[992px]:mb-[26px]">
            A working CNC floor, not a furniture showroom.
          </DlHeading>
          <p className="mx-auto mb-[24px] max-w-[1320px] text-justify font-display text-[15px] leading-[22px] text-[#4a4038] min-[992px]:mb-[32px] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
            This is the Chettikulam floor where your boards are pressed, nested, banded and bored, and the counter where
            you hand over the cut list and collect labelled panels. It is a working CNC unit and pickup point, not a
            furniture display. We machine components and offer factory assembling and on-site installation at listed rates; design and finishing are not included.
          </p>

          {mediaList.length === 1 ? (
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#ece2d6]">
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
                <div key={m.id} className="relative aspect-[4/3] overflow-hidden bg-[#ece2d6]">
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
                <div
                  key={m.id}
                  className={`relative overflow-hidden bg-[#ece2d6] ${i === 0 ? 'aspect-[16/10] min-[576px]:col-span-2 min-[576px]:aspect-[16/8]' : 'aspect-[4/3]'}`}
                >
                  <SmartImage
                    media={m}
                    alt={m.alt || showroom.name}
                    label={showroom.name}
                    seed={`${showroom.slug}-${i}`}
                    sizes={i === 0 ? '(min-width: 992px) 66vw, 100vw' : '(min-width: 992px) 33vw, (min-width: 640px) 50vw, 100vw'}
                    priority={i === 0}
                  />
                </div>
              ))}
            </div>
          ) : null}

          <div className="mt-[28px] min-[992px]:mt-[38px]">
            <VisitFacts showroom={showroom} site={site} />
          </div>
        </div>
      </section>

      {/* What trade partners can see and do */}
      <section className="bg-[#f7f2e9] pb-[38px] pt-[36px] min-[992px]:pb-[66px] min-[992px]:pt-[60px]">
        <div className="container-page">
          <div className="grid items-center gap-[26px] min-[992px]:grid-cols-2 min-[992px]:gap-[52px]">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ece2d6]">
              <SmartImage
                media={editorialImage}
                label={`Inside ${showroom.name}`}
                seed={`${showroom.slug}-why-visit`}
                sizes="(min-width: 992px) 50vw, 100vw"
              />
            </div>
            <div className="min-w-0">
              <DlHeading align="left" className="mb-[12px] min-[992px]:mb-[16px]">
                What you can see and do on site
              </DlHeading>
              <p className="text-left text-[15px] leading-[23px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                A visit shows you how your panels are machined. Bring your cut list, DXF or a sample board if you have one;
                our production team will walk you through nesting, labelling and the written quote.
              </p>
              <ul className="mt-5 space-y-2.5">
                {VISIT_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-[15px] leading-[22px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[25px]">
                    <span className="mt-[8px] size-[6px] shrink-0 rounded-full bg-[#5a3522]" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 rounded-[8px] border border-[#d9cdbc] bg-white/65 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6e665c]">Bring to the counter</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {BRING_POINTS.map((item) => (
                    <span key={item} className="rounded-full bg-white px-2.5 py-1 text-[12px] leading-[16px] text-[#4a4038]">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-[22px] flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link href="#visit" className="dl-btn-main btn-sweep mx-0">
                  Plan a factory visit
                </Link>
                <Link href="/gallery" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#5a3522] hover:underline min-[992px]:text-[15px]">
                  View machined gallery <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visit form */}
      <section id="visit" className="scroll-mt-[100px] bg-white pb-[34px] pt-[38px] min-[992px]:pb-[54px] min-[992px]:pt-[64px]">
        <div className="container-page grid gap-[26px] min-[992px]:grid-cols-[0.85fr_1.15fr] min-[992px]:items-center min-[992px]:gap-[50px]">
          <div className="min-w-0">
            <DlHeading align="left" className="mb-[14px] min-[992px]:mb-[18px]">
              Plan a factory visit or board drop-off
            </DlHeading>
            <p className="text-[15px] leading-[23px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
              Walk-ins are welcome for board drop-off and pickup during business hours at our Nagercoil factory. For a guided
              look at the machines or a first-article check, share your number and a preferred day. Our team will call or
              WhatsApp you to confirm the slot.
            </p>
            <p className="mt-4 flex items-start gap-2 text-[14px] leading-[24px] text-[#4a4038]/85 min-[992px]:text-[15px]">
              <Clock className="mt-1 size-4 shrink-0 text-[#5a3522]" aria-hidden="true" />
              <span className="whitespace-pre-line">{hours}</span>
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] font-medium text-[#5a3522] min-[992px]:text-[15px]">
              <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1.5 hover:underline">
                <Phone className="size-4" aria-hidden="true" /> Call {phone}
              </a>
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:underline">
                <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp us
              </a>
            </div>
          </div>
          <div className="min-w-0">
            <LeadForm
              source="contact"
              variant="compact"
              defaultCity={city}
              interestLabel={`Visit request: ${showroom.name}`}
              title="Request a factory visit slot"
              subtitle={`Share your number and we’ll call or WhatsApp you within ${leadSettings.responseSlaMinutes || 5} minutes during business hours to confirm a visit slot.`}
              submitLabel="Request visit slot"
              slaMinutes={leadSettings.responseSlaMinutes || 5}
              phone={site.phone}
              phoneE164={site.phoneE164}
              whatsappNumber={site.whatsappNumber}
              turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
              className="rounded-[2px] border-[#e4d9cb] shadow-[0_2px_25px_rgba(0,0,0,0.07)]"
            />
          </div>
        </div>
      </section>

      <DirectionsPanel showroom={showroom} site={site} heading="Directions, hours & pickup" />

      {/* FAQ */}
      <section className="border-t border-[#f0e9de] bg-white pb-[34px] pt-[32px] min-[992px]:pb-[46px] min-[992px]:pt-[46px]">
        <div className="container-page">
          <NumberedFaq title="Visit, pickup & drop-off FAQ" name={`showroom-faq-${showroom.slug}`} items={faqs} />
        </div>
      </section>

      {/* Service-area strip + closing CTA */}
      <section className="bg-[#f7f2e9] pb-[30px] pt-[18px] min-[992px]:pb-[46px]">
        <div className="container-page">
          <div className="flex flex-col gap-4 border-t border-[#d9cdbc] pt-6 min-[992px]:flex-row min-[992px]:items-center min-[992px]:justify-between">
            <p className="max-w-4xl text-[14px] leading-[23px] text-[#4a4038] min-[992px]:text-[15px] min-[992px]:leading-[25px]">
              Coming from outside Nagercoil? Pickup stays at Chettikulam. Delivery/Porter is arranged to Kanyakumari district
              and Tirunelveli at actuals. These are service areas, not branches.
            </p>
            <Link
              href="/locations#service-areas"
              className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-medium text-[#5a3522] hover:underline min-[992px]:text-[15px]"
            >
              See pickup &amp; service areas <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-evergreen py-[42px] text-white min-[992px]:py-[58px]">
        <div className="container-page flex flex-col gap-6 min-[992px]:flex-row min-[992px]:items-center min-[992px]:justify-between min-[992px]:gap-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-[24px] font-medium leading-[29px] text-white min-[992px]:text-[32px] min-[992px]:leading-[37px]">
              Have a cut list ready? Send it before you visit.
            </h2>
            <p className="mt-3 text-[15px] leading-[24px] text-white/80 min-[992px]:text-[16px] min-[992px]:leading-[26px]">
              Share your sheet count, material and edge-tape details for a nesting review and written quote, then collect
              the labelled batch at Chettikulam or arrange delivery/Porter at actuals.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/contact#enquiry"
              className="inline-flex h-[45px] items-center justify-center rounded-[8px] bg-white px-5 text-[13px] font-medium text-[#5a3522] transition-colors hover:bg-[#f7f2e9]"
            >
              Send your cut list
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[45px] items-center justify-center gap-2 rounded-[8px] bg-whatsapp px-5 text-[13px] font-medium text-white"
            >
              <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp your DXF
            </a>
          </div>
        </div>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
