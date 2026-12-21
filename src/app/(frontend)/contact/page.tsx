import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import { VisitFacts } from '@/components/locations/SingleBranchSections'
import { MosaicGallery } from '@/components/locations/MosaicGallery'
import { NumberedFaq } from '@/components/locations/NumberedFaq'
import { DlHeading, MapLink } from '@/components/locations/typography'
import { JsonLd } from '@/components/seo/JsonLd'
import { getFAQs, getGalleryAlbums, getLeadSettings, getPackageBySlug, getShowrooms, getSiteSettings, one } from '@/lib/data'
import { formatINR, waLink } from '@/lib/format'
import type { Media } from '@/lib/types'
import { breadcrumbSchema, buildMetadata, faqSchema } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Contact Gracewood Industry: Send Your Cut List or Visit the Factory',
    description:
      'Talk to our job-work team in Chettikulam, Nagercoil. Call +91 63740 43346, WhatsApp your cut list, email us, or plan a factory visit and pickup. We reply within 5 minutes during business hours.',
    path: '/contact',
  })
}

type Props = { searchParams: Promise<{ package?: string; product?: string; service?: string }> }

export default async function ContactPage({ searchParams }: Props) {
  const sp = await searchParams
  const [site, leadSettings, faqs, showrooms, albums] = await Promise.all([
    getSiteSettings(),
    getLeadSettings(),
    getFAQs(),
    getShowrooms(),
    getGalleryAlbums(),
  ])
  const pkg = sp.package ? await getPackageBySlug(sp.package) : null
  const showroom = showrooms[0]
  const generalFaqs = faqs.slice(0, 6)
  const interest = pkg
    ? `${pkg.title} (${pkg.bhk}): From ${formatINR(pkg.offerPrice)}/sheet`
    : sp.product
      ? `Product: ${sp.product}`
      : sp.service
        ? `Service: ${sp.service}`
        : undefined

  const interiorAlbum = albums.find((a) => a.albumType !== 'factory') || albums[0]
  const heroImage =
    one(interiorAlbum?.images?.[0]?.image) ||
    one(interiorAlbum?.cover) ||
    one(albums.find((a) => a.albumType === 'factory')?.cover) ||
    null

  const introCopy = `Gracewood Industry is a trade-only CNC job-work and panel-processing partner in Chettikulam, Nagercoil. Bring your cut list, DXF/DWG file or drawings and we run them through CNC cutting and nesting, cold press lamination, edge banding and side boring, then return labelled panels for your team to assemble. We work with carpenters, kitchen and wardrobe studios, interior designers, furniture makers and fit-out contractors across Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram (Kerala). Pickup is at our Chettikulam factory, with delivery or Porter arranged at actuals. Bring your own boards, laminate and edge tape, or ask us to quote material separately. Call or WhatsApp us at ${site.phone}, email ${site.email}, or scroll down for our single factory address, pickup details and job-work FAQ. Walk-ins are welcome at our Nagercoil factory and pickup point during business hours.`

  return (
    <>
      <JsonLd
        id="contact-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]),
          ...(generalFaqs.length ? [faqSchema(generalFaqs)] : []),
        ]}
      />
      <PageHero
        ratio="contact"
        title={
          <>
            <span className="border-b-2 border-white">Send your cut list</span>{' '}
            <em>or stop by the factory</em>
          </>
        }
        image={heroImage as Media | null}
      />

      {/* Intro */}
      <section className="bg-white pb-[42px] pt-[35px] min-[992px]:pb-[82px] min-[992px]:pt-[62px]">
        <div className="container-page">
          <DlHeading bold className="mx-auto mb-[25px] max-w-4xl min-[992px]:mb-[38px]">
            CNC Job-Work &amp; Panel Processing in Nagercoil
          </DlHeading>
          <p className="mx-auto max-w-[1320px] text-justify font-display text-[15px] leading-[22px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
            {introCopy}
          </p>
          {showroom ? (
            <div className="mt-[26px] min-[992px]:mt-[36px]">
              <VisitFacts showroom={showroom} site={site} />
            </div>
          ) : null}
        </div>
      </section>

      {/* Enquiry form + direct contact cards */}
      <section id="enquiry" className="bg-white pb-[45px] pt-[42px] min-[992px]:pb-[74px] min-[992px]:pt-[68px]">
        <div className="container-page">
          <DlHeading className="mb-[12px]">Contact Our Job-Work Team</DlHeading>
          <p className="mx-auto mb-[28px] max-w-2xl text-center text-[15px] leading-[22px] text-[#4a4038] min-[992px]:mb-[42px] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
            Share your sheet count, materials and job location, and our team will call you with next steps for your quote. No spam, ever.
          </p>

          <div className="grid gap-[26px] min-[992px]:grid-cols-[1.05fr_0.95fr] min-[992px]:items-start min-[992px]:gap-[40px]">
            <LeadForm
              id="contact-form"
              className="rounded-[2px] border-[#e4d9cb] shadow-[0_2px_25px_rgba(0,0,0,0.07)]"
              source={pkg ? 'package_enquiry' : 'free_estimate'}
              packageInterest={pkg?.id}
              interestLabel={interest}
              defaultBhk={pkg?.bhk}
              defaultCity="Nagercoil"
              title={pkg ? `Get the ${pkg.title} job-work quote` : 'Send your cut list for a quote'}
              subtitle="Share your sheet count, materials and timeline so our job-work team can prepare a written quote."
              submitLabel={pkg ? 'Get my exact quote' : 'Request a job-work quote'}
              slaMinutes={leadSettings.responseSlaMinutes || 5}
              phone={site.phone}
              phoneE164={site.phoneE164}
              whatsappNumber={site.whatsappNumber}
              turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
            />

            <div className="min-w-0 space-y-[18px]">
              <div className="border border-[#e4d9cb] bg-white p-6 min-[992px]:p-7">
                <h3 className="font-display text-[22px] font-medium leading-[1.1] text-[#241c16]">Reach us directly</h3>
                <ul className="mt-5 space-y-4 text-[15px] leading-[24px] text-[#4a4038]">
                  <li className="flex items-start gap-3">
                    <Phone className="mt-0.5 size-5 shrink-0 text-[#1f3d30]" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#6e665c]">Call</p>
                      <a href={`tel:${site.phoneE164}`} className="font-medium text-[#241c16] hover:text-[#1f3d30]">
                        {site.phone}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <MessageCircle className="mt-0.5 size-5 shrink-0 text-whatsapp" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#6e665c]">WhatsApp</p>
                      <a
                        href={waLink(site.whatsappNumber, site.whatsappMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#241c16] hover:text-[#1f3d30]"
                      >
                        WhatsApp your cut list →
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Mail className="mt-0.5 size-5 shrink-0 text-[#1f3d30]" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#6e665c]">Email</p>
                      <a href={`mailto:${site.email}`} className="break-all font-medium text-[#241c16] hover:text-[#1f3d30]">
                        {site.email}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Clock className="mt-0.5 size-5 shrink-0 text-[#1f3d30]" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#6e665c]">Hours</p>
                      <p className="text-[#241c16]">{site.hours}</p>
                    </div>
                  </li>
                </ul>
              </div>

              {showroom ? (
                <div className="border border-[#e4d9cb] bg-[#f7f2e9] p-6 min-[992px]:p-7">
                  <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#1f3d30]">Visit the factory &amp; pickup point</p>
                  <h3 className="text-[20px] font-medium leading-[24px] text-[#241c16]">{showroom.name}</h3>
                  <p className="mt-2 text-[15px] leading-[25px] text-[#4a4038]">{showroom.address}</p>
                  <p className="mt-2 text-[15px] leading-[25px] text-[#4a4038]">
                    Call:{' '}
                    <a href={`tel:${(showroom.phones?.[0] || site.phone).replace(/[^\d+]/g, '')}`} className="hover:text-[#1f3d30]">
                      {showroom.phones?.[0] || site.phone}
                    </a>
                  </p>
                  {showroom.hours ? (
                    <p className="mt-2 whitespace-pre-line text-[14px] leading-[22px] text-[#4a4038]/80">{showroom.hours}</p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <MapLink href={showroom.mapsUrl || site.mapsUrl} />
                    <Link
                      href={`/showrooms/${showroom.slug}`}
                      className="text-[15px] font-medium text-[#1f3d30] hover:underline"
                    >
                      Factory &amp; pickup details →
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      {generalFaqs.length ? (
        <section className="bg-[#f7f2e9] pb-[45px] pt-[40px] min-[992px]:pb-[70px] min-[992px]:pt-[62px]">
          <div className="container-page">
            <NumberedFaq
              title="Job-work FAQ"
              name="contact-faq"
              items={generalFaqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))}
            />
            <p className="mx-auto mt-6 max-w-[1235px] text-[14px] leading-[22px] text-[#4a4038] min-[992px]:text-[15px]">
              Can’t find what you need? Call {site.phone} and a real person will answer during business hours, or{' '}
              <Link href="/faq" className="font-medium text-[#1f3d30] hover:underline">
                read the full FAQ
              </Link>
              .
            </p>
          </div>
        </section>
      ) : null}

      {/* Gallery mosaic CTA */}
      <MosaicGallery
        heading="Send your cut list. We’ll machine the panels."
        ctaLabel="Estimate your job-work batch"
        ctaHref="/estimate"
      />
    </>
  )
}

export const dynamic = 'force-dynamic'
