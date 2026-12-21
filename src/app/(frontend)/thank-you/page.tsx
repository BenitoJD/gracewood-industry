import { ArrowRight, MessageCircle } from 'lucide-react'
import type { Metadata } from 'next'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Section'
import { getSiteSettings } from '@/lib/data'
import { waLink } from '@/lib/format'
import { absoluteUrl } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Thank you, we’ve received your enquiry',
  description: 'Your CNC job-work enquiry has been received by Gracewood Industry.',
  robots: { index: false, follow: false },
  alternates: { canonical: absoluteUrl('/thank-you') },
}

const NEXT_STEPS = [
  {
    title: 'We review your cut list',
    description: 'Our production team checks your cut list, DXF/DWG or drawing, sheet sizes, material and edge details.',
  },
  {
    title: 'We confirm scope and quote',
    description: 'We call or WhatsApp you within business hours to confirm the batch scope and share an indicative quote.',
  },
  {
    title: 'You approve and we machine',
    description: 'Once you approve the quote and schedule, we nest, cut, laminate, edge band and bore your panels.',
  },
]

/**
 * Site hours arrive either multi-line ("Mon–Sat · 9:00 AM – 7:00 PM\nSunday: By appointment")
 * or single-line ("Mon–Sat: 9:00 AM – 7:00 PM · Sunday: By appointment").
 * Present each day group as its own clean line.
 */
function formatHours(hours: string): string[] {
  const segments = hours
    .split(/\r?\n|\s*·\s*/)
    .map((segment) => segment.trim())
    .filter(Boolean)

  const lines: string[] = []
  for (const segment of segments) {
    const previous = lines[lines.length - 1]
    if (previous && !previous.includes(':') && segment.includes(':')) {
      lines[lines.length - 1] = `${previous}: ${segment}`
    } else {
      lines.push(segment)
    }
  }
  return lines.length ? lines : [hours.trim()]
}

export default async function ThankYouPage() {
  const site = await getSiteSettings()
  const waHref = waLink(site.whatsappNumber, 'Hi Gracewood Industry, I just submitted a job-work enquiry on your website.')
  const hours = formatHours(site.hours)

  return (
    <div className="bg-[#f7f2e9] min-[992px]:mt-10">
      <section className="pb-[55px] pt-[18px] min-[576px]:pb-16 min-[576px]:pt-[45px] min-[992px]:pb-[80px] min-[992px]:pt-[60px]">
        <Container>
          <div className="mx-auto w-full max-w-[520px] bg-white px-[30px] pb-[45px] pt-[55px] text-center shadow-[0_20px_30px_rgba(0,0,0,0.08)] min-[576px]:px-[38px] min-[576px]:pb-[50px] min-[576px]:pt-[60px] min-[992px]:px-[46px] min-[992px]:pb-[55px] min-[992px]:pt-[64px]">
            {/* Outlined circle + purple tick */}
            <span
              className="mx-auto mb-[25px] flex size-[78px] items-center justify-center rounded-full border border-[#d1d1d1]"
              aria-hidden="true"
            >
              <svg width="36" height="24" viewBox="0 0 36 24" fill="none">
                <path
                  d="M2.5 12.5 12.5 22 33.5 2.5"
                  stroke="#1f3d30"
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
              Your enquiry has been received
            </h5>

            {/* Copy + dashed divider */}
            <div className="relative pb-[35px] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[repeating-linear-gradient(90deg,#c9c9c9_0_6px,transparent_6px_12px)] after:content-['']">
              <p className="m-0 text-center text-[14px] leading-[22px] text-[#51545a] min-[576px]:leading-[26px]">
                Our production team will review your cut list or requirement and call you back during business hours.
                <br />
                For a faster quote, send your cut list or DXF on WhatsApp, or call us on
                <br />
                <a
                  href={`tel:${site.phoneE164}`}
                  className="whitespace-nowrap text-[#1f3d30] underline underline-offset-2 transition-colors duration-300 hover:text-[#d9a441]"
                >
                  {site.phone}
                </a>{' '}
                or{' '}
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1f3d30] transition-colors duration-300 hover:text-[#d9a441]"
                >
                  WhatsApp us
                </a>
                .
              </p>
            </div>

            {/* Availability block */}
            <div className="mt-8 min-[576px]:mt-[32px] min-[992px]:mt-[28px]">
              <h3 className="mb-[15px] text-center text-[20px] font-medium uppercase leading-[24px] text-[#1f3d30] min-[992px]:mb-5 min-[992px]:text-[22px] min-[992px]:leading-[33.6px] min-[1441px]:text-[24px]">
                We are available from
              </h3>
              <ul className="space-y-1 text-center text-[16px] font-medium leading-[normal] text-[#4a4038] min-[576px]:text-[17px] min-[992px]:text-[18px]">
                {hours.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* What happens next */}
          <div className="mx-auto mt-8 w-full max-w-[960px] min-[576px]:mt-10">
            <h2 className="mb-[18px] text-center text-[20px] font-medium uppercase leading-[24px] text-[#1f3d30] min-[992px]:mb-5 min-[992px]:text-[22px] min-[992px]:leading-[33.6px] min-[1441px]:text-[24px]">
              What happens next
            </h2>
            <ol className="grid gap-3 min-[768px]:grid-cols-3 min-[768px]:gap-4">
              {NEXT_STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="flex flex-col gap-3 bg-white p-5 text-left shadow-[0_2px_6px_rgba(0,0,0,0.12)] min-[576px]:p-6"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="grid size-9 shrink-0 place-items-center rounded-full border border-[#1f3d30]/25 font-display text-[18px] leading-none text-[#1f3d30]"
                      aria-hidden="true"
                    >
                      {index + 1}
                    </span>
                    <h3 className="text-[16px] font-medium leading-[22px] text-[#1f3d30] min-[992px]:text-[17px]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="m-0 text-[14px] leading-[22px] text-[#51545a] min-[576px]:leading-[24px]">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* Useful links */}
          <div className="mx-auto mt-7 flex w-full max-w-[960px] flex-col items-stretch justify-center gap-3 min-[576px]:mt-8 min-[576px]:flex-row min-[576px]:flex-wrap min-[576px]:items-center">
            <ButtonLink href="/contact#enquiry" variant="primary" size="md">
              Send another cut list <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/offers" variant="outline" size="md">
              Job-work packages
            </ButtonLink>
            <ButtonLink href="/gallery" variant="outline" size="md">
              Machined gallery
            </ButtonLink>
            <ButtonLink href={waHref} variant="whatsapp" size="md" external>
              <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp us
            </ButtonLink>
          </div>
        </Container>
      </section>
    </div>
  )
}
