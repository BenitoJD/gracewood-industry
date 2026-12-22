import { headers } from 'next/headers'
import type { Metadata } from 'next'
import { isLocale, type Locale } from './config'
import { getSiteSettings } from '@/lib/data'
import { buildMetadata, type BuildMetadataInput } from '@/lib/seo'
import { lookupCachedTranslations } from '@/lib/translate-server'

/** Active locale for the current request, set by `src/proxy.ts` (`/ta`, `/hi`, default `/`). */
export async function getRequestLocale(): Promise<Locale> {
  const requestHeaders = await headers()
  const value = requestHeaders.get('x-gw-locale')
  return value && isLocale(value) ? value : 'en'
}

function applyTitleTemplate(template: string, title: string): string {
  return template.includes('%s') ? template.replace(/%s/g, title) : title
}

/**
 * Locale-aware metadata: self-referencing canonical + OG locale for /ta and /hi, hreflang
 * alternates (including x-default), and server-side Tamil/Hindi title + description from the
 * bundled translation dictionaries / cached translations so crawlers see localized metadata
 * in the initial HTML (not only after client-side hydration).
 */
export async function buildLocalizedMetadata(input: BuildMetadataInput): Promise<Metadata> {
  const locale = await getRequestLocale()
  const base = buildMetadata({ ...input, locale })
  if (locale === 'en') return base

  const site = await getSiteSettings()
  const template = site.seo.titleTemplate || `%s | ${site.siteName}`
  const templatedTitle = applyTitleTemplate(template, input.title)
  const titleCandidates = Array.from(
    new Set(input.title.includes(site.siteName) ? [input.title, templatedTitle] : [templatedTitle, input.title]),
  )
  const description = input.description || ''
  const lookup = await lookupCachedTranslations(
    [...titleCandidates, ...(description ? [description] : [])],
    locale,
  )
  const translated = (source: string): string | null => {
    const value = lookup[source]
    return value && value !== source ? value : null
  }
  let localizedTitle: string | null = null
  for (const candidate of titleCandidates) {
    localizedTitle = translated(candidate)
    if (localizedTitle) break
  }
  const localizedDesc = description ? translated(description) : null
  if (!localizedTitle && !localizedDesc) return base

  const metadata: Metadata = { ...base }
  if (localizedTitle) metadata.title = { absolute: localizedTitle }
  if (localizedDesc) metadata.description = localizedDesc
  if (metadata.openGraph) {
    metadata.openGraph = {
      ...(metadata.openGraph as Record<string, unknown>),
      title: localizedTitle || input.title,
      description: localizedDesc || input.description || undefined,
    } as Metadata['openGraph']
  }
  if (metadata.twitter) {
    metadata.twitter = {
      ...(metadata.twitter as Record<string, unknown>),
      title: localizedTitle || input.title,
      description: localizedDesc || input.description || undefined,
    } as Metadata['twitter']
  }
  return metadata
}
