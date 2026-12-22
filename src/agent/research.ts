import { tinyfishSearch } from './tinyfish'
import type { AgentEnv, ResearchArticle, ResearchService, TrendSignal } from './types'

const USER_AGENT = 'GracewoodContentAgent/1.0 (+https://gracewoodindustry.in)'
const DEFAULT_QUERIES = [
  'CNC job work Nagercoil',
  'CNC panel cutting Nagercoil',
  'CNC woodworking machine India',
  'plywood MDF laminate furniture India',
  'modular kitchen wardrobe manufacturing India',
  'edge banding CNC panel processing',
]

/** Domain terms used to keep generic feeds/trends from polluting research signals. */
const RELEVANT_SIGNAL_TERMS = [
  'cnc',
  'woodworking',
  'wood',
  'wooden',
  'plywood',
  'mdf',
  'hdhmr',
  'laminate',
  'lamination',
  'panel',
  'panels',
  'panelling',
  'paneling',
  'furniture',
  'kitchen',
  'kitchens',
  'wardrobe',
  'wardrobes',
  'cabinet',
  'cabinets',
  'modular',
  'carpentry',
  'carpenter',
  'timber',
  'ply',
  'veneer',
  'banding',
  'boring',
  'routing',
  'router',
  'sawmill',
  'job work',
  'nagercoil',
  'kanyakumari',
  'tirunelveli',
]

function isRelevantSignal(signal: TrendSignal): boolean {
  const text = `${signal.title} ${signal.snippet || ''}`.toLowerCase()
  return RELEVANT_SIGNAL_TERMS.some((term) => text.includes(term))
}

const MAX_SIGNALS = 30
const MAX_ARTICLES = 4
const MAX_ARTICLE_CHARS = 6000

/** Basic SSRF guard: only public http(s) URLs; blocks localhost, link-local, and private IP ranges. */
export function isSafeHttpUrl(raw: string): boolean {
  try {
    const url = new URL(raw)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false
    const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '')
    if (!host) return false
    if (
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false
    }
    if (host.includes(':')) {
      if (host === '::1' || host === '::' || host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80')) {
        return false
      }
      return true
    }
    const v4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
    if (v4) {
      const a = Number(v4[1])
      const b = Number(v4[2])
      if ([a, b, Number(v4[3]), Number(v4[4])].some((n) => n > 255)) return false
      if (a === 0 || a === 10 || a === 127 || a >= 224) return false
      if (a === 169 && b === 254) return false
      if (a === 172 && b >= 16 && b <= 31) return false
      if (a === 192 && b === 168) return false
      if (a === 100 && b >= 64 && b <= 127) return false
    }
    return true
  } catch {
    return false
  }
}

function decodeEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
}

function stripCdata(value: string): string {
  return value.replace(/^\s*<!\[CDATA\[/, '').replace(/\]\]>\s*$/, '')
}

