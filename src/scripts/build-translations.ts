import 'dotenv/config'
import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'
import { getPayload } from 'payload'
import config from '../payload.config'
import { createLlmClient, resolveLlmConfig } from '../agent/llm'

/**
 * Build the bundled English → Tamil/Hindi translation dictionaries used for instant
 * client-side page translations:
 *
 *   npx tsx src/scripts/build-translations.ts
 *
 * It crawls the locally running site, collects visible text/attribute strings from every
 * sitemap page, translates unique strings with the configured admin LLM in batches, and
 * writes public/i18n/ta.json + public/i18n/hi.json. Progress is cached in /tmp so reruns
 * only translate new strings.
 */

type Locale = 'ta' | 'hi'

const BASE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '')
const OUT_DIR = path.resolve(process.cwd(), 'public', 'i18n')
const CACHE_DIR = '/tmp/gw-i18n-cache'
const BATCH_SIZE = 36
const CONCURRENCY = 5

const SKIP_SELECTORS = 'script, style, noscript, code, pre, textarea, svg, [contenteditable="true"], [data-no-translate], .notranslate'

function meaningful(value: string): boolean {
  const trimmed = value.trim()
  if (trimmed.length < 2) return false
  if (!/[A-Za-z\u00C0-\u024F]/.test(trimmed)) return false
  if (/^https?:\/\//i.test(trimmed) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return false
  return true
}

async function collectStrings(page: import('@playwright/test').Page, skipSelectors: string): Promise<string[]> {
  // Passed as a string so tsx/esbuild does not inject helper names (e.g. __name) into the
  // browser context, which would throw ReferenceError inside page.evaluate.
  return page.evaluate(`(() => {
    const skipSelectors = ${JSON.stringify(skipSelectors)};
    const out = [];
    const isSkipped = (el) => {
      if (!el) return true;
      let node = el;
      while (node) {
        if (node.matches && node.matches(skipSelectors)) return true;
        if (node.getAttribute && node.getAttribute('data-no-translate') !== null) return true;
        if (node.classList && node.classList.contains('notranslate')) return true;
        node = node.parentElement;
      }
      return false;
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const parent = node.parentElement;
      if (!isSkipped(parent)) {
        const value = (node.nodeValue || '').trim();
        if (value.length >= 2 && /[A-Za-z\u00C0-\u024F]/.test(value)) out.push(value);
      }
      node = walker.nextNode();
    }
    const attrs = ['placeholder', 'aria-label', 'title', 'alt'];
    document.querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach((el) => {
      if (isSkipped(el)) return;
      for (const attr of attrs) {
        const value = (el.getAttribute(attr) || '').trim();
        if (value && value.length >= 2 && /[A-Za-z\u00C0-\u024F]/.test(value)) out.push(value);
      }
    });
    if (document.title.trim()) out.push(document.title.trim());
    const desc = document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim();
    if (desc && /[A-Za-z\u00C0-\u024F]/.test(desc)) out.push(desc);
    return out;
  })()`)
}

async function crawlStrings(): Promise<string[]> {
  const sitemapRes = await fetch(`${BASE}/sitemap.xml`)
  if (!sitemapRes.ok) throw new Error(`Could not fetch sitemap at ${BASE}/sitemap.xml (${sitemapRes.status})`)
  const xml = await sitemapRes.text()
  const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g))
    .map((m) => m[1].replace(/&amp;/g, '&').trim())
    .filter((u) => u.startsWith(BASE))
  // The sitemap includes /ta and /hi variants; the dictionaries are keyed by English
  // source strings, so crawl each canonical English path once.
  const paths = Array.from(
    new Set(
      urls
        .map((u) => u.replace(BASE, '') || '/')
        .map((p) => p.replace(/^\/(ta|hi)(?=\/|$)/, '').replace(/^\/(ta|hi)(?=\/)/, '') || '/')
        .filter((p) => !/^\/(ta|hi)(\/|$)/.test(p)),
    ),
  )
  for (const extra of ['/', '/not-found', '/thank-you', '/style-quiz', '/search']) {
    if (!paths.includes(extra)) paths.push(extra)
  }

  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const all = new Set<string>()
  let done = 0
  for (const p of paths) {
    try {
      await page.goto(`${BASE}${p}`, { waitUntil: 'load', timeout: 45000 })
      await page.waitForTimeout(350)
      for (const s of await collectStrings(page, SKIP_SELECTORS)) if (meaningful(s)) all.add(s)
    } catch (error) {
      console.warn(`[i18n] skipped ${p}: ${error instanceof Error ? error.message : error}`)
    }
    done++
    if (done % 20 === 0) console.log(`[i18n] crawled ${done}/${paths.length}, unique strings: ${all.size}`)
  }
  await browser.close()
  return Array.from(all).sort((a, b) => a.length - b.length)
}

type TranslationTarget = { locale: Locale; language: string }

