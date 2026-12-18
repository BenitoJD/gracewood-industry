'use client'

import { Pause, Play } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/format'

export type TestimonialItem = {
  id: number
  slug: string
  name: string
  initials: string
  photoUrl: string | null
  quote: string
}

/** D'LIFE customerSlider behaviour: items 2/3/4/5 across breakpoints, 3500ms autoplay, 500ms slide, looping + dots. */
function perViewFor(width: number) {
  if (width >= 1200) return 5
  if (width >= 992) return 4
  if (width >= 575) return 3
  return 2
}

export function TestimonialCarousel({ items }: { items: TestimonialItem[] }) {
  const [perView, setPerView] = useState(5)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const update = () => setPerView(perViewFor(window.innerWidth))
    const initial = window.setTimeout(update, 0)
    window.addEventListener('resize', update)
    return () => {
      window.clearTimeout(initial)
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const initial = window.setTimeout(() => {
      if (mq.matches) setPlaying(false)
    }, 0)
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setPlaying(false)
    }
    mq.addEventListener('change', onChange)
    return () => {
      window.clearTimeout(initial)
      mq.removeEventListener('change', onChange)
    }
  }, [])

  const maxIndex = Math.max(0, items.length - perView)
  const safeIndex = Math.min(index, maxIndex)

  useEffect(() => {
    if (!playing || paused || maxIndex === 0) return
    const id = window.setInterval(() => setIndex((i) => (i >= maxIndex ? 0 : i + 1)), 3500)
    return () => window.clearInterval(id)
  }, [playing, paused, maxIndex])

  if (!items.length) return null

  const card = (t: TestimonialItem) => (
    <Link href={`/testimonials/${t.slug}`} className="group flex h-full flex-col items-center text-center">
      <div className="relative">
        <div className="flex size-[128px] items-center justify-center overflow-hidden rounded-full border-[7px] border-white bg-[#f3e7f3] shadow-[0_3px_20px_rgba(0,0,0,0.12)] sm:size-[140px] lg:size-[160px] xl:size-[170px]">
          {t.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={t.photoUrl}
              alt={t.name}
              className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.08]"
              loading="lazy"
            />
          ) : (
            <span className="font-display text-[32px] font-medium text-[#814882] transition-transform duration-500 group-hover:scale-110">
              {t.initials}
            </span>
          )}
        </div>
        {/* D'LIFE-style purple quote badge on the photo ring */}
        <span className="absolute bottom-1.5 right-1.5 grid size-[36px] place-items-center rounded-full border-[3px] border-white bg-[#814882] text-white shadow-[0_3px_10px_rgba(0,0,0,0.18)] lg:size-[40px]">
          <span className="font-display text-[26px] font-bold leading-none" aria-hidden="true">
            “
          </span>
        </span>
      </div>
      <p className="mt-4 text-[15px] font-medium text-[#814882] lg:text-[16px]">{t.name}</p>
      <p className="mt-1.5 line-clamp-2 max-w-[300px] text-[13.5px] leading-relaxed text-[#4c4c4c]">“{t.quote}”</p>
    </Link>
  )

  return (
    <div
      className="relative mx-auto mt-8 max-w-[1220px] lg:mt-11"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
    >
      {maxIndex === 0 ? (
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-9">
          {items.map((t) => (
            <div key={t.id} className="w-[46%] shrink-0 sm:w-[31%] lg:w-[240px]">
              {card(t)}
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden px-1">
          <div
            className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translate3d(-${safeIndex * (100 / perView)}%, 0, 0)` }}
          >
            {items.map((t) => (
              <div key={t.id} className="shrink-0 px-2 sm:px-3" style={{ flexBasis: `${100 / perView}%` }}>
                {card(t)}
              </div>
            ))}
          </div>
        </div>
      )}

      {maxIndex > 0 ? (
        <div className="mt-7 flex items-center justify-center gap-4">
          <div className="flex items-center gap-2.5">
            {Array.from({ length: maxIndex + 1 }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to testimonial group ${i + 1}`}
                aria-current={i === safeIndex ? 'true' : undefined}
                className={cn(
                  'size-[10px] rounded-full border-0 p-0 transition-colors duration-300',
                  i === safeIndex ? 'bg-[#814882]' : 'bg-[#d0d0d0] hover:bg-[#814882]/50',
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause testimonials' : 'Play testimonials'}
            className="grid size-7 place-items-center rounded-full border border-[#d5d5d5] text-[#814882] transition-colors hover:border-[#814882]"
          >
            {playing ? <Pause className="size-3" aria-hidden="true" /> : <Play className="size-3" aria-hidden="true" />}
          </button>
        </div>
      ) : null}
    </div>
  )
}
