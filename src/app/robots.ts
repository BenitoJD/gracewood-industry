import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'

/**
 * GEO: answer-engine and AI crawlers are explicitly welcomed so Gracewood content can be
 * discovered, quoted and cited by ChatGPT, Perplexity, Claude, Gemini/AI Overviews, Copilot, etc.
 * If you ever want to opt out of model-training crawlers (GPTBot, Google-Extended, CCBot and similar),
 * remove them from this list: the wildcard rule below still allows search and answer bots.
 */
const AI_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'PerplexityBot',
  'Perplexity-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'Google-Extended',
  'GoogleOther',
  'Applebot-Extended',
  'meta-externalagent',
  'cohere-ai',
  'CCBot',
  'DuckAssistBot',
  'MistralAI-User',
  'Amazonbot',
]

// "/api/media/" is allowed below so public CMS images and the logo stay fetchable by crawlers.
const DISALLOW = ['/admin', '/api/', '/thank-you', '/search']
const ALLOW = ['/', '/api/media/']

export default function robots(): MetadataRoute.Robots {
  let host = SITE_URL
  try {
    host = new URL(SITE_URL).host
  } catch {
    host = SITE_URL.replace(/^https?:\/\//, '').replace(/\/.*$/, '')
  }
  return {
    rules: [
      { userAgent: '*', allow: ALLOW, disallow: DISALLOW },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: ALLOW, disallow: DISALLOW })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host,
  }
}
