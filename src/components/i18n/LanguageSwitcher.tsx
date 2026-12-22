'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { LOCALE_META, LOCALES, localizePath, stripLocalePrefix, type Locale } from '@/i18n/config'
import { useLocale } from '@/i18n/LocaleProvider'
import { cn } from '@/lib/format'

export type LanguageSwitcherVariant = 'header' | 'drawer' | 'footer' | 'mobile' | 'inline'

export type LanguageSwitcherProps = {
  variant?: LanguageSwitcherVariant
  className?: string
}

const SHORT_LABEL: Record<Locale, string> = {
  en: 'EN',
  ta: LOCALE_META.ta.nativeLabel,
  hi: LOCALE_META.hi.nativeLabel,
}

const NAV_CLASS: Record<LanguageSwitcherVariant, string> = {
  header: 'flex items-center text-[11px] font-medium uppercase leading-none tracking-[0.08em] min-[1551px]:text-[12px]',
  inline: 'flex items-center text-[11px] font-medium uppercase leading-none tracking-[0.08em]',
  drawer: 'flex flex-wrap items-center gap-x-3 gap-y-2',
  mobile: 'flex flex-wrap items-center gap-2',
  footer: 'flex items-center gap-1.5',
}

/**
 * Accessible EN / தமிழ் / हिन्दी switcher. Uses plain anchor tags for a full page load so the
 * server layout re-reads `x-gw-locale` and sets the correct <html lang> and fonts.
 */
export function LanguageSwitcher({ variant = 'header', className }: LanguageSwitcherProps) {
  const { locale } = useLocale()
  const pathname = usePathname() || '/'
  const basePath = stripLocalePrefix(pathname)
  const [suffix, setSuffix] = useState('')

  useEffect(() => {
    const sync = () => setSuffix(`${window.location.search}${window.location.hash}`)
    sync()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [pathname])

  const compact = variant === 'header' || variant === 'inline'
  const onDark = variant === 'drawer' || variant === 'footer' || variant === 'mobile'

  return (
    <nav aria-label="Language" className={cn(NAV_CLASS[variant], className)} data-variant={variant}>
      {variant === 'drawer' ? (
        <span className="w-full text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">Language</span>
      ) : null}
      <ul data-no-translate className={cn('m-0 flex list-none items-center p-0', compact ? 'gap-0.5' : 'flex-wrap gap-1.5')}>
        {LOCALES.map((code) => {
          const meta = LOCALE_META[code]
          const active = code === locale
          const href = `${localizePath(basePath, code)}${suffix}`
          return (
            <li key={code} className="leading-none">
              <a
                href={href}
                hrefLang={meta.htmlLang}
                lang={meta.htmlLang}
                aria-current={active ? 'page' : undefined}
                aria-label={`${meta.label}${active ? ' (current language)' : ''}`}
                title={meta.label}
                className={cn(
                  'inline-flex items-center justify-center leading-none transition-colors duration-200',
                  compact
                    ? cn(
                        'rounded-[4px] px-1.5 py-1 text-current hover:bg-black/5',
                        active && 'font-semibold underline decoration-[1.5px] underline-offset-[5px]',
                      )
                    : onDark
                      ? cn(
                          variant === 'footer'
                            ? 'rounded-full border px-2.5 py-1.5 text-[11px] font-medium tracking-[0.04em]'
                            : 'rounded-full border px-3 py-1.5 text-[13px] font-medium tracking-[0.04em]',
                          active
                            ? variant === 'footer'
                              ? 'border-white bg-white font-semibold text-[#4a4038]'
                              : 'border-white bg-white font-semibold text-[#5a3522]'
                            : variant === 'footer'
                              ? 'border-white/25 text-white/85 hover:bg-white/10 hover:text-white'
                              : 'border-white/25 text-white/90 hover:bg-white/10 hover:text-white',
                        )
                      : cn(
                          'rounded-full border px-3 py-1.5 text-[13px] font-medium',
                          active
                            ? 'border-evergreen bg-evergreen text-white'
                            : 'border-current/25 text-current hover:bg-black/5',
                        ),
                )}
              >
                {SHORT_LABEL[code]}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default LanguageSwitcher
