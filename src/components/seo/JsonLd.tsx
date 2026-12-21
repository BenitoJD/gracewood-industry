import { absoluteUrl } from '@/lib/seo'

type JsonLdProps = {
  data: Record<string, unknown> | Record<string, unknown>[]
  id?: string
}

const URL_KEYS = new Set([
  'url',
  '@id',
  'item',
  'image',
  'logo',
  'contentUrl',
  'embedUrl',
  'thumbnailUrl',
  'mainEntityOfPage',
  'sameAs',
  'hasMap',
  'serviceUrl',
])

function absolutizeUrls<T>(value: T, key?: string): T {
  if (typeof value === 'string') {
    if (key && URL_KEYS.has(key) && value.startsWith('/') && !value.startsWith('//')) {
      return absoluteUrl(value) as T
    }
    return value
  }
  if (Array.isArray(value)) return value.map((item) => absolutizeUrls(item, key)) as T
  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {}
    for (const [entryKey, entryValue] of Object.entries(value as Record<string, unknown>)) {
      result[entryKey] = absolutizeUrls(entryValue, entryKey)
    }
    return result as T
  }
  return value
}

export function JsonLd({ data, id }: JsonLdProps) {
  const normalized = absolutizeUrls(data)
  const json = JSON.stringify({ '@context': 'https://schema.org', ...(Array.isArray(normalized) ? { '@graph': normalized } : normalized) })
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
  return <script type="application/ld+json" id={id} dangerouslySetInnerHTML={{ __html: json }} />
}
