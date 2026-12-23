import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Payload } from 'payload'
import { createLlmClient, resolveLlmConfig, type ResolvedLlmConfig } from '@/agent/llm'
import type { LlmClient, StoredAgentSettings } from '@/agent/types'

export type TranslateLocale = 'ta' | 'hi'

export const TRANSLATE_LOCALES: readonly TranslateLocale[] = ['ta', 'hi'] as const

const MEMORY_LIMIT = 20_000
const BATCH_MAX_ITEMS = 40
const BATCH_MAX_CHARS = 6000

/** In-memory cache keyed by `${locale}:${source}`. */
const memoryCache = new Map<string, string>()

/** Loaded bundled dictionaries per locale (`public/i18n/${locale}.json`). */
const dictionaryCache = new Map<TranslateLocale, Record<string, string>>()

type TranslationDoc = {
  id?: number | string | null
  key?: unknown
  source?: unknown
  translated?: unknown
}

/**
 * Loose view over the Payload Local API so this module compiles before the
 * generated `payload-types.ts` / import map include the `translations` collection.
 */
type LoosePayload = {
  find(args: Record<string, unknown>): Promise<{ docs: TranslationDoc[] }>
  create(args: Record<string, unknown>): Promise<TranslationDoc>
  update(args: Record<string, unknown>): Promise<TranslationDoc>
  findGlobal(args: Record<string, unknown>): Promise<Record<string, unknown> | null>
}

let payloadPromise: Promise<Payload> | null = null

async function getPayloadClient(): Promise<LoosePayload | null> {
  try {
    if (!payloadPromise) {
      payloadPromise = (async () => {
        const [{ getPayload }, { default: config }] = await Promise.all([
          import('payload'),
          import('@payload-config'),
        ])
        return getPayload({ config })
      })().catch((error) => {
        payloadPromise = null
        throw error
      })
    }
    const payload = await payloadPromise
    return payload as unknown as LoosePayload
  } catch (error) {
    console.error(
      '[translate] Payload unavailable:',
      error instanceof Error ? error.message : error,
    )
    return null
  }
}

/** Deterministic cache key stored in `translations.key`. */
export function translationKey(locale: TranslateLocale, text: string): string {
  return createHash('sha256').update(`${locale}:${text}`).digest('hex')
}

function memoryKey(locale: TranslateLocale, text: string): string {
  return `${locale}:${text}`
}

function remember(locale: TranslateLocale, text: string, translated: string): void {
  const key = memoryKey(locale, text)
  if (memoryCache.has(key)) memoryCache.delete(key)
  memoryCache.set(key, translated)
  if (memoryCache.size > MEMORY_LIMIT) {
    const oldest = memoryCache.keys().next().value
    if (oldest !== undefined) memoryCache.delete(oldest)
  }
}

async function loadDictionary(locale: TranslateLocale): Promise<Record<string, string>> {
  const cached = dictionaryCache.get(locale)
  if (cached) return cached

  const dictionary: Record<string, string> = {}
  try {
    const filePath = path.join(process.cwd(), 'public', 'i18n', `${locale}.json`)
    const raw = await readFile(filePath, 'utf8')
    const parsed: unknown = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
        if (typeof value === 'string') dictionary[key] = value
      }
    }
  } catch (error) {
    const code = (error as NodeJS.ErrnoException | undefined)?.code
    if (code !== 'ENOENT') {
      console.warn(
        '[translate] Could not read bundled dictionary:',
        error instanceof Error ? error.message : error,
      )
    }
  }
  dictionaryCache.set(locale, dictionary)
  return dictionary
}

async function resolveTranslationLlm(
  payload: LoosePayload | null,
): Promise<ResolvedLlmConfig | null> {
  let settings: StoredAgentSettings | null = null
  if (payload) {
    try {
      const doc = await payload.findGlobal({ slug: 'agent-settings', depth: 0 })
      if (doc) {
        settings = {
          provider: (doc.provider as string | null | undefined) ?? null,
          apiKey: (doc.apiKey as string | null | undefined) ?? null,
          model: (doc.model as string | null | undefined) ?? null,
        }
      }
    } catch {
      // Fall back to environment variables when admin settings cannot be read.
      settings = null
    }
  }

  try {
    return resolveLlmConfig(settings, process.env)
  } catch {
    // Missing or invalid configuration: callers fall back to the original English text.
    return null
  }
}

