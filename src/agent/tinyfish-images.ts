import { buildOpenverseQueryVariants, downloadValidatedImage, filenameFor, USER_AGENT } from './images'
import { isSafeHttpUrl } from './research'
import { tinyfishApiKey } from './tinyfish'
import type { AgentEnv, ImageService, SourcedImage } from './types'

const SEARCH_URL = 'https://api.search.tinyfish.ai'
const FETCH_URL = 'https://api.fetch.tinyfish.ai'

type TinyFishSearchResult = { title?: string; snippet?: string; url?: string; site_name?: string }
type TinyFishSearchResponse = { results?: TinyFishSearchResult[] }
type TinyFishFetchResult = {
  url?: string
  final_url?: string
  title?: string | null
  image_links?: string[]
  page_metadata?: Record<string, unknown>
}
type TinyFishFetchResponse = { results?: TinyFishFetchResult[] }

type SiteLicense = { domain: string; label: string; credit: string }

/** Attribution-free stock sites searched through TinyFish TinySearch + TinyFetch image extraction. */
const FREE_IMAGE_SITES: SiteLicense[] = [
  { domain: 'pexels.com', label: 'Pexels Free License', credit: 'Pexels' },
  { domain: 'pixabay.com', label: 'Pixabay Content License', credit: 'Pixabay' },
  { domain: 'unsplash.com', label: 'Unsplash License', credit: 'Unsplash' },
  { domain: 'stocksnap.io', label: 'CC0 / StockSnap', credit: 'StockSnap' },
  { domain: 'burst.shopify.com', label: 'Burst Free License', credit: 'Burst' },
]

const ALLOWED_CDN_HOSTS = [
  'images.pexels.com',
  'images.unsplash.com',
  'plus.unsplash.com',
  'cdn.pixabay.com',
  'pixabay.com',
  'cdn.stocksnap.io',
  'burst.shopifycdn.com',
]

function hostOf(raw: string): string {
  try {
    return new URL(raw).hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return ''
  }
}

function siteForPageUrl(raw: string): SiteLicense | null {
  const host = hostOf(raw)
  if (!host) return null
  return FREE_IMAGE_SITES.find((site) => host === site.domain || host.endsWith(`.${site.domain}`)) ?? null
}

function isLikelyPhotoUrl(raw: string): boolean {
  if (!isSafeHttpUrl(raw)) return false
  const host = hostOf(raw)
  if (!ALLOWED_CDN_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))) return false
  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    return false
  }
  const path = parsed.pathname.toLowerCase()
  if (/\.(svg|gif|ico)$/.test(path)) return false
  if (/\/(avatars?|users?|profile|logos?|icons?|badges?|flags?|sprites?|static)\//.test(path)) return false
  // Stock CDN photo paths: Pexels /photos/<id>/, Pixabay /photo/..., Unsplash /photo-...
  return (
    /\/photos?\//.test(path) ||
    /^\/photo-/.test(path) ||
    /\/get\//.test(path) ||
    /\.(jpe?g|png|webp)$/i.test(path)
  )
}

function photoScore(raw: string): number {
  let score = 0
  const lower = raw.toLowerCase()
  if (lower.includes('/photos/')) score += 4
  if (lower.includes('/photo/')) score += 3
  if (lower.includes('photo-')) score += 2
  if (/\.(jpe?g|png|webp)(\?|$)/i.test(lower)) score += 1
  const widthMatch = lower.match(/[?&](?:w|width)=(\d+)/)
  if (widthMatch) score += Math.min(8, Number(widthMatch[1]) / 200)
  if (lower.includes('w=1600') || lower.includes('w=1920') || lower.includes('w=1280')) score += 2
  return score
}

/** Request a predictable wide 1600px variant when the stock CDN supports query sizing. */
function upscalePhotoUrl(raw: string): string {
  const host = hostOf(raw)
  try {
    const url = new URL(raw)
    if (host === 'images.pexels.com' && url.searchParams.has('w')) {
      url.searchParams.set('w', '1600')
      url.searchParams.delete('h')
      return url.toString()
    }
    if (host === 'images.unsplash.com' && !url.searchParams.has('w')) {
      url.searchParams.set('auto', 'format')
      url.searchParams.set('fit', 'crop')
      url.searchParams.set('w', '1600')
      url.searchParams.set('q', '80')
      return url.toString()
    }
  } catch {
    // return original
  }
  return raw
}

function pageRank(raw: string): number {
  const lower = raw.toLowerCase()
  let score = 0
  if (/\/photos?\/[^/]+/.test(lower)) score += 4
  if (/\/photo-/.test(lower)) score += 2
  if (lower.includes('/search') || lower.includes('?q=') || lower.includes('/images/search')) score -= 2
  return score
}

