'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/format'

/**
 * D'LIFE-style auto-advancing rail for packages & blogs on phones/tablets:
 * auto-scrolls one card every 3.5s (smooth 500ms), pauses on hover/touch, loops at the end.
 * On desktop `.snap-rail` becomes a 3-column grid so no auto-scroll occurs.
 */
export function AutoRail({
  children,
  className,
  interval = 3500,
}: {
  children: ReactNode
  className?: string
  interval?: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let paused = false
    const onEnter = () => {
      paused = true
    }
    const onLeave = () => {
      paused = false
    }
    const onTouch = () => {
      paused = true
    }
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('touchstart', onTouch, { passive: true })

    const id = window.setInterval(() => {
      if (paused) return
      const max = el.scrollWidth - el.clientWidth
      if (max <= 8) return
      const first = el.firstElementChild as HTMLElement | null
      const gap = 16
      const step = first ? first.getBoundingClientRect().width + gap : el.clientWidth * 0.8
      if (el.scrollLeft >= max - 8) {
        el.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' })
      }
    }, interval)

    return () => {
      window.clearInterval(id)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('touchstart', onTouch)
    }
  }, [interval])

  return (
    <div ref={ref} className={cn('snap-rail', className)}>
      {children}
    </div>
  )
}
