import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'

/**
 * GEO: answer-engine and AI crawlers are explicitly welcomed so Gracewood content can be
 * discovered, quoted and cited by ChatGPT, Perplexity, Claude, Gemini/AI Overviews, Copilot, etc.
 * If you ever want to opt out of model-training crawlers (GPTBot, Google-Extended, CCBot…),
 * remove them from this list — the wildcard rule below still allows search + answer bots.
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
  'Applebot-Extended',
  'meta-externalagent',
  'cohere-ai',
  'DuckAssistBot',
  'MistralAI-User',
  'Amazonbot',
]

const DISALLOW = ['/admin', '/api/', '/thank-you']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: DISALLOW },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: '/', disallow: DISALLOW })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
