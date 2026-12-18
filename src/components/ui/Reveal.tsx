'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

/**
 * Progressive scroll reveal.
 * The server renders children fully visible (good for no-JS, crawlers and screenshots).
 * On the client, only elements still below the fold are briefly armed and revealed on scroll.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as = 'div',
}: {
  children: ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'li' | 'article' | 'section'
}) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Anything already visible (or above) stays visible — never flash/hide content the user can see.
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.92) return

    el.dataset.reveal = 'armed'
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.reveal = 'shown'
            io.unobserve(el)
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.04 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const Tag = as as 'div'
  const style = { '--reveal-delay': `${Math.round(delay * 1000)}ms` } as CSSProperties
  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={className} style={style}>
      {children}
    </Tag>
  )
}
