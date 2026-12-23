import type { Payload } from 'payload'
import { generateArticle, generatePlan } from './generate'
import { createImageService, createLibraryImageService } from './images'
import { createTinyFishImageService } from './tinyfish-images'
import { decryptSecret, isEncryptedSecret } from './secrets'
import { resolveLlmConfig, createLlmClient, llmModelFromEnv } from './llm'
import { createMockServices } from './mock'
import { buildLexicalContent } from './lexical'
import { isSafeHttpUrl, createResearchService } from './research'
import { countWordsInBlocks, slugifyTitle } from './schema'
import { createPayloadAgentStore, loadAgentPayload } from './store'
import { hashImageBytes } from './hash'
import { tryAcquireAgentSlotLock } from './lock'
import { formatLocalDate, startOfSlotInTimeZone } from './time'
import type {
  AgentEnv,
  AgentRunRecord,
  AgentServices,
  AgentStore,
  AiSource,
  DailyAgentResult,
  SourcedImage,
} from './types'

export type RunDailyAgentOptions = {
  /** Override persistence (tests). */
  store?: AgentStore
  /** Override LLM / research / image services (tests, mock runs). */
  services?: AgentServices
  /** Existing Payload instance for the default store (CLI script). */
  payload?: Payload
  env?: AgentEnv
  /** Fixed clock for tests. */
  now?: Date
  /** Allow a second post in the same day/slot. */
  force?: boolean
  /** Hermetic mock mode (no network, no LLM key needed). */
  mock?: boolean
  /** Override auto-publish behavior. Defaults to env AGENT_AUTO_PUBLISH (true unless 0/false/no/off). */
  publish?: boolean
  /** Explicit slot override (e.g. from the scheduled workflow). Defaults to local morning/evening based on `now`. */
  slot?: 'morning' | 'evening'
}

function isTruthy(value: string | undefined): boolean {
  return Boolean(value && ['1', 'true', 'yes', 'on'].includes(value.toLowerCase()))
}