/** Convert an HTML fragment to readable plain text. Pure regex-based (no DOM dependency). */
export function htmlToText(html: string): string {
  let text = html
  text = text.replace(/<!--[\s\S]*?-->/g, ' ')
  text = text.replace(/<(script|style|noscript|svg|template|iframe|nav|header|footer|aside)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  text = text.replace(/<\/(p|div|section|article|li|ul|ol|h[1-6]|blockquote|tr|figure|figcaption)>/gi, '\n')
  text = text.replace(/<br\s*\/?>/gi, '\n')
  text = text.replace(/<[^>]+>/g, ' ')
  text = decodeEntities(text)
  return text
    .split('\n')
    .map((line) => line.replace(/[ \t\f\v]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function tagContent(block: string, tag: string): string | undefined {
  const match = block.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'))
  if (!match) return undefined
  const raw = stripCdata(match[1].trim())
  const text = htmlToText(raw)
  return text || undefined
}

/** Parse RSS 2.0 items (Google News/Trends and most blog feeds). Atom feeds are not required here. */
export function parseRssItems(xml: string, kind: TrendSignal['kind'] = 'news'): TrendSignal[] {
  const out: TrendSignal[] = []
  const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi
  let match: RegExpExecArray | null
  while ((match = itemRegex.exec(xml))) {
    const item = match[1]
    const title = tagContent(item, 'title')
    const link = tagContent(item, 'link') || tagContent(item, 'ht:news_item_url')
    if (!title || !link) continue
    const url = link.replace(/\s+/g, '')
    if (!/^https?:\/\//i.test(url)) continue
    const source = tagContent(item, 'source') || tagContent(item, 'ht:news_item_source')
    let host = ''
    try {
      host = new URL(url).hostname.replace(/^www\./, '')
    } catch {
      // ignore invalid URLs
    }
    const snippet = tagContent(item, 'description') || tagContent(item, 'ht:news_item_snippet')
    out.push({
      title,
      url,
      source: source || host || undefined,
      snippet: snippet ? snippet.slice(0, 260) : undefined,
      publishedAt: tagContent(item, 'pubDate'),
      kind,
    })
  }
  return out
}

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function dedupeSignals(signals: TrendSignal[]): TrendSignal[] {
  const seenUrls = new Set<string>()
  const seenTitles = new Set<string>()
  const out: TrendSignal[] = []
  for (const signal of signals) {
    if (!signal.title || !isSafeHttpUrl(signal.url)) continue
    const titleKey = normalizeTitle(signal.title)
    if (!titleKey || seenUrls.has(signal.url) || seenTitles.has(titleKey)) continue
    seenUrls.add(signal.url)
    seenTitles.add(titleKey)
    out.push(signal)
    if (out.length >= MAX_SIGNALS) break
  }
  return out
}

async function fetchWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit = {},
  timeoutMs = 12_000,
): Promise<Response> {
  return fetchImpl(url, {
    ...init,
    headers: {
      'user-agent': USER_AGENT,
      accept: '*/*',
      ...(init.headers as Record<string, string> | undefined),
    },
    signal: AbortSignal.timeout(timeoutMs),
  })
}

async function fetchFeed(url: string, fetchImpl: typeof fetch, kind: TrendSignal['kind'] = 'feed'): Promise<TrendSignal[]> {
  if (!isSafeHttpUrl(url)) return []
  const res = await fetchWithTimeout(fetchImpl, url, { redirect: 'follow' })
  if (!res.ok) return []
  const xml = await res.text()
  return parseRssItems(xml, kind)
}

async function fetchGoogleNews(query: string, fetchImpl: typeof fetch): Promise<TrendSignal[]> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-IN&gl=IN&ceid=IN:en`
  const items = await fetchFeed(url, fetchImpl, 'news')
  return items.slice(0, 8)
}

async function fetchGoogleTrends(fetchImpl: typeof fetch): Promise<TrendSignal[]> {
  try {
    const res = await fetchWithTimeout(fetchImpl, 'https://trends.google.com/trending/rss?geo=IN', { redirect: 'follow' })
    if (!res.ok) return []
    return parseRssItems(await res.text(), 'trend').slice(0, 10)
  } catch {
    return []
  }
}

type SearchHit = { title?: string; url?: string; content?: string; snippet?: string; source?: string; description?: string }

function parseSearchResults(query: string, hits: SearchHit[]): TrendSignal[] {
  return hits
    .filter((hit) => typeof hit.url === 'string' && typeof hit.title === 'string')
    .map((hit) => {
      let host = ''
      try {
        host = new URL(hit.url as string).hostname.replace(/^www\./, '')
      } catch {
        // ignore
      }
      return {
        title: (hit.title as string).trim(),
        url: hit.url as string,
        source: hit.source || host || query,
        snippet: (hit.content || hit.snippet || hit.description || '').replace(/\s+/g, ' ').trim().slice(0, 260) || undefined,
        kind: 'search' as const,
      }
    })
}

/**
 * Optional web-search provider. TinyFish TinySearch is free on the Hobby plan and takes
 * priority when TINYFISH_API_KEY is set; TAVILY_API_KEY / BRAVE_SEARCH_API_KEY also work.
 * Without any search key the agent still researches via Google News RSS + Google Trends RSS.
 */
function createSearchProvider(
  env: AgentEnv,
  fetchImpl: typeof fetch,
): ((query: string) => Promise<TrendSignal[]>) | null {
  const tinyfishKey = env.TINYFISH_API_KEY?.trim()
  const tavilyKey = env.TAVILY_API_KEY
  const braveKey = env.BRAVE_SEARCH_API_KEY

  if (tinyfishKey) {
    return (query: string) => tinyfishSearch(query, env, { fetch: fetchImpl, limit: 6 })
  }

  if (tavilyKey) {
    return async (query: string) => {
      const res = await fetchWithTimeout(fetchImpl, 'https://api.tavily.com/search', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${tavilyKey}` },
        body: JSON.stringify({ query, max_results: 5, search_depth: 'basic', topic: 'general' }),
      })
      if (!res.ok) return []
      const json = (await res.json()) as { results?: SearchHit[] }
      return parseSearchResults(query, json.results ?? [])
    }
  }

  if (braveKey) {
    return async (query: string) => {
      const url = `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=5`
      const res = await fetchWithTimeout(fetchImpl, url, {
        headers: { accept: 'application/json', 'x-subscription-token': braveKey },
      })
      if (!res.ok) return []
      const json = (await res.json()) as { web?: { results?: SearchHit[] } }
      return parseSearchResults(query, json.web?.results ?? [])
    }
  }

  return null
}

