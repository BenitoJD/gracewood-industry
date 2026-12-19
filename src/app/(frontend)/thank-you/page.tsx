import type { Metadata } from 'next'
import { Container } from '@/components/ui/Section'
import { getSiteSettings } from '@/lib/data'
import { waLink } from '@/lib/format'
import { absoluteUrl } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Thank you, we’ve received your enquiry',
  description: 'Your enquiry has been received by Gracewood Industry.',
  robots: { index: false, follow: false },
  alternates: { canonical: absoluteUrl('/thank-you') },
}

export default async function ThankYouPage() {
  const site = await getSiteSettings()
  const waHref = waLink(site.whatsappNumber, 'Hi Gracewood Industry, I just submitted an enquiry on your website.')

  // Site hours are stored as "Mon–Sat · 9:00 AM – 7:00 PM": present them D'LIFE-style as time IST (days).
  const [daysPart, timePart] = site.hours.split('·').map((s) => s.trim())
  const hoursLine = timePart ? `${timePart} IST (${daysPart})` : site.hours

  return (
    <div className="bg-[#f8f8f8] min-[992px]:mt-10">
      <section className="pb-[70px] pt-[18px] min-[576px]:pb-20 min-[576px]:pt-[45px] min-[992px]:pb-[90px] min-[992px]:pt-[75px]">
        <Container>
          <div className="mx-auto w-full max-w-[520px] bg-white px-[30px] pb-[105px] pt-[75px] text-center shadow-[0_20px_30px_rgba(0,0,0,0.08)] min-[576px]:px-[38px] min-[576px]:pb-[120px] min-[576px]:pt-[79px] min-[992px]:px-[46px] min-[992px]:pb-[132px] min-[992px]:pt-[84px]">
            {/* Outlined circle + purple tick */}
            <span
              className="mx-auto mb-[25px] flex size-[78px] items-center justify-center rounded-full border border-[#d1d1d1]"
              aria-hidden="true"
            >
              <svg width="36" height="24" viewBox="0 0 36 24" fill="none">
                <path
                  d="M2.5 12.5 12.5 22 33.5 2.5"
                  stroke="#814882"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <h1 className="sr-only">Thank you: your enquiry has been submitted</h1>
            <h3 className="mb-[20px] text-[24px] font-bold uppercase leading-[24px] text-[#2c2a31] min-[576px]:mb-4 min-[576px]:text-[26px] min-[576px]:leading-[1.2] min-[992px]:text-[28px] min-[992px]:leading-[33.6px] min-[1441px]:text-[30px]">
              Thank you
            </h3>
            <h5 className="mb-[15px] text-[18px] font-normal leading-[18px] text-[#51545a] min-[576px]:leading-[24px] min-[992px]:text-[20px] min-[992px]:leading-[24px] min-[1441px]:text-[22px]">
              Your enquiry has been submitted
            </h5>

            {/* Copy + dashed divider */}
            <div className="relative pb-[35px] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[repeating-linear-gradient(90deg,#c9c9c9_0_6px,transparent_6px_12px)] after:content-['']">
              <p className="m-0 text-center text-[14px] leading-[22px] text-[#51545a] min-[576px]:leading-[26px]">
                Our team will contact you within 5 minutes during business hours.
                <br />
                If you wish to contact us immediately, please call us on
                <br />
                <a
                  href={`tel:${site.phoneE164}`}
                  className="whitespace-nowrap text-[#814882] underline underline-offset-2 transition-colors duration-300 hover:text-[#fcc524]"
                >
                  {site.phone}
                </a>{' '}
                or{' '}
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#814882] transition-colors duration-300 hover:text-[#fcc524]"
                >
                  WhatsApp us
                </a>
                .
              </p>
            </div>

            {/* Availability block */}
            <div className="mt-10 min-[576px]:mt-[35px] min-[992px]:mt-[30px]">
              <h3 className="mb-[15px] text-center text-[20px] font-medium uppercase leading-[24px] text-[#814882] min-[992px]:mb-5 min-[992px]:text-[22px] min-[992px]:leading-[33.6px] min-[1441px]:text-[24px]">
                We are available from
              </h3>
              <ul className="space-y-1 text-center text-[16px] font-medium leading-[normal] text-[#4c4c4c] min-[576px]:text-[17px] min-[992px]:text-[18px]">
                <li>{hoursLine}</li>
                <li>Closed on Sundays</li>
              </ul>
            </div>
          </div>
        </Container>
      </section>
    </div>
  )
}