function splitIntoBatches(texts: string[]): string[][] {
  const batches: string[][] = []
  let current: string[] = []
  let chars = 0

  for (const text of texts) {
    if (
      current.length > 0 &&
      (current.length >= BATCH_MAX_ITEMS || chars + text.length > BATCH_MAX_CHARS)
    ) {
      batches.push(current)
      current = []
      chars = 0
    }
    current.push(text)
    chars += text.length
  }
  if (current.length > 0) batches.push(current)
  return batches
}

function parseTranslationsResponse(content: string, expectedLength: number): string[] | null {
  let text = content.trim()
  if (text.startsWith('```')) {
    text = text
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim()
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    const start = text.indexOf('{')
    const end = text.lastIndexOf('}')
    if (start === -1 || end <= start) return null
    try {
      parsed = JSON.parse(text.slice(start, end + 1))
    } catch {
      return null
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
  const arr = (parsed as { translations?: unknown }).translations
  if (!Array.isArray(arr) || arr.length !== expectedLength) return null
  if (!arr.every((item) => typeof item === 'string')) return null
  return arr as string[]
}

async function translateBatch(
  client: LlmClient,
  locale: TranslateLocale,
  texts: string[],
): Promise<string[] | null> {
  const language = locale === 'ta' ? 'Tamil (தமிழ்)' : 'Hindi (हिन्दी)'
  const targetLanguage = locale === 'ta' ? 'Tamil' : 'Hindi'
  const system = [
    `You are a professional English-to-${language} translator for Gracewood Industry, a CNC job-work and panel-processing workshop in Nagercoil, Tamil Nadu, India.`,
    'Translate each input string naturally, accurately and concisely for a trade/CNC job-work website read by customers, carpenters, interior designers and builders.',
    'Preserve exactly as written: brand and place names (Gracewood Industry, Nagercoil, Kanyakumari, Tirunelveli, CNC, DXF/DWG), numbers, prices and the ₹ symbol, phone numbers, emails, URLs, and placeholders such as {name}, {{count}}, %s.',
    'Do not add commentary, notes, explanations or extra text. Do not merge, split, reorder or omit items.',
    'Return strict JSON only, in the form {"translations":["..."]}, where the translations array has exactly the same length and order as the input strings array.',
  ].join(' ')

  const user = JSON.stringify({ targetLanguage, strings: texts })

  // Validate the response length; retry once on malformed output, then give up.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await client.generate({
        step: 'translate',
        system,
        user,
        temperature: 0.2,
      })
      const translations = parseTranslationsResponse(raw, texts.length)
      if (translations) return translations
    } catch {
      // Retry once, then the caller falls back to the source strings.
    }
  }
  return null
}

async function upsertTranslations(
  payload: LoosePayload,
  locale: TranslateLocale,
  entries: { text: string; translated: string }[],
): Promise<void> {
  const unique = new Map<string, { text: string; translated: string }>()
  for (const entry of entries) unique.set(translationKey(locale, entry.text), entry)
  const keys = [...unique.keys()]
  if (keys.length === 0) return

  const existing = new Map<string, TranslationDoc>()
  try {
    const found = await payload.find({
      collection: 'translations',
      where: { key: { in: keys } },
      limit: keys.length,
      depth: 0,
      pagination: false,
      overrideAccess: true,
    })
    for (const doc of found.docs) {
      if (typeof doc.key === 'string' && doc.id !== undefined && doc.id !== null) {
        existing.set(doc.key, doc)
      }
    }
  } catch {
    // Continue: create calls below will report duplicates if the lookup failed.
  }

  for (const [key, entry] of unique) {
    const doc = existing.get(key)
    try {
      if (doc && doc.id !== undefined && doc.id !== null) {
        if (doc.translated === entry.translated && doc.source === entry.text) continue
        await payload.update({
          collection: 'translations',
          id: doc.id,
          data: {
            key,
            locale,
            source: entry.text,
            translated: entry.translated,
          },
          depth: 0,
          overrideAccess: true,
        })
      } else {
        await payload.create({
          collection: 'translations',
          data: {
            key,
            locale,
            source: entry.text,
            translated: entry.translated,
          },
          overrideAccess: true,
        })
      }
    } catch {
      // Concurrent writer may have inserted the unique key first; update it instead.
      try {
        const latest = await payload.find({
          collection: 'translations',
          where: { key: { equals: key } },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })
        const winner = latest.docs[0]
        if (winner?.id !== undefined && winner?.id !== null) {
          await payload.update({
            collection: 'translations',
            id: winner.id,
            data: {
              source: entry.text,
              translated: entry.translated,
            },
            depth: 0,
            overrideAccess: true,
          })
        }
      } catch (error) {
        console.error(
          '[translate] Failed to store translation:',
          error instanceof Error ? error.message : error,
        )
      }
    }
  }
}

