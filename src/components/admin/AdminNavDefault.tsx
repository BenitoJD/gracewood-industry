'use client'

import { useNav } from '@payloadcms/ui'
import { useEffect } from 'react'

/**
 * Keep the admin navigation sidebar open on desktop.
 *
 * Payload collapses the nav whenever the viewport is <= 1440px, which hides the
 * entire section menu behind a hamburger on common laptop widths. The admin is
 * much easier to navigate with the sidebar always visible from 1025px up;
 * mobile and tablet keep the standard drawer behaviour.
 */
export function AdminNavDefault({ children }: { children?: React.ReactNode }) {
  const { setNavOpen } = useNav()

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1025px)')
    const ensureOpen = () => {
      if (desktop.matches) setNavOpen(true)
    }

    // Run after Payload's own breakpoint effect has settled.
    const initial = window.setTimeout(ensureOpen, 80)
    const onChange = () => window.setTimeout(ensureOpen, 80)
    desktop.addEventListener('change', onChange)
    return () => {
      window.clearTimeout(initial)
      desktop.removeEventListener('change', onChange)
    }
  }, [setNavOpen])

  return <>{children}</>
}
