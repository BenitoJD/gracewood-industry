'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import { localizePath, type Locale } from '@/i18n/config'
import { useLocale } from '@/i18n/LocaleProvider'

type LinkProps = ComponentProps<typeof Link>
type LinkHref = LinkProps['href']

function localizeHref(href: LinkHref, locale: Locale): LinkHref {
  if (typeof href === 'string') {
    return localizePath(href, locale)
  }
  if (href && typeof href === 'object' && typeof href.pathname === 'string') {
    const localizedPathname = localizePath(href.pathname, locale)
    if (localizedPathname !== href.pathname) {
      return { ...href, pathname: localizedPathname }
    }
  }
  return href
}

export function LocalizedLink({ href, ...props }: LinkProps) {
  const { locale } = useLocale()
  return <Link {...props} href={localizeHref(href, locale)} />
}

export default LocalizedLink