/**
 * Translate English strings into Tamil (`ta`) or Hindi (`hi`) for the public website.
 *
 * Resolution order: in-memory cache → bundled `public/i18n/${locale}.json` dictionary →
 * Payload `translations` collection → configured LLM (batched, validated, retried once).
 * Any string that cannot be translated is returned unchanged in English. API keys are
 * only used server-side and never exposed to callers.
 */
export async function translateTexts(
  texts: string[],
  locale: TranslateLocale,
): Promise<Record<string, string>> {
  const result: Record<string, string> = {}
  const pending: string[] = []
  const seen = new Set<string>()

  for (const text of texts) {
    if (typeof text !== 'string') continue
    if (Object.prototype.hasOwnProperty.call(result, text)) continue
    result[text] = text
    if (!text.trim() || seen.has(text)) continue
    seen.add(text)
    pending.push(text)
  }

  if (pending.length === 0) return result

  // 1. In-memory cache + bundled dictionary.
  const dictionary = await loadDictionary(locale)
  const missing: string[] = []
  for (const text of pending) {
    const cached = memoryCache.get(memoryKey(locale, text))
    if (typeof cached === 'string') {
      result[text] = cached
      continue
    }
    const bundled = dictionary[text]
    if (typeof bundled === 'string' && bundled.length > 0) {
      result[text] = bundled
      remember(locale, text, bundled)
      continue
    }
    missing.push(text)
  }

  if (missing.length === 0) return result

  // 2. Payload `translations` collection via Local API.
  const payload = await getPayloadClient()
  let remaining = missing
  if (payload) {
    try {
      const keys = missing.map((text) => translationKey(locale, text))
      const found = await payload.find({
        collection: 'translations',
        where: { key: { in: keys } },
        limit: keys.length,
        depth: 0,
        pagination: false,
        overrideAccess: true,
      })
      const byKey = new Map<string, TranslationDoc>()
      for (const doc of found.docs) {
        if (typeof doc.key === 'string') byKey.set(doc.key, doc)
      }
      const nextMissing: string[] = []
      for (const text of missing) {
        const doc = byKey.get(translationKey(locale, text))
        if (doc && typeof doc.translated === 'string' && doc.translated.length > 0) {
          result[text] = doc.translated
          remember(locale, text, doc.translated)
        } else {
          nextMissing.push(text)
        }
      }
      remaining = nextMissing
    } catch (error) {
      console.error(
        '[translate] Translation cache lookup failed:',
        error instanceof Error ? error.message : error,
      )
    }
  }

  if (remaining.length === 0) return result

  // 3. LLM translation for the remaining strings.
  const config = await resolveTranslationLlm(payload)
  if (!config) return result

  let client: LlmClient
  try {
    client = createLlmClient(config)
  } catch {
    return result
  }

  for (const batch of splitIntoBatches(remaining)) {
    const translations = await translateBatch(client, locale, batch)
    if (!translations) continue

    const entries: { text: string; translated: string }[] = []
    for (let index = 0; index < batch.length; index++) {
      const source = batch[index]
      const candidate = translations[index]
      const translated =
        typeof candidate === 'string' && candidate.trim().length > 0 ? candidate : source
      result[source] = translated
      remember(locale, source, translated)
      entries.push({ text: source, translated })
    }

    if (payload && entries.length > 0) {
      try {
        await upsertTranslations(payload, locale, entries)
      } catch (error) {
        console.error(
          '[translate] Failed to persist translations:',
          error instanceof Error ? error.message : error,
        )
      }
    }
  }

  return result
}

