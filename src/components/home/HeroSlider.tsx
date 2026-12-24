'use client'

import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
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
  title: 'You design it. We machine it.',
  badge: 'Send your cut list',
  note: 'CNC job work in Nagercoil',
  href: '/contact',
}

export function HeroSlider({ slides, autoplay = true }: { slides: HeroSlide[]; autoplay?: boolean }) {
  const items = slides.length ? slides : [FALLBACK_SLIDE]
  // Only mount images for slides that are active or being warmed: rendering all slides up-front
  // made the browser eagerly download every hidden hero image (2+ MB of PNG fallbacks on the old optimizer).
  const [{ index, mounted }, setSlide] = useState<{ index: number; mounted: number[] }>({ index: 0, mounted: [0] })
  const [reduced, setReduced] = useState(false)
  const [engaged, setEngaged] = useState(false)

  const goTo = (next: number) =>
    setSlide((prev) => ({
      index: next,
      mounted: prev.mounted.includes(next) ? prev.mounted : [...prev.mounted, next],
    }))

  // Start autoplay only after the visitor interacts (scroll, tap, key press). A hidden carousel image
  // painting at 2.5s used to become the new LCP entry on slow/cold image caches.
  useEffect(() => {
    if (engaged) return
    const engage = () => setEngaged(true)
    const opts = { once: true, passive: true } as const
    window.addEventListener('pointerdown', engage, opts)
    window.addEventListener('keydown', engage, { once: true })
    window.addEventListener('scroll', engage, opts)
    window.addEventListener('wheel', engage, opts)
    return () => {
      window.removeEventListener('pointerdown', engage)
      window.removeEventListener('keydown', engage)
      window.removeEventListener('scroll', engage)
      window.removeEventListener('wheel', engage)
    }
  }, [engaged])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const initial = window.setTimeout(() => setReduced(mq.matches), 0)
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => {
      window.clearTimeout(initial)
      mq.removeEventListener('change', onChange)
    }
  }, [])

  // Once engaged, warm the next slide so autoplay transitions stay smooth.
  useEffect(() => {
    if (!engaged || items.length < 2) return
    const next = (index + 1) % items.length
    if (mounted.includes(next)) return
    const id = window.setTimeout(() => {
      setSlide((prev) => (prev.mounted.includes(next) ? prev : { ...prev, mounted: [...prev.mounted, next] }))
    }, 250)
    return () => window.clearTimeout(id)
  }, [engaged, index, items.length, mounted])

  useEffect(() => {
    if (!autoplay || reduced || !engaged || items.length < 2) return
    const id = window.setInterval(() => {
      setSlide((prev) => {
        const next = (prev.index + 1) % items.length
        return {
          index: next,
          mounted: prev.mounted.includes(next) ? prev.mounted : [...prev.mounted, next],
        }
      })
    }, 2500)
    return () => window.clearInterval(id)
  }, [autoplay, reduced, engaged, items.length])

  const active = items[index] ?? items[0]

  return (
    <section
      id="MainSlider"
      aria-roledescription="carousel"
      aria-label="Featured Gracewood CNC job work"
      className="hero-under-header relative isolate aspect-[15/28] w-full overflow-hidden bg-[#2a1e16] text-white min-[468px]:aspect-[2560/1249] min-[1921px]:aspect-auto min-[1921px]:h-[min(760px,72svh)]"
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
            {mounted.includes(i) ? (
              <SmartImage
                media={s.image}
                alt={s.title || 'Gracewood Industry CNC panel-processing workshop in Chettikulam, Nagercoil'}
                seed={`hero-slide-${i}`}
                sizes="100vw"
                priority={i === 0}
                className="object-cover"
              />
            ) : null}
          </div>
        </div>
      ))}

      {/* D'LIFE hero: light legibility scrim (banner art is pre-graded) */}
      <div className="absolute inset-0 z-[2] bg-gradient-to-r from-black/45 via-black/15 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 z-[2] h-1/2 bg-gradient-to-t from-black/35 via-black/5 to-transparent" aria-hidden="true" />

      <div className="gw-hero-content container-page absolute inset-x-0 bottom-[45%] z-10 min-[468px]:bottom-[5%] min-[576px]:bottom-[55px] min-[768px]:bottom-[55px] min-[992px]:bottom-[75px] min-[1200px]:bottom-[125px] min-[1441px]:bottom-[165px]">
        <div className="mx-auto w-full max-w-[1140px] pl-5 min-[576px]:pl-0 min-[1200px]:pl-[10px]">
          <div className="w-full max-w-[800px] min-[1441px]:max-w-[900px]">
            <h1 className="text-[29px] font-medium leading-[36px] text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.5)] [text-wrap:balance] min-[468px]:text-[20px] min-[468px]:leading-[26px] min-[768px]:text-[29px] min-[768px]:leading-[36px] min-[992px]:text-[46px] min-[992px]:leading-[52px] min-[1200px]:text-[52px] min-[1200px]:leading-[56px] min-[1441px]:text-[60px] min-[1441px]:leading-[75px]">
              {active.title}
            </h1>
            {active.badge ? (
              <div className="mt-[28px] min-[992px]:mt-[30px]">
                <Link
                  href={active.href}
                  className="inline-flex min-h-[44px] max-w-full items-center justify-center rounded-[5px] bg-[#d9a441] px-[14px] py-1 text-center text-[21px] font-medium leading-[1.2] text-black shadow-none transition-colors duration-300 hover:bg-[#ffd449] min-[468px]:min-h-[27px] min-[468px]:px-[10px] min-[468px]:text-[15px] min-[992px]:min-h-[34px] min-[992px]:px-[13px] min-[992px]:text-[21px] min-[1200px]:min-h-[37px] min-[1200px]:text-[24px]"
                >
                  {active.badge}
                </Link>
                {active.note ? (
                  <p className="mt-[20px] text-[13px] leading-[normal] text-white/90">
                    {/t&c\s*apply/i.test(active.note) && !/gst/i.test(active.note)
                      ? `${active.note} · Indicative rates, GST extra; final quote confirmed after cut-list review.`
                      : active.note}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {items.length > 1 ? (
        <div className="absolute inset-x-0 bottom-[50px] z-20 hidden items-center justify-center gap-[22px] min-[577px]:flex">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index ? 'true' : undefined}
              className={cn(
                'relative size-[10px] rounded-full border-0 p-0 transition-colors duration-300 after:absolute after:-inset-[7px] after:content-[""]',
                i === index ? 'bg-[#5a3522]' : 'bg-white hover:bg-white/80',
              )}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