function resolvePublish(option: boolean | undefined, env: AgentEnv): boolean {
  if (typeof option === 'boolean') return option
  const raw = env.AGENT_AUTO_PUBLISH
  if (raw === undefined) return true
  const normalized = raw.trim().toLowerCase()
  if (!normalized) return true
  return !['0', 'false', 'no', 'off'].includes(normalized)
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

async function createProductionServices(env: AgentEnv, store: AgentStore): Promise<AgentServices> {
  let settings = null
  if (store.getAgentSettings) {
    try {
      settings = await store.getAgentSettings()
    } catch (error) {
      console.warn(
        '[agent:daily] could not read admin agent settings, using env config:',
        errorMessage(error),
      )
    }
  }
  const llmConfig = resolveLlmConfig(settings, env)
  let tinyfishKey = (env.TINYFISH_API_KEY || '').trim()
  const savedTinyfishKey =
    typeof settings?.tinyfishApiKey === 'string' ? settings.tinyfishApiKey.trim() : ''
  if (savedTinyfishKey) {
    try {
      tinyfishKey = isEncryptedSecret(savedTinyfishKey)
        ? decryptSecret(savedTinyfishKey)
        : savedTinyfishKey
    } catch (error) {
      console.warn('[agent:daily] could not decrypt saved TinyFish key:', errorMessage(error))
    }
  }
  const effectiveEnv: AgentEnv = { ...env, TINYFISH_API_KEY: tinyfishKey || undefined }
  const tinyfishImages = tinyfishKey ? createTinyFishImageService(effectiveEnv) : null
  const provider = (effectiveEnv.AGENT_IMAGE_PROVIDER || '').trim().toLowerCase()
  const imagesDisabled = provider === 'none' || provider === 'off' || provider === 'false'
  // Always try internet sources first (Openverse/Wikimedia -> TinyFish -> library) unless disabled.
  const baseProvider =
    provider === 'openverse' || provider === 'wikimedia' || provider === 'commons'
      ? provider
      : 'internet'
  const baseImages = createImageService(
    { ...effectiveEnv, AGENT_IMAGE_PROVIDER: baseProvider },
    { skipLibraryFallback: Boolean(tinyfishImages) },
  )
  let images = baseImages
  if (!imagesDisabled) {
    // Even if Openverse/Wikimedia are rate-limited or return nothing under the attribution-free
    // licence filter, try TinyFish image search (free Hobby-plan key) and then a real Gracewood
    // workshop/library photo as the final fallback so every post gets an image.
    const libraryFallback = createLibraryImageService(effectiveEnv, { genericFallback: true })
    images = {
      async findImage(input) {
        try {
          const found = await baseImages.findImage(input)
          if (found) return found
        } catch (error) {
          console.warn(
            '[agent:daily] primary image search failed, trying TinyFish/library:',
            errorMessage(error),
          )
        }
        if (tinyfishImages) {
          try {
            const found = await tinyfishImages.findImage(input)
            if (found) return found
          } catch (error) {
            console.warn(
              '[agent:daily] TinyFish image search failed, using library fallback:',
              errorMessage(error),
            )
          }
        }
        return libraryFallback.findImage(input)
      },
    }
  }
  return {
    llm: createLlmClient(llmConfig),
    research: createResearchService(effectiveEnv),
    images,
    model: llmConfig.model,
  }
}

export function formatImageCaption(baseCaption: string, _image?: SourcedImage): string {
  return baseCaption.trim()
}

async function logRunSafe(store: AgentStore, run: AgentRunRecord): Promise<void> {
  try {
    await store.logRun(run)
  } catch (error) {
    console.error('[agent:daily] failed to write agent run log:', errorMessage(error))
  }
}

async function uniqueSlug(store: AgentStore, desired: string): Promise<string> {
  const base = slugifyTitle(desired)
  let candidate = base
  for (let n = 2; n <= 50; n++) {
    if (!(await store.slugExists(candidate))) return candidate
    const suffix = `-${n}`
    candidate = `${base.slice(0, Math.max(1, 70 - suffix.length))}${suffix}`
  }
  return `${base.slice(0, 55)}-${Date.now().toString(36)}`
}

type UsedImageTracker = { urls: Set<string>; hashes: Set<string> }

/**
 * Try the article's preferred visual query first, then fall back to planned queries, while
 * guaranteeing that an image already stored in Media is never reused (by source URL or by
 * identical image bytes).
 */
async function findUniqueImageWithFallbacks(
  images: AgentServices['images'],
  queries: (string | null | undefined)[],
  input: { alt: string; caption: string; excludeUrls?: string[] },
  used: UsedImageTracker,
): Promise<SourcedImage | null> {
  const uniqueQueries = Array.from(
    new Set(
      queries
        .map((query) => (query || '').trim())
        .filter((query): query is string => Boolean(query)),
    ),
  )
  const excluded = new Set<string>(used.urls)
  for (const url of input.excludeUrls ?? []) {
    if (url) excluded.add(url)
  }
  let lastError: unknown = null
  for (const query of uniqueQueries) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const found = await images.findImage({
          alt: input.alt,
          caption: input.caption,
          query,
          excludeUrls: Array.from(excluded),
        })
        if (!found) break
        const contentHash = hashImageBytes(found.buffer)
        if (!used.hashes.has(contentHash) && !used.urls.has(found.sourceUrl)) {
          used.urls.add(found.sourceUrl)
          used.hashes.add(contentHash)
          return { ...found, contentHash }
        }
        // Same bytes or same source already used: block it and ask the service for another.
        if (found.sourceUrl) excluded.add(found.sourceUrl)
      } catch (error) {
        lastError = error
        break
      }
    }
  }
  if (lastError) throw lastError
  return null
}

/**
 * Daily content agent pipeline:
 * research the web → plan a trade-focused topic → write a workshop-grounded article →
 * source licensed images → build Lexical content with our content blocks →
 * publish the article (aiGenerated = true) by default, or save a draft when publish is false
 * / AGENT_AUTO_PUBLISH is disabled, then log the run.
 */