// ---------------------------------------------------------------------------
// Agent pipeline pre-warming
// ---------------------------------------------------------------------------

const TRANSLATABLE_BLOCK_KEYS = new Set([
  'title',
  'excerpt',
  'quickAnswer',
  'description',
  'seoTitle',
  'seoDescription',
  'text',
  'caption',
  'altText',
  'quote',
  'attribution',
  'role',
  'buttonLabel',
  'heading',
  'body',
])

function collectTranslatableStrings(value: unknown, out: Set<string>, key?: string): void {
  if (typeof value === 'string') {
    if (key && !TRANSLATABLE_BLOCK_KEYS.has(key)) return
    const trimmed = value.trim()
    if (trimmed.length < 2) return
    if (!/\p{L}/u.test(trimmed)) return
    if (/^https?:\/\//i.test(trimmed) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return
    out.add(trimmed)
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) collectTranslatableStrings(item, out)
    return
  }
  if (value && typeof value === 'object') {
    for (const [childKey, child] of Object.entries(value as Record<string, unknown>)) {
      collectTranslatableStrings(child, out, childKey)
    }
  }
}

/**
 * Pre-translate a freshly published Blog Post into Tamil and Hindi so `/ta/blog/...`
 * and `/hi/blog/...` render translated content immediately (translations are resolved
 * from the persistent `translations` collection by the client translator).
 * Never throws: failures are logged and the on-demand translation API still covers the post.
 */
export async function prewarmBlogPostTranslations(postId: number | string): Promise<void> {
  try {
    const payload = await getPayloadClient()
    if (!payload) return
    const found = await payload.find({
      collection: 'blog-posts',
      where: { id: { equals: postId } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const post = found.docs[0] as Record<string, unknown> | undefined
    if (!post) return

    const strings = new Set<string>()
    for (const field of ['title', 'excerpt', 'quickAnswer']) {
      collectTranslatableStrings(post[field], strings, field)
    }
    collectTranslatableStrings(post.keyTakeaways, strings)
    collectTranslatableStrings(post.seo, strings)
    collectTranslatableStrings(post.content, strings)

    const list = [...strings]
    if (list.length === 0) return
    await Promise.all([translateTexts(list, 'ta'), translateTexts(list, 'hi')])
  } catch (error) {
    console.error(
      '[translate] Failed to prewarm blog post translations:',
      error instanceof Error ? error.message : error,
    )
  }
}

/**
 * Look up translations from the bundled dictionary + persistent cache ONLY (never calls the LLM).
 * Used for render-critical SEO metadata so page generation stays fast and deterministic.
 */
export async function lookupCachedTranslations(
  texts: string[],
  locale: TranslateLocale,
): Promise<Record<string, string>> {
  const result: Record<string, string> = {}
  const dictionary = await loadDictionary(locale)
  const pending: string[] = []
  for (const text of texts) {
    if (typeof text !== 'string' || Object.prototype.hasOwnProperty.call(result, text)) continue
    result[text] = text
    if (!text.trim()) continue
    const cached = memoryCache.get(memoryKey(locale, text))
    if (typeof cached === 'string') {
      result[text] = cached
      continue
    }
    const bundled = dictionary[text]
    if (typeof bundled === 'string' && bundled.length > 0) {
      result[text] = bundled
      remember(locale, text, bundled)
      continue
    }
    pending.push(text)
  }
  if (pending.length === 0) return result

  const payload = await getPayloadClient()
  if (!payload) return result
  try {
    const keys = pending.map((text) => translationKey(locale, text))
    const found = await payload.find({
      collection: 'translations',
      where: { key: { in: keys } },
      limit: keys.length,
      depth: 0,
      pagination: false,
      overrideAccess: true,
    })
    const byKey = new Map<string, TranslationDoc>()
    for (const doc of found.docs) {
      if (typeof doc.key === 'string') byKey.set(doc.key, doc)
    }
    for (const text of pending) {
      const doc = byKey.get(translationKey(locale, text))
      if (doc && typeof doc.translated === 'string' && doc.translated.length > 0) {
        result[text] = doc.translated
        remember(locale, text, doc.translated)
      }
    }
  } catch (error) {
    console.error(
      '[translate] Cached metadata lookup failed:',
      error instanceof Error ? error.message : error,
    )
  }
  return result
}
