'use client'

import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/format'

export type TestimonialItem = {
  id: number
  slug: string
  name: string
  initials: string
  photoUrl: string | null
  quote: string
}

/**
 * D'LIFE customerSlider: 2 / 3 / 4 / 5 / 6 items per view (575 / 992 / 1200 / 1551),
 * 3500ms autoplay, looping + dots (ceil(items / perView) pages).
 */
function metricsFor(width: number) {
  if (width >= 1551) return { perView: 6, gap: 20 }
  if (width >= 1200) return { perView: 5, gap: 20 }
  if (width >= 992) return { perView: 4, gap: 15 }
  if (width >= 575) return { perView: 3, gap: 15 }
  return { perView: 2, gap: 10 }
}

function cleanQuote(quote: string) {
  return quote.replace(/^[\s"'“”‘’]+|[\s"'“”‘’]+$/g, '')
}

function QuoteMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M7.3 5.8C4.4 7.4 2.7 10.1 2.7 13.3c0 2.8 1.9 4.8 4.4 4.8 2.2 0 3.9-1.7 3.9-3.9 0-2.1-1.5-3.7-3.5-3.7-.4 0-.9.1-1.1.2.3-1.1 1.8-2.6 3.4-3.4L7.3 5.8Zm9.4 0c-2.8 1.6-4.5 4.3-4.5 7.5 0 2.8 1.9 4.8 4.4 4.8 2.2 0 3.9-1.7 3.9-3.9 0-2.1-1.5-3.7-3.5-3.7-.4 0-.9.1-1.1.2.3-1.1 1.8-2.6 3.4-3.4l-2.6-1.5Z" />
    </svg>
  )
}

export function TestimonialCarousel({ items }: { items: TestimonialItem[] }) {
  // Mobile-first default (2-up) avoids the old 6-up -> 2-up hydration collapse on phones.
  const [{ perView, gap }, setMetrics] = useState({ perView: 2, gap: 10 })
  const [page, setPage] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [paused, setPaused] = useState(false)
  const touchX = useRef<number | null>(null)

  useEffect(() => {
    const update = () => {
      const next = metricsFor(window.innerWidth)
      setMetrics(next)
      const nextView = Math.min(next.perView, items.length || 1)
      const nextPages = Math.max(1, Math.ceil(items.length / nextView))
      setPage((p) => Math.min(p, nextPages - 1))
    }
    const id = window.setTimeout(update, 0)
    window.addEventListener('resize', update)
    return () => {
      window.clearTimeout(id)
      window.removeEventListener('resize', update)
    }
  }, [items.length])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (mq.matches) setPlaying(false)
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const view = Math.min(perView, items.length || 1)
  const pages = Math.max(1, Math.ceil(items.length / view))
  const safePage = Math.min(page, pages - 1)
  // Spread items evenly across pages so the last page never leaves a sparse row of orphans
  // (e.g. 12 reviews at 5 per view become 4 + 4 + 4 instead of 5 + 5 + 2).
  const baseSize = Math.floor(items.length / pages)
  const remainder = items.length % pages
  const pageRanges = Array.from({ length: pages }, (_, p) => {
    const start = p * baseSize + Math.min(p, remainder)
    const size = baseSize + (p < remainder ? 1 : 0)
    return { start, end: start + size }
  })

  useEffect(() => {
    if (!playing || paused || pages <= 1) return
    const id = window.setInterval(() => setPage((p) => (Math.min(p, pages - 1) + 1) % pages), 3500)
    return () => window.clearInterval(id)
  }, [playing, paused, pages])

  if (!items.length) return null

  const go = (delta: number) => setPage((p) => (p + delta + pages) % pages)

  const card = (t: TestimonialItem) => (
    <Link href={`/testimonials/${t.slug}`} className="group flex h-full flex-col items-center pb-[19px] text-center min-[575px]:pb-0">
      <div className="relative mb-[10px] min-[768px]:mb-[15px] min-[992px]:mb-[20px]">
        <div className="flex size-[132px] items-center justify-center overflow-hidden rounded-full border-[7px] border-white bg-white shadow-[0_3px_20px_rgba(0,0,0,0.1)] min-[768px]:size-[145px] min-[992px]:size-[174px]">
          {t.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={t.photoUrl}
              alt={t.name}
              className="size-full rounded-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.08]"
              loading="lazy"
            />
          ) : (
            <span className="flex size-full items-center justify-center rounded-full bg-[#f3f3f3] font-display text-[32px] font-medium leading-none text-[#4a4038] transition-transform duration-500 ease-out group-hover:scale-[1.08]">
              {t.initials}
            </span>
          )}
        </div>
        <span
          className="absolute bottom-[7px] right-[7px] z-[3] grid size-[28px] place-items-center rounded-full bg-[#5a3522] text-white min-[575px]:size-[32px] min-[768px]:size-[36px] min-[992px]:size-[40px]"
          aria-hidden="true"
        >
          <QuoteMark className="w-[13px] min-[575px]:w-[15px] min-[768px]:w-[17px] min-[992px]:w-[19px]" />
        </span>
      </div>
      <p className="mb-[5px] text-[16px] font-normal leading-[normal] text-[#5a3522] min-[575px]:mb-[6px] min-[575px]:text-[17px] min-[768px]:mb-[7px] min-[768px]:text-[18px] min-[992px]:mb-[8px] min-[992px]:text-[20px]">
        {t.name}
      </p>
      <p className="line-clamp-2 text-[13px] font-normal leading-[normal] text-[#4a4038] min-[575px]:text-[14px] min-[992px]:text-[15px]">
        {cleanQuote(t.quote)}
      </p>
    </Link>
  )

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null
        setPaused(true)
      }}
      onTouchEnd={(e) => {
        const start = touchX.current
        const end = e.changedTouches[0]?.clientX ?? null
        if (start !== null && end !== null && Math.abs(end - start) > 40) {
          go(end < start ? 1 : -1)
        }
        touchX.current = null
        setPaused(false)
      }}
    >
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translate3d(-${safePage * 100}%, 0, 0)` }}
        >
          {pageRanges.map(({ start, end }, p) => {
            const pageItems = items.slice(start, end)
            return (
              <div key={p} className="flex w-full shrink-0 justify-center" style={{ gap }}>
                {pageItems.map((t) => (
                  <div
                    key={`${p}-${t.id}`}
                    style={{ flex: `0 0 calc((100% - ${(view - 1) * gap}px) / ${view})`, minWidth: 0 }}
                  >
                    {card(t)}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-[30px] flex items-center justify-center gap-[28px] min-[575px]:mt-[40px] min-[575px]:gap-[40px] min-[992px]:mt-[50px] min-[992px]:gap-[50px]">
        {Array.from({ length: pages }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setPage(i)}
            aria-label={`Go to testimonial group ${i + 1}`}
            aria-current={i === safePage ? 'true' : undefined}
            className={cn(
              'relative size-[7px] rounded-full border-0 p-0 transition-colors duration-300 after:absolute after:-inset-[8px] after:content-[""] min-[575px]:size-[8px] min-[992px]:size-[10px]',
              i === safePage ? 'bg-[#5a3522]' : 'bg-[#dbdbdb] hover:bg-[#5a3522]/50',
            )}
          />
        ))}
      </div>
    </div>
  )
}