async function translateBatch(
  texts: string[],
  target: TranslationTarget,
  client: ReturnType<typeof createLlmClient>,
): Promise<string[]> {
  const system = `You are a professional website translator for Gracewood Industry, a trade-only CNC panel-processing job-work factory in Nagercoil, Tamil Nadu, India.
Translate every input string from English to ${target.language}.
Rules:
- Natural, polished website language for customers, carpenters, kitchen/wardrobe studios and trade partners.
- Preserve brand names and place names as-is: Gracewood Industry, Gracewood, Nagercoil, Kanyakumari, Tirunelveli, Chettikulam, Tamil Nadu, Kerala, CNC, DXF, DWG, PDF, Excel, WhatsApp, Instagram, PVC, MDF, HDHMR, BWR, BWP, MR.
- Preserve numbers, prices (₹), percentages, phone numbers, emails, URLs, units (mm, Sq.ft, R.ft), and placeholder text like {name}.
- Keep the same meaning and tone; never add explanations or transliteration notes.
- Return strict JSON only: {"translations":["...", "..."]} with exactly the same number of items in the same order.`

  const user = JSON.stringify({ strings: texts })
  const raw = await client.generate({
    step: 'translate',
    system,
    user,
    temperature: 0.2,
  })

  const cleaned = raw.replace(/^\uFEFF/, '').trim()
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const firstBrace = cleaned.indexOf('{')
  const lastBrace = cleaned.lastIndexOf('}')
  const braced = firstBrace !== -1 && lastBrace > firstBrace ? cleaned.slice(firstBrace, lastBrace + 1) : ''
  const candidates = [fenced?.[1]?.trim(), cleaned, braced].filter(Boolean) as string[]
  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as { translations?: unknown }
      if (Array.isArray(parsed.translations)) {
        const out = parsed.translations.map((v) => (typeof v === 'string' ? v : ''))
        if (out.length === texts.length && out.every(Boolean)) return out
      }
    } catch {
      // try next candidate
    }
  }
  throw new Error(`Unexpected translation response: ${cleaned.slice(0, 240)}`)
}

async function translateAll(
  strings: string[],
  target: TranslationTarget,
  client: ReturnType<typeof createLlmClient>,
): Promise<Record<string, string>> {
  await fs.mkdir(CACHE_DIR, { recursive: true })
  const cachePath = path.join(CACHE_DIR, `${target.locale}.json`)
  let cache: Record<string, string> = {}
  try {
    cache = JSON.parse(await fs.readFile(cachePath, 'utf8')) as Record<string, string>
  } catch {
    cache = {}
  }
  const missing = strings.filter((s) => !(s in cache))
  console.log(`[i18n:${target.locale}] ${strings.length} total, ${missing.length} missing, ${Object.keys(cache).length} cached`)
  const initial: string[][] = []
  for (let i = 0; i < missing.length; i += BATCH_SIZE) initial.push(missing.slice(i, i + BATCH_SIZE))

  // Adaptive queue: when a batch response is malformed/too large, split it in half and retry
  // the smaller chunks before giving up on an individual string.
  const queue: string[][] = [...initial]
  let succeededBatches = 0
  async function worker() {
    while (queue.length > 0) {
      const batch = queue.shift()
      if (!batch) continue
      let translated: string[] | null = null
      for (let attempt = 0; attempt < 3 && !translated; attempt++) {
        try {
          translated = await translateBatch(batch, target, client)
        } catch (error) {
          if (attempt === 2) {
            if (batch.length > 1) {
              const mid = Math.ceil(batch.length / 2)
              console.warn(
                `[i18n:${target.locale}] splitting batch of ${batch.length} after failure: ${error instanceof Error ? error.message.slice(0, 160) : error}`,
              )
              queue.unshift(batch.slice(mid), batch.slice(0, mid))
              translated = []
              break
            }
            console.warn(
              `[i18n:${target.locale}] string failed after 3 attempts, keeping English: ${error instanceof Error ? error.message.slice(0, 160) : error}`,
            )
            cache[batch[0]] = batch[0]
            translated = [batch[0]]
            break
          }
          await new Promise((resolve) => setTimeout(resolve, 1200 * (attempt + 1)))
        }
      }
      if (!translated || translated.length === 0) continue
      batch.forEach((source, i) => {
        cache[source] = translated[i] ?? source
      })
      await fs.writeFile(cachePath, JSON.stringify(cache, null, 2))
      succeededBatches++
      if (succeededBatches % 10 === 0) {
        console.log(`[i18n:${target.locale}] ${succeededBatches}/${initial.length}+ batches, ${Object.keys(cache).length}/${strings.length} strings`)
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, () => worker()))
  const result: Record<string, string> = {}
  for (const source of strings) result[source] = cache[source] ?? source
  return result
}


async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true })
  await fs.mkdir(CACHE_DIR, { recursive: true })
  const stringsCache = path.join(CACHE_DIR, 'strings.json')
  let strings: string[]
  try {
    if (process.env.RECRAWL === '1') throw new Error('recrawl requested')
    strings = JSON.parse(await fs.readFile(stringsCache, 'utf8')) as string[]
    if (!Array.isArray(strings) || strings.length === 0) throw new Error('empty cache')
    console.log(`[i18n] using ${strings.length} cached strings from ${stringsCache}`)
  } catch {
    console.log(`[i18n] crawling ${BASE} ...`)
    strings = await crawlStrings()
    console.log(`[i18n] ${strings.length} unique strings collected`)
    await fs.writeFile(stringsCache, JSON.stringify(strings, null, 2))
  }

  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({ slug: 'agent-settings', depth: 0 }).catch(() => null)
  const llm = resolveLlmConfig(settings as never, process.env)
  const client = createLlmClient(llm)

  const targets: TranslationTarget[] = [
    { locale: 'ta', language: 'Tamil (தமிழ், Tamil Nadu style)' },
    { locale: 'hi', language: 'Hindi (हिन्दी, standard Indian Hindi)' },
  ]
  await Promise.all(
    targets.map(async (target) => {
      const map = await translateAll(strings, target, client)
      const outPath = path.join(OUT_DIR, `${target.locale}.json`)
      await fs.writeFile(outPath, JSON.stringify(map, null, 1))
      console.log(`[i18n:${target.locale}] wrote ${outPath} (${Object.keys(map).length} entries)`)
    }),
  )
  process.exit(0)
}

main().catch((error) => {
  console.error('[i18n] build failed:', error)
  process.exit(1)
})
