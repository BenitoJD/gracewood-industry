'use client'

import { useLocale } from '@/i18n/LocaleProvider'
import { formatDate } from '@/lib/format'

/**
 * Renders a date using the active locale's native month names. Marked `data-no-translate`
 * so the DOM translator leaves the already-localized date untouched.
 */
export function LocalizedDate({ value, className }: { value?: string | Date | null; className?: string }) {
  const { locale } = useLocale()
  if (!value) return null
  const iso = typeof value === 'string' ? value : value.toISOString()
  return (
    <time dateTime={iso} data-no-translate className={className}>
      {formatDate(value, locale)}
    </time>
  )
}

export default LocalizedDate
