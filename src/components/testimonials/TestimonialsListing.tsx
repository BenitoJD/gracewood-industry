'use client'

import { useState } from 'react'
import { cn } from '@/lib/format'
import { TestimonialCard, type TestimonialView } from './TestimonialCard'
import styles from './Testimonials.module.css'

/**
 * D'LIFE-style progressive listing: first 8 cards on desktop / 4 on mobile,
 * "+2" on every Load More click. The responsive split is CSS-driven and
 * hydration-safe: SSR renders the desktop batch with cards 5+ hidden below 992px,
 * so mobile never flashes 8 cards before collapsing to 4.
 */
export function TestimonialsListing({ testimonials }: { testimonials: TestimonialView[] }) {
  const [desktopVisible, setDesktopVisible] = useState(8)
  const [mobileVisible, setMobileVisible] = useState(4)
  const [animateFrom, setAnimateFrom] = useState<number | null>(null)

  const total = testimonials.length
  const shown = testimonials.slice(0, Math.max(desktopVisible, mobileVisible))
  const hasMoreMobile = mobileVisible < total
  const hasMoreDesktop = desktopVisible < total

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
      <div className="rounded-card border border-dashed border-[#e2e2e2] bg-white p-10 text-center">
        <p className="font-display text-2xl text-ink">Reviews coming soon</p>
        <p className="mt-2 text-body">We’re collecting reviews from our recent clients: check back shortly.</p>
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
                ? 'hidden min-[992px]:block'
                : visibleMobile
                  ? 'min-[992px]:hidden'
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
      </div>

      {hasMoreMobile ? (
        <div className="mt-[25px] flex justify-center min-[992px]:hidden">
          <LoadMoreButton onClick={() => loadMore('mobile')} />
        </div>
      ) : null}
      {hasMoreDesktop ? (
        <div className="mt-[25px] hidden justify-center min-[992px]:mt-[45px] min-[992px]:flex min-[1200px]:mt-[55px]">
          <LoadMoreButton onClick={() => loadMore('desktop')} />
        </div>
      ) : null}
    </div>
  )
}

function LoadMoreButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-controls="testimonials-listing"
      className="group inline-flex items-center justify-center gap-[7px] bg-transparent p-0 text-[15px] leading-none text-[#814882] transition-colors duration-300 hover:text-[#fcc524] min-[992px]:text-[16px] min-[1200px]:text-[18px] min-[1441px]:text-[20px]"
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
