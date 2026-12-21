'use client'

import { MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/format'
import { TestimonialCard, type TestimonialView } from './TestimonialCard'
import styles from './Testimonials.module.css'

/**
 * D'LIFE-style progressive listing: first 8 cards on desktop / 4 on mobile,
 * "+2" on every Load More click. The responsive split is CSS-driven and
 * hydration-safe: SSR renders the desktop batch with cards 5+ hidden below 1200px,
 * so mobile/tablet never flashes 8 cards before collapsing to 4.
 */
export function TestimonialsListing({
  testimonials,
  feedbackHref,
}: {
  testimonials: TestimonialView[]
  feedbackHref: string
}) {
  const [desktopVisible, setDesktopVisible] = useState(8)
  const [mobileVisible, setMobileVisible] = useState(4)
  const [animateFrom, setAnimateFrom] = useState<number | null>(null)

  const total = testimonials.length
  const shown = testimonials.slice(0, Math.max(desktopVisible, mobileVisible))
  const hasMoreMobile = mobileVisible < total
  const hasMoreDesktop = desktopVisible < total
  // The two-column desktop grid leaves the last cell blank when the final batch is odd.
  // Fill it with a compact WhatsApp feedback card so the last row stays balanced.
  // Below 1200px the grid is single-column, so no filler card is needed.
  const fillOddDesktopCell = Math.min(desktopVisible, total) % 2 === 1

  function loadMore(kind: 'mobile' | 'desktop') {
    if (kind === 'mobile') {
      if (mobileVisible >= total) return
      setAnimateFrom(mobileVisible)
      setMobileVisible((v) => Math.min(v + 2, total))
    } else {
      if (desktopVisible >= total) return
      setAnimateFrom(desktopVisible)
      setDesktopVisible((v) => Math.min(v + 2, total))
    }
  }

  if (!total) {
    return (
      <div>
        <div className="rounded-card border border-dashed border-[#e4d9cb] bg-white p-10 text-center">
          <p className="font-display text-2xl text-ink">No trade partner feedback to show yet</p>
          <p className="mt-2 text-body">We publish approved feedback from trade partners here.</p>
        </div>
        <FeedbackNote href={feedbackHref} />
      </div>
    )
  }

  return (
    <div>
      <div
        id="testimonials-listing"
        className="-mx-[6px] -my-[6px] grid grid-cols-1 min-[1200px]:-mx-2 min-[1200px]:-my-2 min-[1200px]:grid-cols-2"
      >
        {shown.map((t, i) => {
          const visibleMobile = i < mobileVisible
          const visibleDesktop = i < desktopVisible
          const displayClass =
            visibleMobile && visibleDesktop
              ? ''
              : visibleDesktop
                ? 'hidden min-[1200px]:block'
                : visibleMobile
                  ? 'min-[1200px]:hidden'
                  : 'hidden'
          return (
            <div
              key={t.id}
              className={cn(
                'p-[6px] min-[1200px]:p-2',
                displayClass,
                animateFrom !== null && i >= animateFrom ? styles.cardIn : undefined,
              )}
            >
              <TestimonialCard t={t} />
            </div>
          )
        })}
        {fillOddDesktopCell ? (
          <div
            key="feedback-cta"
            className={cn(
              'hidden p-[6px] min-[1200px]:block min-[1200px]:p-2',
              animateFrom !== null ? styles.cardIn : undefined,
            )}
          >
            <FeedbackCtaCard href={feedbackHref} />
          </div>
        ) : null}
      </div>

      {hasMoreMobile ? (
        <div className="mt-[25px] flex justify-center min-[1200px]:hidden">
          <LoadMoreButton onClick={() => loadMore('mobile')} />
        </div>
      ) : null}
      {hasMoreDesktop ? (
        <div className="mt-[25px] hidden justify-center min-[1200px]:mt-[55px] min-[1200px]:flex">
          <LoadMoreButton onClick={() => loadMore('desktop')} />
        </div>
      ) : null}

      <FeedbackNote href={feedbackHref} className={fillOddDesktopCell ? 'min-[1200px]:hidden' : undefined} />
    </div>
  )
}

function FeedbackCtaCard({ href }: { href: string }) {
  return (
    <article
      aria-label="Share your feedback on WhatsApp"
      className="flex h-full flex-col items-center justify-center bg-white p-[32px_25px] text-center shadow-[0_2px_6px_rgba(0,0,0,0.16)] min-[1200px]:p-[32px_28px] min-[1441px]:p-[38px_40px]"
    >
      <span className="grid size-[64px] shrink-0 place-items-center rounded-full bg-[#1f3d30] text-white">
        <MessageCircle className="size-7" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-display text-[21px] font-medium leading-[27px] text-[#1f3d30]">
        Share your feedback on WhatsApp
      </h3>
      <p className="mt-2 max-w-[36ch] text-[14px] leading-[22px] text-[#4a4038]">
        Ran a batch at our Chettikulam floor? Tell us how the cuts, lamination, edge banding and boring turned out.
      </p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-sweep mt-5 inline-flex h-[45px] items-center justify-center gap-2 rounded-lg bg-[#1f3d30] px-5 text-[13px] font-medium leading-[normal] text-white [--sweep-color:#3b6350]"
      >
        <MessageCircle className="size-4" aria-hidden="true" /> Message us on WhatsApp
      </a>
    </article>
  )
}

function FeedbackNote({ href, className }: { href: string; className?: string }) {
  return (
    <div
      className={cn(
        'mt-9 flex flex-col items-center justify-center gap-2 text-center text-[14px] text-[#6e665c] min-[576px]:flex-row min-[576px]:gap-3',
        className,
      )}
    >
      <span>Feedback shared with the Gracewood team by trade partners.</span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 font-medium text-[#1f3d30] transition-colors duration-300 hover:text-[#d9a441]"
      >
        <MessageCircle className="size-4" aria-hidden="true" /> Share your feedback on WhatsApp
      </a>
    </div>
  )
}

function LoadMoreButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-controls="testimonials-listing"
      className="group inline-flex min-h-[44px] items-center justify-center gap-[7px] bg-transparent px-3 text-[15px] leading-none text-[#1f3d30] transition-colors duration-300 hover:text-[#d9a441] min-[992px]:text-[16px] min-[1200px]:text-[18px] min-[1441px]:text-[20px]"
    >
      <span>Load More</span>
      <svg
        width="13"
        height="8"
        viewBox="0 0 13 8"
        fill="none"
        aria-hidden="true"
        className="mt-[2px] shrink-0 transition-transform duration-300 group-hover:translate-y-0.5"
      >
        <path d="M1 1l5.5 5.5L12 1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
