import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import { BranchDirectory } from '@/components/locations/BranchDirectory'
import { buildBranchEntries } from '@/components/locations/directoryData'
import { MosaicGallery } from '@/components/locations/MosaicGallery'
import { NumberedFaq } from '@/components/locations/NumberedFaq'
import { DlHeading, MapLink } from '@/components/locations/typography'
import { JsonLd } from '@/components/seo/JsonLd'
import { getFAQs, getGalleryAlbums, getLeadSettings, getLocations, getPackageBySlug, getShowrooms, getSiteSettings, one } from '@/lib/data'
import { formatLakh, waLink } from '@/lib/format'
import type { Media } from '@/lib/types'
import { breadcrumbSchema, buildMetadata, faqSchema } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Contact Us: Free Consultation & Site Visit',
    description:
      'Talk to a Gracewood design consultant. Call +91 63740 43346, WhatsApp us, or request a callback. We reply within 5 minutes during business hours.',
    path: '/contact',
  })
}

type Props = { searchParams: Promise<{ package?: string; product?: string; service?: string }> }

export default async function ContactPage({ searchParams }: Props) {
  const sp = await searchParams
  const [site, leadSettings, faqs, showrooms, locations, albums] = await Promise.all([
    getSiteSettings(),
    getLeadSettings(),
    getFAQs(),
    getShowrooms(),
    getLocations(),
    getGalleryAlbums(),
  ])
  const pkg = sp.package ? await getPackageBySlug(sp.package) : null
  const showroom = showrooms[0]
  const generalFaqs = faqs.slice(0, 6)
  const interest = pkg ? `${pkg.title} (${pkg.bhk}): ${formatLakh(pkg.offerPrice)}` : sp.product ? `Product: ${sp.product}` : sp.service ? `Service: ${sp.service}` : undefined

  const interiorAlbum = albums.find((a) => a.albumType !== 'factory') || albums[0]
  const heroImage =
    one(interiorAlbum?.images?.[0]?.image) ||
    one(interiorAlbum?.cover) ||
    one(albums.find((a) => a.albumType === 'factory')?.cover) ||
    null

  const branches = buildBranchEntries({
    locations,
    showrooms,
    sitePhone: site.phone,
    sitePhoneE164: site.phoneE164,
    siteMapsUrl: site.mapsUrl,
    siteHours: site.hours,
  })

  const introCopy = `Gracewood Industry designs, manufactures and installs custom home interiors from our own factory and experience centre in Chettikulam, Nagercoil. Whether you are planning a modular kitchen, fitted wardrobes, a pooja unit or a complete home interior package, our designers, CNC machines and installation crew are all under one roof. We serve homes across Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram. Call or WhatsApp us at ${site.phone}, email ${site.email}, or scroll down to find the branch or service area nearest to you. Walk-ins are welcome at our Nagercoil experience centre during business hours.`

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
            <span className="border-b-2 border-white">Let’s Talk About</span>{' '}
            <em>Your Dream Home</em>
          </>
        }
        image={heroImage as Media | null}
      />

      {/* Intro */}
      <section className="bg-white pb-[42px] pt-[35px] min-[992px]:pb-[82px] min-[992px]:pt-[62px]">
        <div className="container-page">
          <DlHeading bold className="mx-auto mb-[25px] max-w-4xl min-[992px]:mb-[38px]">
            Contact The Best Home Interior Designers
          </DlHeading>
          <p className="mx-auto max-w-[1320px] text-justify font-display text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
            {introCopy}
          </p>
        </div>
      </section>

      {/* State tabs + branch cards (desktop) / accordion (mobile) */}
      <BranchDirectory branches={branches} />

      {/* Enquiry form + direct contact cards */}
      <section id="enquiry" className="bg-white pb-[45px] pt-[42px] min-[992px]:pb-[74px] min-[992px]:pt-[68px]">
        <div className="container-page">
          <DlHeading className="mb-[12px]">Contact Our Interior Design Team</DlHeading>
          <p className="mx-auto mb-[28px] max-w-2xl text-center text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:mb-[42px] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
            Share a few details about your rooms and our team will call you with next steps. No spam, ever.
          </p>

          <div className="grid gap-[26px] min-[992px]:grid-cols-[1.05fr_0.95fr] min-[992px]:items-start min-[992px]:gap-[40px]">
            <LeadForm
              id="contact-form"
              className="rounded-[2px] border-[#e2e2e2] shadow-[0_2px_25px_rgba(0,0,0,0.07)]"
              source={pkg ? 'package_enquiry' : 'free_estimate'}
              packageInterest={pkg?.id}
              interestLabel={interest}
              defaultBhk={pkg?.bhk}
              defaultCity={sp.package ? 'Nagercoil' : ''}
              title={pkg ? `Get the ${pkg.title} package: exact quote` : 'Tell us about your project'}
              subtitle="A few quick questions so we can connect you with the right designer."
              submitLabel={pkg ? 'Get my exact quote' : 'Get my free estimate'}
              slaMinutes={leadSettings.responseSlaMinutes || 5}
              phone={site.phone}
              phoneE164={site.phoneE164}
              whatsappNumber={site.whatsappNumber}
              turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
            />

            <div className="min-w-0 space-y-[18px]">
              <div className="border border-[#e2e2e2] bg-white p-6 min-[992px]:p-7">
                <h3 className="font-display text-[22px] font-medium leading-[1.1] text-[#292929]">Reach us directly</h3>
                <ul className="mt-5 space-y-4 text-[15px] leading-[24px] text-[#4c4c4c]">
                  <li className="flex items-start gap-3">
                    <Phone className="mt-0.5 size-5 shrink-0 text-[#814882]" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#818285]">Call</p>
                      <a href={`tel:${site.phoneE164}`} className="font-medium text-[#292929] hover:text-[#814882]">
                        {site.phone}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <MessageCircle className="mt-0.5 size-5 shrink-0 text-whatsapp" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#818285]">WhatsApp</p>
                      <a
                        href={waLink(site.whatsappNumber, site.whatsappMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#292929] hover:text-[#814882]"
                      >
                        Chat with a designer →
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Mail className="mt-0.5 size-5 shrink-0 text-[#814882]" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#818285]">Email</p>
                      <a href={`mailto:${site.email}`} className="break-all font-medium text-[#292929] hover:text-[#814882]">
                        {site.email}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Clock className="mt-0.5 size-5 shrink-0 text-[#814882]" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#818285]">Hours</p>
                      <p className="text-[#292929]">{site.hours}</p>
                    </div>
                  </li>
                </ul>
              </div>

              {showroom ? (
                <div className="border border-[#e2e2e2] bg-[#f8f8f8] p-6 min-[992px]:p-7">
                  <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#814882]">Visit us</p>
                  <h3 className="text-[20px] font-medium leading-[24px] text-[#292929]">{showroom.name}</h3>
                  <p className="mt-2 text-[15px] leading-[25px] text-[#4c4c4c]">{showroom.address}</p>
                  <p className="mt-2 text-[15px] leading-[25px] text-[#4c4c4c]">
                    Call:{' '}
                    <a href={`tel:${(showroom.phones?.[0] || site.phone).replace(/[^\d+]/g, '')}`} className="hover:text-[#814882]">
                      {showroom.phones?.[0] || site.phone}
                    </a>
                  </p>
                  {showroom.hours ? (
                    <p className="mt-2 whitespace-pre-line text-[14px] leading-[22px] text-[#4c4c4c]/80">{showroom.hours}</p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <MapLink href={showroom.mapsUrl || site.mapsUrl} />
                    <Link
                      href={`/showrooms/${showroom.slug}`}
                      className="text-[15px] font-medium text-[#814882] hover:underline"
                    >
                      Showroom details →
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
        <section className="bg-[#f8f8f8] pb-[45px] pt-[40px] min-[992px]:pb-[70px] min-[992px]:pt-[62px]">
          <div className="container-page">
            <NumberedFaq
              title="FAQ"
              name="contact-faq"
              items={generalFaqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))}
            />
            <p className="mx-auto mt-6 max-w-[1235px] text-[14px] leading-[22px] text-[#4c4c4c] min-[992px]:text-[15px]">
              Can’t find what you need? Call {site.phone} and a real person will answer during business hours, or{' '}
              <Link href="/faq" className="font-medium text-[#814882] hover:underline">
                read the full FAQ
              </Link>
              .
            </p>
          </div>
        </section>
      ) : null}

      {/* Gallery mosaic CTA */}
      <MosaicGallery ctaHref="/estimate" />
    </>
  )
}

export const dynamic = 'force-dynamic'
