'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * D'LIFE blogSlider: 1 / 2 / 3 cards per view at base / 576 / 992,
 * gap 10 / 15-20 / 25-35-50, autoplay 3500ms, loop, hover pause, no dots.
 */
function metricsFor(width: number) {
  if (width >= 1551) return { perView: 3, gap: 50 }
  if (width >= 1200) return { perView: 3, gap: 35 }
  if (width >= 992) return { perView: 3, gap: 25 }
  if (width >= 768) return { perView: 2, gap: 20 }
  if (width >= 576) return { perView: 2, gap: 15 }
  return { perView: 1, gap: 10 }
}

export function BlogCarousel({ items }: { items: ReactNode[] }) {
  const [{ perView, gap }, setMetrics] = useState({ perView: 1, gap: 10 })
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

  useEffect(() => {
    if (!playing || paused || pages <= 1) return
    const id = window.setInterval(() => setPage((p) => (Math.min(p, pages - 1) + 1) % pages), 3500)
    return () => window.clearInterval(id)
  }, [playing, paused, pages])

  if (!items.length) return null

  const go = (delta: number) => setPage((p) => (p + delta + pages) % pages)

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label="Latest blog posts"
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
          className="flex items-stretch transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translate3d(-${safePage * 100}%, 0, 0)` }}
        >
          {Array.from({ length: pages }).map((_, p) => (
            <div key={p} className="flex w-full shrink-0 items-stretch" style={{ gap }}>
              {Array.from({ length: view }).map((__, j) => (
                <div key={`${p}-${j}`} className="flex flex-col" style={{ flex: '1 1 0%', minWidth: 0 }}>
                  {items[(p * view + j) % items.length]}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