export async function runDailyAgent(options: RunDailyAgentOptions = {}): Promise<DailyAgentResult> {
  const env = options.env ?? process.env
  const mock = options.mock ?? isTruthy(env.AGENT_MOCK)
  const timezone = env.AGENT_TIMEZONE || 'Asia/Kolkata'
  const now = options.now ? new Date(options.now) : new Date()
  const startedAt = now
  const { slot, since, key: slotKey } = startOfSlotInTimeZone(now, timezone, options.slot)
  const publish = resolvePublish(options.publish, env)
  const store = options.store ?? createPayloadAgentStore(options.payload)
  const adminBase = (env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '')
  let modelForLog = options.services?.model ?? (mock ? 'mock' : llmModelFromEnv(env))

  try {
    let payload = options.payload ?? null
    if (!options.store && !payload) payload = await loadAgentPayload()

    const execute = async (): Promise<DailyAgentResult> => {
      if (!options.force) {
        const existing = store.findAiPostBySlotKey
          ? await store.findAiPostBySlotKey(slotKey, since)
          : await store.findAiDraftSince(since)
        const completed =
          !existing && store.hasCompletedSlotRun ? await store.hasCompletedSlotRun(slotKey) : false
        if (existing || completed) {
          await logRunSafe(store, {
            status: 'skipped',
            startedAt,
            finishedAt: new Date(),
            topic: `Skipped: AI content already created this ${slot}`,
            model: 'skipped',
            postId: existing?.id,
            slotKey,
            summary: existing
              ? `An AI post created this ${slot} already exists (#${existing.id}${existing.title ? `: ${existing.title}` : ''}).`
              : `A completed run already exists for this ${slot} (its post was removed).`,
          })
          return {
            status: 'skipped',
            reason: 'already-created-this-slot',
            slot,
            postId: existing?.id,
            title: existing?.title ?? undefined,
          }
        }
      }

      const services =
        options.services ??
        (mock ? createMockServices() : await createProductionServices(env, store))
      modelForLog = services.model
      const today = formatLocalDate(now, timezone)

      const [existingTitles, categories] = await Promise.all([
        store.findExistingTitles(150),
        store.listCategories(),
      ])
      const research = await services.research.collect({ existingTitles })
      if (!research.signals.length) throw new Error('Web research returned no usable trend signals')

      const plan = await generatePlan(services.llm, { research, existingTitles, categories, today })

      const signalUrls = new Set(research.signals.map((signal) => signal.url))
      let chosenUrls = plan.sourceUrls.filter((url) => isSafeHttpUrl(url) && signalUrls.has(url))
      if (!chosenUrls.length) chosenUrls = research.signals.slice(0, 3).map((signal) => signal.url)
      chosenUrls = Array.from(new Set(chosenUrls)).slice(0, 6)
      const chosenSet = new Set(chosenUrls)
      const chosenSignals = research.signals.filter((signal) => chosenSet.has(signal.url))
      const chosenArticles = research.articles.filter((article) => chosenSet.has(article.url))

      const article = await generateArticle(services.llm, {
        plan,
        today,
        research,
        sources: { signals: chosenSignals, articles: chosenArticles },
        categories,
      })

      const title = article.title.trim()
      const slug = await uniqueSlug(store, article.slug || title)

      const categorySlug = (article.categorySlug || '').trim().toLowerCase()
      const category =
        categories.find((item) => item.slug.toLowerCase() === categorySlug) ??
        categories.find((item) => item.slug.toLowerCase() === plan.keywords[0]?.toLowerCase()) ??
        categories[0] ??
        null
      const authorId = await store.findOrCreateAuthor()

      const sourceMap = new Map<string, AiSource>()
      for (const signal of chosenSignals) {
        sourceMap.set(signal.url, {
          title: signal.title,
          url: signal.url,
          publisher: signal.source,
        })
      }
      for (const url of article.sourceUrls) {
        if (isSafeHttpUrl(url) && signalUrls.has(url) && !sourceMap.has(url)) {
          const signal = research.signals.find((item) => item.url === url)
          sourceMap.set(url, { title: signal?.title, url, publisher: signal?.source })
        }
      }
      const aiSources = Array.from(sourceMap.values()).slice(0, 8)

      const warnings: string[] = []
      let heroImageId: number | null = null
      let heroImage: SourcedImage | null = null
      let inlineImageId: number | null = null
      let inlineImage: SourcedImage | null = null

      const usedReferences = store.getUsedImageReferences
        ? await store.getUsedImageReferences()
        : { sourceUrls: [], contentHashes: [] }
      const usedImages: UsedImageTracker = {
        urls: new Set(usedReferences.sourceUrls.filter(Boolean)),
        hashes: new Set(usedReferences.contentHashes.filter(Boolean)),
      }

      const heroQueries = [
        article.heroImageQuery,
        ...(plan.imageQueries || []).slice(0, 2),
        `${plan.topic} CNC panel workshop`,
      ]
      try {
        heroImage = await findUniqueImageWithFallbacks(
          services.images,
          heroQueries,
          {
            alt: `${title} — Gracewood Industry, Nagercoil`,
            caption: title,
          },
          usedImages,
        )
        if (heroImage) {
          const media = await store.createMedia(heroImage)
          if (media?.id) heroImageId = media.id
          else warnings.push('hero image could not be saved to Media')
        } else {
          warnings.push('hero image skipped: no unused image available')
        }
      } catch (error) {
        warnings.push(`hero image failed: ${errorMessage(error)}`)
      }

      const inlineQueries = [
        article.inlineImageQuery,
        ...(plan.imageQueries || []).slice(1, 3),
        plan.imageQueries?.[0],
        `${plan.topic} panel detail`,
      ]
      try {
        inlineImage = await findUniqueImageWithFallbacks(
          services.images,
          inlineQueries,
          {
            alt: article.inlineImageCaption || `${plan.topic} panel detail`,
            caption: article.inlineImageCaption || title,
          },
          usedImages,
        )
        if (inlineImage) {
          const media = await store.createMedia(inlineImage)
          if (media?.id) inlineImageId = media.id
          else warnings.push('inline image could not be saved to Media')
        } else {
          warnings.push('inline image skipped: no unused image available')
        }
      } catch (error) {
        warnings.push(`inline image failed: ${errorMessage(error)}`)
      }

      const lexicalContent = buildLexicalContent(
        article.blocks,
        inlineImageId && inlineImage
          ? {
              mediaId: inlineImageId,
              altText: inlineImage.alt,
              caption: formatImageCaption(
                article.inlineImageCaption || 'A closer look at the machined panel.',
                inlineImage,
              ),
              insertAfter: 2,
            }
          : undefined,
      )
      const readTimeMinutes = Math.max(1, Math.round(countWordsInBlocks(article.blocks) / 200))

      const draft = await store.createDraft({
        title,
        slug,
        excerpt: article.excerpt,
        quickAnswer: article.quickAnswer,
        keyTakeaways: article.keyTakeaways,
        categoryId: category?.id ?? null,
        authorId,
        heroImageId,
        content: lexicalContent,
        publishedAt: now,
        readTimeMinutes,
        seoTitle: article.seoTitle || title.slice(0, 60),
        seoDescription: article.seoDescription || article.excerpt.slice(0, 155),
        aiSources,
        status: publish ? 'published' : 'draft',
        slotKey,
      })

      const imagesCount = Number(Boolean(heroImageId)) + Number(Boolean(inlineImageId))
      const warningsText = warnings.length ? ` Warnings: ${warnings.join('; ')}` : ''
      const summary = publish
        ? `Published "${title}" with ${imagesCount} image(s) and ${aiSources.length} source(s).${warningsText}`
        : `Draft "${title}" created with ${imagesCount} image(s) and ${aiSources.length} source(s).${warningsText} Review and publish from Blog Posts.`
      await logRunSafe(store, {
        status: 'success',
        startedAt,
        finishedAt: new Date(),
        topic: plan.topic,
        model: services.model,
        postId: draft.id,
        slotKey,
        summary,
      })

      return {
        status: 'created',
        postId: draft.id,
        title,
        slug,
        adminUrl: `${adminBase}/admin/collections/blog-posts/${draft.id}`,
        publicUrl: `${adminBase}/blog/${slug}`,
        topic: plan.topic,
        sources: aiSources.length,
        images: imagesCount,
        published: publish,
        slot,
      }
    }

    if (payload) {
      const lock = await tryAcquireAgentSlotLock(payload, `daily:${slotKey}`)
      if (!lock.acquired) {
        return { status: 'skipped', reason: 'already-running-this-slot', slot }
      }
      try {
        return await execute()
      } finally {
        await lock.release()
      }
    }
    return await execute()
  } catch (error) {
    await logRunSafe(store, {
      status: 'failed',
      startedAt,
      finishedAt: new Date(),
      topic: 'Daily agent run failed',
      model: modelForLog,
      slotKey,
      error: errorMessage(error).slice(0, 900),
    })
    throw error
  }
}