function buildImageQueries(query: string): string[] {
  const variants = buildOpenverseQueryVariants(query)
    .map((value) => value.replace(/\b(photo|photos|image|images)\b/gi, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
  const primary = variants[0] || query.replace(/\s+/g, ' ').trim()
  const queries: (string | null | undefined)[] = [...variants.slice(0, 2)]
  if (primary) queries.push(`${primary} workshop`, `${primary} woodworking`)
  queries.push('CNC woodworking workshop', 'woodworking workshop panels', 'carpentry workshop timber')
  return Array.from(
    new Set(
      queries
        .map((value) => (value || '').trim())
        .filter((value) => value.length >= 3),
    ),
  ).slice(0, 5)
}

export function createTinyFishImageService(
  env: AgentEnv = process.env,
  deps: { fetch?: typeof fetch; timeoutMs?: number } = {},
): ImageService {
  const fetchImpl = deps.fetch ?? fetch
  const maxBytes = Number(env.AGENT_IMAGE_MAX_BYTES || 8_000_000) || 8_000_000
  const timeoutMs = deps.timeoutMs ?? (Number(env.AGENT_TINYFISH_TIMEOUT_MS || 20_000) || 20_000)

  return {
    async findImage({ query, alt, caption, excludeUrls = [] }): Promise<SourcedImage | null> {
      const apiKey = tinyfishApiKey(env)
      if (!apiKey) return null
      const excluded = new Set(excludeUrls)
      const imageQueries = buildImageQueries(query)
      if (!imageQueries.length) return null

      for (const searchQuery of imageQueries) {
        const searchParams = new URLSearchParams({
          query: searchQuery,
          location: env.TINYFISH_LOCATION || 'IN',
          language: env.TINYFISH_LANGUAGE || 'en',
          include_domains: FREE_IMAGE_SITES.map((site) => site.domain).join(','),
          purpose: 'Find attribution-free stock photos of CNC workshops, machines and machined panels for a Gracewood Industry article',
        })
        let searchResults: TinyFishSearchResult[] = []
        try {
          const res = await fetchImpl(`${SEARCH_URL}?${searchParams.toString()}`, {
            headers: { accept: 'application/json', 'user-agent': USER_AGENT, 'X-API-Key': apiKey },
            signal: AbortSignal.timeout(timeoutMs),
          })
          if (!res.ok) continue
          searchResults = ((await res.json()) as TinyFishSearchResponse).results ?? []
        } catch {
          continue
        }

        const pages = searchResults
          .map((result) => ({
            url: result.url || '',
            site: siteForPageUrl(result.url || ''),
          }))
          .filter((item): item is { url: string; site: SiteLicense } => Boolean(item.site && isSafeHttpUrl(item.url)))
          .filter((item) => !excluded.has(item.url))
          .sort((a, b) => pageRank(b.url) - pageRank(a.url))
          .slice(0, 5)
        if (!pages.length) continue

        let fetched: TinyFishFetchResult[] = []
        try {
          const res = await fetchImpl(FETCH_URL, {
            method: 'POST',
            headers: {
              accept: 'application/json',
              'content-type': 'application/json',
              'user-agent': USER_AGENT,
              'X-API-Key': apiKey,
            },
            body: JSON.stringify({
              urls: pages.map((page) => page.url),
              format: 'markdown',
              image_links: true,
              page_metadata: true,
              per_url_timeout_ms: Math.min(30_000, timeoutMs),
            }),
            signal: AbortSignal.timeout(timeoutMs + 5_000),
          })
          if (!res.ok) continue
          fetched = ((await res.json()) as TinyFishFetchResponse).results ?? []
        } catch {
          continue
        }

        const candidates: { url: string; pageUrl: string; site: SiteLicense; score: number }[] = []
        for (const page of fetched) {
          const pageUrl = page.final_url || page.url || ''
          const site = siteForPageUrl(pageUrl)
          if (!site || excluded.has(pageUrl)) continue
          for (const raw of page.image_links ?? []) {
            if (!isLikelyPhotoUrl(raw)) continue
            const direct = upscalePhotoUrl(raw)
            if (excluded.has(direct) || excluded.has(raw)) continue
            candidates.push({ url: direct, pageUrl, site, score: photoScore(raw) })
          }
        }
        candidates.sort((a, b) => b.score - a.score)
        const seen = new Set<string>()
        for (const candidate of candidates) {
          if (seen.has(candidate.url)) continue
          seen.add(candidate.url)
          const downloaded = await downloadValidatedImage(candidate.url, fetchImpl, maxBytes, excluded)
          if (!downloaded) continue
          // Stock photo thumbs are tiny; require a real photo-sized payload.
          if (downloaded.buffer.length < 8_000) continue
          return {
            buffer: downloaded.buffer,
            filename: filenameFor(query, downloaded.contentType),
            mimeType: downloaded.contentType,
            alt,
            caption,
            credit: candidate.site.credit,
            sourceUrl: candidate.pageUrl,
            license: candidate.site.label,
          }
        }
      }
      return null
    },
  }
}