async function fetchArticle(signal: TrendSignal, fetchImpl: typeof fetch): Promise<ResearchArticle | null> {
  if (!isSafeHttpUrl(signal.url)) return null
  try {
    const res = await fetchWithTimeout(fetchImpl, signal.url, { redirect: 'follow' }, 15_000)
    if (!res.ok) return null
    if (!isSafeHttpUrl(res.url || signal.url)) return null
    const contentType = res.headers.get('content-type') || ''
    if (contentType && !/text\/html|text\/plain|application\/xhtml|application\/xml|text\/xml/i.test(contentType)) {
      return null
    }
    const text = htmlToText(await res.text()).slice(0, MAX_ARTICLE_CHARS)
    if (text.length < 200) return null
    return { title: signal.title, url: signal.url, source: signal.source, text }
  } catch {
    return null
  }
}

function parseListEnv(value: string | undefined, fallback?: string[]): string[] | undefined {
  if (!value) return fallback
  const items = value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean)
  return items.length ? items : fallback
}

export function createResearchService(
  env: AgentEnv = process.env,
  deps: { fetch?: typeof fetch } = {},
): ResearchService {
  const fetchImpl = deps.fetch ?? fetch
  const year = new Date().getFullYear()
  const queries = parseListEnv(
    env.AGENT_RESEARCH_QUERIES,
    DEFAULT_QUERIES.map((query) => `${query} ${year}`),
  ) as string[]
  const extraFeeds = parseListEnv(env.AGENT_RSS_FEEDS, []) as string[]
  const search = createSearchProvider(env, fetchImpl)

  return {
    async collect() {
      const tasks: Promise<TrendSignal[]>[] = []
      if (search) {
        for (const query of queries) {
          tasks.push(search(query).catch(() => []))
        }
      }
      for (const query of queries) {
        tasks.push(fetchGoogleNews(query, fetchImpl).catch(() => []))
      }
      tasks.push(fetchGoogleTrends(fetchImpl).catch(() => []))
      for (const feed of extraFeeds) {
        tasks.push(fetchFeed(feed, fetchImpl, 'feed').catch(() => []))
      }

      const settled = await Promise.allSettled(tasks)
      const signals = dedupeSignals(
        settled
          .flatMap((result) => (result.status === 'fulfilled' ? result.value : []))
          .filter(isRelevantSignal),
      )
      if (!signals.length) {
        throw new Error('Web research returned no usable trend signals. Check network access or configure TINYFISH_API_KEY / TAVILY_API_KEY.')
      }

      const candidates = signals.slice(0, MAX_ARTICLES + 1)
      const articles = (
        await Promise.allSettled(candidates.map((signal) => fetchArticle(signal, fetchImpl)))
      )
        .filter((result): result is PromiseFulfilledResult<ResearchArticle | null> => result.status === 'fulfilled')
        .map((result) => result.value)
        .filter((article): article is ResearchArticle => Boolean(article))
        .slice(0, MAX_ARTICLES)

      return { signals, articles }
    },
  }
}
