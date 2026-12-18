'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

type Direction = 'up' | 'down' | 'left' | 'right' | 'zoom' | 'fade'

/**
 * Progressive scroll reveal mirroring D'LIFE's AOS usage (fade-up / fade-left / fade-right).
 * The server renders children fully visible (good for no-JS, crawlers and screenshots).
 * On the client, only elements still below the fold are briefly armed and revealed on scroll.
 */
export function Reveal({
  children,
  delay = 0,
  duration = 0.7,
  distance = 100,
  direction = 'up',
  className,
  as = 'div',
}: {
  children: ReactNode
  delay?: number
  duration?: number
  distance?: number
  direction?: Direction
  className?: string
  as?: 'div' | 'li' | 'article' | 'section'
}) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // AOS exact offset: elements trigger once their top crosses (viewport bottom - 120px).
    // Anything already past that line stays visible — never flash/hide content the user can see.
    const offset = Math.min(120, Math.max(40, window.innerHeight * 0.15))
    const rect = el.getBoundingClientRect()
    if (rect.top <= window.innerHeight - offset) return

    el.dataset.reveal = 'armed'
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.reveal = 'shown'
            io.unobserve(entry.target)
          }
        }
      },
      { rootMargin: `0px 0px -${offset}px 0px`, threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const vars: Record<string, string> = {
    '--reveal-delay': `${Math.round(delay * 1000)}ms`,
    '--reveal-dur': `${Math.round(duration * 1000)}ms`,
  }
  if (direction === 'up') vars['--reveal-y'] = `${distance}px`
  else if (direction === 'down') vars['--reveal-y'] = `${-distance}px`
  else if (direction === 'left') vars['--reveal-x'] = `${distance}px`
  else if (direction === 'right') vars['--reveal-x'] = `${-distance}px`
  else if (direction === 'zoom') vars['--reveal-scale'] = '0.88'
  else vars['--reveal-y'] = '0px'

  const Tag = as as 'div'
  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={className} style={vars as CSSProperties}>
      {children}
    </Tag>
  )
}
