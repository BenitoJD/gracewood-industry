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
  badge: 'Get a Free Estimate',
  note: 'Own CNC factory in Nagercoil',
  href: '/estimate',
}

export function HeroSlider({ slides, autoplay = true }: { slides: HeroSlide[]; autoplay?: boolean }) {
  const items = slides.length ? slides : [FALLBACK_SLIDE]
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const activePlaying = autoplay && playing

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
    if (!activePlaying || items.length < 2) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % items.length), 2500)
    return () => window.clearInterval(id)
  }, [activePlaying, items.length])

  const active = items[index] ?? items[0]

  return (
    <section
      id="MainSlider"
      aria-roledescription="carousel"
      aria-label="Featured Gracewood interiors"
      className="hero-under-header relative isolate h-[728px] max-h-[88svh] min-h-[500px] w-full overflow-hidden bg-[#2b172c] text-white lg:h-[78vh] lg:max-h-[760px] lg:min-h-[560px]"
    >
      {items.map((s, i) => (
        <div
          key={i}
          className={cn(
            'absolute inset-0 transition-opacity duration-[600ms] ease',
            i === index ? 'z-[1] opacity-100' : 'z-0 opacity-0',
          )}
          aria-hidden={i !== index}
        >
          <div className="absolute inset-0">
            <SmartImage
              media={s.image}
              alt=""
              seed={`hero-slide-${i}`}
              sizes="100vw"
              priority={i === 0}
              className="object-cover"
            />
          </div>
        </div>
      ))}

      {/* D'LIFE hero: light directional scrim (60% black fading to transparent) */}
      <div className="absolute inset-0 z-[2] bg-gradient-to-r from-black/65 via-black/25 to-black/5" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 z-[2] h-1/2 bg-gradient-to-t from-black/55 via-black/10 to-transparent" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1140px] items-start px-5 pb-0 pt-[205px] sm:pt-[220px] lg:items-end lg:px-0 lg:pb-[145px] lg:pt-0">
        <div key={index} className="hero-content-in w-full max-w-[800px]">
          <h1 className="text-[34px] font-semibold leading-[1.12] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] sm:text-[44px] lg:text-[56px] lg:leading-[1.14] xl:text-[60px] xl:leading-[1.16]">
            {active.title}
          </h1>
          {active.badge ? (
            <div className="mt-5">
              <Link
                href={active.href}
                className="inline-flex max-w-full items-center justify-center rounded-[8px] bg-[#fcc524] px-4 py-2 text-center text-[17px] font-medium leading-tight text-black shadow-[0_4px_16px_rgba(0,0,0,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ffd449] sm:px-5 sm:py-2.5 sm:text-[21px] lg:text-[24px]"
              >
                {active.badge}
              </Link>
              {active.note ? <p className="mt-2 text-[11px] text-white/85 sm:text-[12px]">{active.note}</p> : null}
            </div>
          ) : null}
        </div>
      </div>

      {items.length > 1 ? (
        <>
          <div className="absolute inset-x-0 bottom-[50px] z-20 hidden items-center justify-center gap-[22px] min-[576px]:flex">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
                className={cn(
                  'size-[10px] rounded-full border-0 p-0 transition-colors duration-300',
                  i === index ? 'bg-[#814882]' : 'bg-white hover:bg-white/80',
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={activePlaying ? 'Pause slideshow' : 'Play slideshow'}
            className="absolute bottom-[42px] right-5 z-20 hidden size-9 place-items-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-colors hover:bg-black/55 min-[576px]:grid"
          >
            {activePlaying ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
          </button>
        </>
      ) : null}
    </section>
  )
}
