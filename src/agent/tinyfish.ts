import type { AgentEnv, TrendSignal } from './types'

const SEARCH_URL = 'https://api.search.tinyfish.ai'
const USER_AGENT = 'GracewoodContentAgent/1.0 (+https://gracewoodindustry.in)'

type TinyFishSearchResult = {
  title?: string
  snippet?: string
  url?: string
  site_name?: string
}

type TinyFishSearchResponse = {
  results?: TinyFishSearchResult[]
}

export function tinyfishApiKey(env: AgentEnv): string {
  return (env.TINYFISH_API_KEY || '').trim()
}

/**
 * Free Hobby-plan TinyFish TinySearch (https://docs.tinyfish.ai/tinysearch): ranked web results
 * for a query with titles, snippets and URLs. Returns [] when no API key is configured or on error,
 * so the rest of the research pipeline keeps working without it.
 */
export async function tinyfishSearch(
  query: string,
  env: AgentEnv = process.env,
  deps: { fetch?: typeof fetch; location?: string; language?: string; limit?: number } = {},
): Promise<TrendSignal[]> {
  const apiKey = tinyfishApiKey(env)
  if (!apiKey || !query.trim()) return []
  const fetchImpl = deps.fetch ?? fetch
  const params = new URLSearchParams({
    query: query.trim(),
    location: deps.location || env.TINYFISH_LOCATION || 'IN',
    language: deps.language || env.TINYFISH_LANGUAGE || 'en',
    purpose: 'Research practical CNC job-work, panel-processing and workshop topics for a Nagercoil trade audience',
  })
  try {
    const res = await fetchImpl(`${SEARCH_URL}?${params.toString()}`, {
      headers: {
        accept: 'application/json',
        'user-agent': USER_AGENT,
        'X-API-Key': apiKey,
      },
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) return []
    const json = (await res.json()) as TinyFishSearchResponse
    const max = deps.limit ?? 6
    return (json.results ?? [])
      .filter((r) => typeof r.url === 'string' && /^https?:\/\//i.test(r.url) && typeof r.title === 'string')
      .slice(0, max)
      .map((r) => {
        let host = ''
        try {
          host = new URL(r.url as string).hostname.replace(/^www\./, '')
        } catch {
          // ignore invalid URL
        }
        return {
          title: (r.title as string).trim(),
          url: r.url as string,
          source: (r.site_name || host || 'tinyfish').trim(),
          snippet: (r.snippet || '').replace(/\s+/g, ' ').trim().slice(0, 260) || undefined,
          kind: 'search' as const,
        }
      })
      .filter((signal) => Boolean(signal.title && signal.url))
  } catch {
    return []
  }
}
