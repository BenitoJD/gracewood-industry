export type Locale = 'en' | 'ta' | 'hi'

export const LOCALES: Locale[] = ['en', 'ta', 'hi']

export type LocaleMeta = {
  code: Locale
  label: string
  nativeLabel: string
  htmlLang: string
  prefix: string
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    code: 'en',
    label: 'English',
    nativeLabel: 'English',
    htmlLang: 'en-IN',
    prefix: '',
  },
  ta: {
    code: 'ta',
    label: 'Tamil',
    nativeLabel: 'தமிழ்',
    htmlLang: 'ta-IN',
    prefix: '/ta',
  },
  hi: {
    code: 'hi',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    htmlLang: 'hi-IN',
    prefix: '/hi',
  },
}

const LOCALE_PREFIX_RE = /^\/(en|ta|hi)(?=[/?#]|$)/

export function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'ta' || value === 'hi'
}

/** Removes a leading locale prefix (`/en`, `/ta`, `/hi`) from a pathname. Unprefixed paths are returned as-is. */
export function stripLocalePrefix(pathname: string): string {
  if (!pathname || !pathname.startsWith('/')) return pathname
  const match = pathname.match(LOCALE_PREFIX_RE)
  if (!match) return pathname
  const rest = pathname.slice(match[0].length)
  if (!rest) return '/'
  if (rest.startsWith('/')) return rest
  // Query/hash directly after the prefix, e.g. "/ta?ref=1" -> "/?ref=1".
  return `/${rest}`
}

/** Splits a pathname into its locale (defaults to English) and unprefixed pathname. */
export function splitLocalePath(pathname: string): { locale: Locale; pathname: string } {
  const match = (pathname || '/').match(LOCALE_PREFIX_RE)
  const raw = match?.[1]
  if (raw && isLocale(raw)) {
    return { locale: raw, pathname: stripLocalePrefix(pathname) }
  }
  return { locale: 'en', pathname: pathname || '/' }
}

/**
 * Prefixes a root-relative path with the locale prefix (English is unprefixed).
 * External URLs, protocol-relative URLs, hashes, query-only values and relative paths are left untouched.
 * Any existing locale prefix is replaced so paths are never double-prefixed.
 */
export function localizePath(path: string, locale: Locale): string {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return path
  const suffixIndex = path.search(/[?#]/)
  const pathname = suffixIndex === -1 ? path : path.slice(0, suffixIndex)
  const suffix = suffixIndex === -1 ? '' : path.slice(suffixIndex)
  const stripped = stripLocalePrefix(pathname)
  const prefix = LOCALE_META[locale].prefix
  const localized = prefix ? (stripped === '/' ? prefix : `${prefix}${stripped}`) : stripped
  return `${localized}${suffix}`
}
