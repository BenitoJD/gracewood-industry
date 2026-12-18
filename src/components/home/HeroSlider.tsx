'use client'

import { Pause, Play } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { SmartImage } from '@/components/ui/SmartImage'
import { cn } from '@/lib/format'
import type { Media } from '@/lib/types'

export type HeroSlide = {
  image: Media | null
  title: string
  badge?: string | null
  note?: string | null
  href: string
}

const FALLBACK_SLIDE: HeroSlide = {
  image: null,
  title: 'Factory-made interiors, built to fit your home.',
  badge: 'Free Estimate in Under a Minute',
  note: 'Own CNC factory in Nagercoil',
  href: '/estimate',
}

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const items = slides.length ? slides : [FALLBACK_SLIDE]
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pauseIfReduced = () => {
      if (mq.matches) setPlaying(false)
    }
    const initial = window.setTimeout(pauseIfReduced, 0)
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setPlaying(false)
    }
    mq.addEventListener('change', onChange)
    return () => {
      window.clearTimeout(initial)
      mq.removeEventListener('change', onChange)
    }
  }, [])

  useEffect(() => {
    if (!playing || items.length < 2) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % items.length), 5200)
    return () => window.clearInterval(id)
  }, [playing, items.length])

  const active = items[index] ?? items[0]

  return (
    <section
      id="MainSlider"
      aria-roledescription="carousel"
      aria-label="Featured Gracewood interiors"
      className="hero-under-header relative isolate h-[90svh] min-h-[500px] max-h-[760px] w-full overflow-hidden bg-[#2b172c] text-white lg:h-[78vh] lg:min-h-[560px] lg:max-h-[720px]"
    >
      {items.map((s, i) => (
        <div
          key={i}
          className={cn(
            'absolute inset-0 transition-opacity duration-[1200ms] ease-out',
            i === index ? 'opacity-100' : 'opacity-0',
          )}
          aria-hidden={i !== index}
        >
          <SmartImage
            media={s.image}
            alt=""
            seed={`hero-slide-${i}`}
            sizes="100vw"
            priority={i === 0}
            className="object-cover"
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/10" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/65 via-black/10 to-transparent" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1140px] items-end px-5 pb-[86px] sm:pb-[100px] lg:items-center lg:px-0 lg:pb-0">
        <div className="w-full max-w-[800px] lg:-mt-6">
          <h1 className="text-[34px] font-bold leading-[1.12] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] sm:text-[44px] lg:text-[56px] lg:leading-[1.14] xl:text-[60px] xl:leading-[1.16]">
            {active.title}
          </h1>
          {active.badge ? (
            <div className="mt-5">
              <Link
                href={active.href}
                className="inline-flex max-w-full items-center justify-center rounded-[8px] bg-[#fcc524] px-4 py-2 text-[17px] font-medium leading-tight text-black shadow-[0_4px_16px_rgba(0,0,0,0.18)] transition-colors hover:bg-[#ffd449] sm:px-5 sm:py-2.5 sm:text-[21px] lg:text-[24px]"
              >
                {active.badge}
              </Link>
              {active.note ? <p className="mt-2 text-[11px] text-white/85 sm:text-[12px]">{active.note}</p> : null}
            </div>
          ) : null}
        </div>
      </div>

      {items.length > 1 ? (
        <div className="absolute inset-x-0 bottom-[34px] z-20 flex items-center justify-center gap-4 sm:bottom-[46px]">
          <div className="flex items-center gap-[18px]">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
                className={cn(
                  'size-[10px] rounded-full border-0 p-0 transition-colors',
                  i === index ? 'bg-[#814882]' : 'bg-white hover:bg-white/80',
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            className="grid size-8 place-items-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/55"
          >
            {playing ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
          </button>
        </div>
      ) : null}
    </section>
  )
}
