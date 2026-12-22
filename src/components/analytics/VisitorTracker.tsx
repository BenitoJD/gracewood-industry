'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { trackEvent } from '@/lib/track-client'

function resolveTimezone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined
  } catch {
    return undefined
  }
}

function linkLabel(anchor: HTMLAnchorElement): string | undefined {
  const text = (anchor.getAttribute('aria-label') || anchor.textContent || '').replace(/\s+/g, ' ').trim()
  return text ? text.slice(0, 90) : undefined
}

function isWhatsAppHref(href: string): boolean {
  return /^(https?:)?\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com|chat\.whatsapp\.com)\//i.test(href) || /^whatsapp:\/\//i.test(href)
}

/**
 * First-party anonymous visitor telemetry: page views, scroll depth, page leave timing and
 * WhatsApp / call / email click events. Uses the HttpOnly `gw_vid` cookie set by `src/proxy.ts`;
 * no personal data is collected and nothing leaves our own analytics API.
 */
export function VisitorTracker() {
  const pathname = usePathname()
  const startedAt = useRef<number>(0)
  const lastPath = useRef<string | null>(null)

  // Page views, scroll depth and time-on-page per route.
  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin') || pathname.startsWith('/api')) return

    const previous = lastPath.current
    if (previous) {
      trackEvent('page_leave', { durationMs: Date.now() - startedAt.current, path: previous }, { path: previous })
    }
    startedAt.current = Date.now()
    lastPath.current = pathname

    trackEvent(
      'page_view',
      {
        title: document.title,
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        screen: `${window.screen.width}x${window.screen.height}`,
        language: navigator.language || undefined,
        timezone: resolveTimezone(),
      },
      {
        path: pathname,
        url: window.location.href,
        title: document.title,
        referrer: document.referrer || undefined,
      },
    )

    const thresholds = [25, 50, 75, 100]
    const sent = new Set<number>()
    let ticking = false

    const measure = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))) : 100
      for (const depth of thresholds) {
        if (pct >= depth && !sent.has(depth)) {
          sent.add(depth)
          trackEvent('scroll_depth', { depth }, { path: pathname, title: document.title })
        }
      }
    }

    const onScroll = () => {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(() => {
        ticking = false
        measure()
      })
    }

    // Small pages are fully visible immediately; count them once the layout settles.
    const initialTimer = window.setTimeout(measure, 800)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      window.clearTimeout(initialTimer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [pathname])

  // Flush time-on-page when the tab closes or backgrounded.
  useEffect(() => {
    const sendLeave = () => {
      const current = lastPath.current
      if (!current) return
      trackEvent(
        'page_leave',
        { durationMs: Date.now() - startedAt.current, path: current, unload: true },
        { path: current },
      )
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') sendLeave()
    }
    window.addEventListener('pagehide', sendLeave)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('pagehide', sendLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  // Click telemetry for WhatsApp, phone and email links (sitewide via event delegation).
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      const target = event.target as Element | null
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!anchor) return
      const href = anchor.getAttribute('href') || ''
      if (!href) return

      let type: 'whatsapp_click' | 'call_click' | 'email_click' | null = null
      if (isWhatsAppHref(href)) type = 'whatsapp_click'
      else if (href.toLowerCase().startsWith('tel:')) type = 'call_click'
      else if (href.toLowerCase().startsWith('mailto:')) type = 'email_click'
      if (!type) return

      trackEvent(
        type,
        {
          href: href.slice(0, 500),
          label: linkLabel(anchor),
          page: window.location.pathname,
        },
        { path: window.location.pathname, title: document.title },
      )
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  return null
}
