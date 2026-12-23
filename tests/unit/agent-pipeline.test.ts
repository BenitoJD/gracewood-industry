// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { createMockServices } from '@/agent/mock'
import { hashImageBytes } from '@/agent/hash'
import { formatImageCaption, runDailyAgent } from '@/agent/pipeline'
import type { AgentDraftRecord, AgentRunRecord, AgentStore, SourcedImage } from '@/agent/types'

const NOW = new Date('2026-12-20T13:00:00.000Z')
const ENV = { AGENT_TIMEZONE: 'Asia/Kolkata', NEXT_PUBLIC_SITE_URL: 'https://gracewood.test/' }

const makeImage = (name: string): SourcedImage => {
  const buffer = Buffer.alloc(1200, 1)
  buffer.write(`image:${name}`, 0, 'utf8')
  return {
    buffer,
    filename: `agent-${name}.jpg`,
    mimeType: 'image/jpeg',
    alt: `${name} alt`,
    caption: `${name} caption`,
    credit: 'Test Photographer / Unsplashtest',
    sourceUrl: `https://example.com/images/${name}`,
    license: 'CC0 1.0',
  }
}

function makeStore(overrides: Partial<AgentStore> = {}) {
  const state = {
    titles: [] as string[],
    draftToday: null as { id: number; title?: string | null } | null,
    existingSlugs: new Set<string>(),
    categories: [{ id: 5, slug: 'kitchen-ideas', name: 'Kitchen Ideas' }],
    media: [] as SourcedImage[],
    drafts: [] as AgentDraftRecord[],
    runs: [] as AgentRunRecord[],
    slugChecks: [] as string[],
    findSinceCalls: 0,
    findSinceArguments: [] as Date[],
  }
  const store: AgentStore = {
    findExistingTitles: async () => state.titles,
    findAiDraftSince: async (since) => {
      state.findSinceCalls++
      state.findSinceArguments.push(since)
      return state.draftToday
    },
    slugExists: async (slug) => {
      state.slugChecks.push(slug)
      return state.existingSlugs.has(slug)
    },
    listCategories: async () => state.categories,
    findOrCreateAuthor: async () => 7,
    createMedia: async (image) => {
      state.media.push(image)
      return { id: state.media.length }
    },
    createDraft: async (input) => {
      state.drafts.push(input)
      return { id: 42 }
    },
    logRun: async (run) => {
      state.runs.push(run)
    },
    ...overrides,
  }
  return { store, state }
}

describe('formatImageCaption', () => {
  it('keeps the base caption clean without appending public photo credits', () => {
    const image = makeImage('hero')
    expect(formatImageCaption('A calm kitchen.', image)).toBe('A calm kitchen.')
    expect(formatImageCaption('   ', image)).toBe('')
    expect(formatImageCaption('Caption', image)).toBe('Caption')
  })
})

describe('runDailyAgent', () => {
  it('publishes by default with blocks, sources, images and logs a success run', async () => {
    const { store, state } = makeStore()
    const services = createMockServices()
    const imageCalls: { query: string; excludeUrls?: string[]; alt: string }[] = []
    const images = [makeImage('kitchen-hero'), makeImage('kitchen-detail')]
    services.images = {
      findImage: async (input) => {
        imageCalls.push({ query: input.query, excludeUrls: input.excludeUrls, alt: input.alt })
        return images.shift() ?? null
      },
    }

    const result = await runDailyAgent({ store, services, env: ENV, now: NOW })

    expect(result).toMatchObject({
      status: 'created',
      postId: 42,
      slug: 'clean-cut-list-cnc-job-work-rework',
      sources: 2,
      images: 2,
      published: true,
      slot: 'evening',
      adminUrl: 'https://gracewood.test/admin/collections/blog-posts/42',
      publicUrl: 'https://gracewood.test/blog/clean-cut-list-cnc-job-work-rework',
    })
    expect(state.findSinceCalls).toBe(1)
    expect(state.drafts).toHaveLength(1)
    const draft = state.drafts[0]
    expect(state.drafts[0].status).toBe('published')
    expect(draft).toMatchObject({
      title: 'How a Clean Cut List Cuts CNC Job-Work Rework',
      categoryId: 5,
      authorId: 7,
      heroImageId: 1,
      readTimeMinutes: 1,
      status: 'published',
    })
    expect(draft.aiSources).toEqual([
      {
        title: 'Clean cut lists speed up CNC panel job work',
        url: 'https://example.com/guides/cnc-cut-lists',
        publisher: 'Example Guides',
      },
      {
        title: 'Why edge-band allowance matters for nesting',
        url: 'https://example.com/guides/edge-band-allowance',
        publisher: 'Example Guides',
      },
    ])
    expect(draft.keyTakeaways).toHaveLength(4)

    // Lexical content contains our custom blocks and an inline image block with credit
    const contentJson = JSON.stringify(draft.content)
    expect(contentJson).toContain('"blockType":"callout"')
    expect(contentJson).toContain('"blockType":"quote"')
    expect(contentJson).toContain('"blockType":"ctaBanner"')
    expect(contentJson).toContain('"blockType":"imageWithCaption"')
    expect(contentJson).toContain('"image":2')
    expect(contentJson).not.toContain('Photo:')
    expect(draft.slotKey).toBe('2026-12-20:evening')

    // Two images saved to Media; inline query excludes the hero image URL
    expect(state.media).toHaveLength(2)
    expect(imageCalls).toHaveLength(2)
    expect(imageCalls[1].excludeUrls).toEqual(['https://example.com/images/kitchen-hero'])

    expect(state.runs).toHaveLength(1)
    expect(state.runs[0]).toMatchObject({
      status: 'success',
      postId: 42,
      model: 'mock',
      slotKey: '2026-12-20:evening',
    })
    expect(state.runs[0].summary).toContain('Published')
    expect(state.runs[0].summary).not.toContain('Draft')
    expect(state.runs[0].summary).toContain('2 image(s)')
    expect(state.runs[0].summary).toContain('2 source(s)')
  })

  it('creates a draft when publish is false and logs Draft wording', async () => {
    const { store, state } = makeStore()

    const result = await runDailyAgent({
      store,
      services: createMockServices(),
      env: ENV,
      now: NOW,
      publish: false,
    })

    expect(result).toMatchObject({ status: 'created', published: false, slot: 'evening' })
    expect(state.drafts).toHaveLength(1)
    expect(state.drafts[0].status).toBe('draft')
    expect(state.runs).toHaveLength(1)
    expect(state.runs[0].summary).toContain('Draft')
    expect(state.runs[0].summary).not.toContain('Published')
  })

  it('reads AGENT_AUTO_PUBLISH from env and lets the explicit publish option override it', async () => {
    const envDisabled = makeStore()
    const draftResult = await runDailyAgent({
      store: envDisabled.store,
      services: createMockServices(),
      env: { ...ENV, AGENT_AUTO_PUBLISH: 'FALSE' },
      now: NOW,
    })
    expect(draftResult).toMatchObject({ status: 'created', published: false })
    expect(envDisabled.state.drafts[0].status).toBe('draft')

    const explicitPublish = makeStore()
    const publishedResult = await runDailyAgent({
      store: explicitPublish.store,
      services: createMockServices(),
      env: { ...ENV, AGENT_AUTO_PUBLISH: 'off' },
      now: NOW,
      publish: true,
    })
    expect(publishedResult).toMatchObject({ status: 'created', published: true })
    expect(explicitPublish.state.drafts[0].status).toBe('published')
  })

  it('skips without calling services when an AI post was already created this slot', async () => {
    const { store, state } = makeStore({
      findAiDraftSince: async () => {
        state.findSinceCalls++
        return { id: 9, title: 'Existing draft' }
      },
    })
    const services = createMockServices()
    const llm = vi.fn(async () => {
      throw new Error('should not be called')
    })
    services.llm = { generate: llm }

    const result = await runDailyAgent({ store, services, env: ENV, now: NOW })

    expect(result).toEqual({
      status: 'skipped',
      reason: 'already-created-this-slot',
      slot: 'evening',
      postId: 9,
      title: 'Existing draft',
    })
    expect(llm).not.toHaveBeenCalled()
    expect(state.drafts).toHaveLength(0)
    expect(state.runs).toHaveLength(1)
    expect(state.runs[0]).toMatchObject({ status: 'skipped', postId: 9 })
  })

  it('uses the persisted slot key for dedupe when the store supports it', async () => {
    const testedKeys: string[] = []
    const { store, state } = makeStore()
    store.findAiPostBySlotKey = async (slotKey, fallbackSince) => {
      testedKeys.push(slotKey)
      return slotKey === '2026-12-20:evening' && fallbackSince
        ? { id: 77, title: 'Existing evening post' }
        : null
    }
    const services = createMockServices()
    const llm = vi.fn(async () => {
      throw new Error('should not be called')
    })
    services.llm = { generate: llm }

    const result = await runDailyAgent({ store, services, env: ENV, now: NOW })

    expect(testedKeys).toEqual(['2026-12-20:evening'])
    expect(state.findSinceCalls).toBe(0)
    expect(result).toEqual({
      status: 'skipped',
      reason: 'already-created-this-slot',
      slot: 'evening',
      postId: 77,
      title: 'Existing evening post',
    })
    expect(state.runs[0]).toMatchObject({
      status: 'skipped',
      postId: 77,
      slotKey: '2026-12-20:evening',
    })
    expect(llm).not.toHaveBeenCalled()
  })

  it('skips without starting work when another process holds the slot lock', async () => {
    const { store, state } = makeStore()
    const release = vi.fn()
    const client = {
      query: vi.fn(async () => ({ rows: [{ acquired: false }] })),
      release,
    }
    const payload = {
      db: { pool: { connect: vi.fn(async () => client) } },
    } as never

    const result = await runDailyAgent({
      store,
      payload,
      services: createMockServices(),
      env: ENV,
      now: NOW,
    })

    expect(result).toEqual({
      status: 'skipped',
      reason: 'already-running-this-slot',
      slot: 'evening',
    })
    expect(state.drafts).toHaveLength(0)
    expect(state.runs).toHaveLength(0)
    expect(release).toHaveBeenCalledTimes(1)
  })

  it('never reuses an image already stored in Media, by source URL or identical bytes', async () => {
    const { store, state } = makeStore()
    const previouslyUsed = makeImage('already-used')
    const freshHero = makeImage('fresh-hero')
    const freshInline = makeImage('fresh-inline')
    store.getUsedImageReferences = async () => ({
      sourceUrls: ['https://example.com/images/used-source'],
      contentHashes: [hashImageBytes(previouslyUsed.buffer)],
    })
    const calls: { query: string; excludeUrls?: string[] }[] = []
    const services = createMockServices()
    const queue: SourcedImage[] = [
      {
        ...previouslyUsed,
        sourceUrl: 'https://example.com/images/different-source-same-bytes',
      },
      freshHero,
      freshInline,
    ]
    services.images = {
      findImage: async (input) => {
        calls.push({ query: input.query, excludeUrls: input.excludeUrls })
        return queue.shift() ?? null
      },
    }

    const result = await runDailyAgent({ store, services, env: ENV, now: NOW })

    expect(result.status).toBe('created')
    if (result.status !== 'created') throw new Error('expected created post')
    expect(result.images).toBe(2)
    expect(state.media.map((image) => image.sourceUrl)).toEqual([
      freshHero.sourceUrl,
      freshInline.sourceUrl,
    ])
    // Existing Media URLs are excluded from the very first search.
    expect(calls[0]?.excludeUrls).toContain('https://example.com/images/used-source')
    // The byte-identical duplicate is rejected and its source blocked on retry.
    expect(calls[1]?.excludeUrls).toContain(
      'https://example.com/images/different-source-same-bytes',
    )
    // The accepted hero is also excluded while picking the inline image.
    expect(calls[2]?.excludeUrls).toContain(freshHero.sourceUrl)
    expect(state.media.map((image) => image.contentHash)).toEqual([
      hashImageBytes(freshHero.buffer),
      hashImageBytes(freshInline.buffer),
    ])
  })

  it('uses local morning and evening slots for the dedupe window', async () => {
    const morning = makeStore()
    const morningResult = await runDailyAgent({
      store: morning.store,
      services: createMockServices(),
      env: ENV,
      now: new Date('2026-12-20T03:00:00.000Z'), // 08:30 IST
    })
    expect(morningResult).toMatchObject({ status: 'created', slot: 'morning' })
    expect(morning.state.findSinceArguments[0].toISOString()).toBe('2026-12-19T18:30:00.000Z')

    const evening = makeStore()
    const eveningResult = await runDailyAgent({
      store: evening.store,
      services: createMockServices(),
      env: ENV,
      now: new Date('2026-12-20T12:30:00.000Z'), // 18:00 IST — evening slot is due
    })
    expect(eveningResult).toMatchObject({ status: 'created', slot: 'evening' })
    expect(evening.state.findSinceArguments[0].toISOString()).toBe('2026-12-20T06:30:00.000Z')

    // Before 18:00 IST the latest due slot is still the morning slot, even though the old
    // half-day heuristic used noon. This keeps manual/API runs aligned with the scheduler.
    const afternoon = makeStore()
    const afternoonResult = await runDailyAgent({
      store: afternoon.store,
      services: createMockServices(),
      env: ENV,
      now: new Date('2026-12-20T09:30:00.000Z'), // 15:00 IST
    })
    expect(afternoonResult).toMatchObject({ status: 'created', slot: 'morning' })
    expect(afternoon.state.findSinceArguments[0].toISOString()).toBe('2026-12-19T18:30:00.000Z')
    expect(afternoon.state.drafts[0].slotKey).toBe('2026-12-20:morning')

    // Explicit slot from the scheduled workflow stays deterministic even if GitHub cron is delayed.
    const delayed = makeStore()
    const delayedResult = await runDailyAgent({
      store: delayed.store,
      services: createMockServices(),
      env: ENV,
      now: new Date('2026-12-20T06:30:00.000Z'), // 12:00 IST would normally be evening
      slot: 'morning',
    })
    expect(delayedResult).toMatchObject({ status: 'created', slot: 'morning' })
    expect(delayed.state.findSinceArguments[0].toISOString()).toBe('2026-12-19T18:30:00.000Z')

    // An evening run delayed past midnight resolves to yesterday evening, not a future noon.
    const delayedEvening = makeStore()
    const delayedEveningResult = await runDailyAgent({
      store: delayedEvening.store,
      services: createMockServices(),
      env: ENV,
      now: new Date('2026-12-22T20:30:00.000Z'), // 02:00 IST on Dec 23
      slot: 'evening',
    })
    expect(delayedEveningResult).toMatchObject({ status: 'created', slot: 'evening' })
    expect(delayedEvening.state.findSinceArguments[0].toISOString()).toBe(
      '2026-12-22T06:30:00.000Z',
    )
    expect(delayedEvening.state.drafts[0].slotKey).toBe('2026-12-22:evening')
  })

  it('bypasses the daily check with force and resolves slug collisions', async () => {
    const { store, state } = makeStore()
    state.existingSlugs.add('clean-cut-list-cnc-job-work-rework')
    state.existingSlugs.add('clean-cut-list-cnc-job-work-rework-2')

    const result = await runDailyAgent({
      store,
      services: createMockServices(),
      env: ENV,
      now: NOW,
      force: true,
    })

    expect(result.status).toBe('created')
    if (result.status === 'created')
      expect(result.slug).toBe('clean-cut-list-cnc-job-work-rework-3')
    expect(state.findSinceCalls).toBe(0)
    expect(state.slugChecks).toEqual([
      'clean-cut-list-cnc-job-work-rework',
      'clean-cut-list-cnc-job-work-rework-2',
      'clean-cut-list-cnc-job-work-rework-3',
    ])
  })

  it('continues without images and records warnings when image sourcing fails', async () => {
    const { store, state } = makeStore()
    const services = createMockServices()
    services.images = {
      findImage: async () => {
        throw new Error('Openverse timed out')
      },
    }

    const result = await runDailyAgent({ store, services, env: ENV, now: NOW })

    expect(result.status).toBe('created')
    if (result.status === 'created') expect(result.images).toBe(0)
    expect(state.drafts[0].heroImageId).toBeNull()
    expect(JSON.stringify(state.drafts[0].content)).not.toContain('"blockType":"imageWithCaption"')
    expect(state.runs[0].summary).toContain('Openverse timed out')
  })

  it('logs a failed run and rethrows when research fails', async () => {
    const { store, state } = makeStore()
    const services = createMockServices()
    services.research = {
      collect: async () => {
        throw new Error('network down')
      },
    }

    await expect(runDailyAgent({ store, services, env: ENV, now: NOW })).rejects.toThrow(
      'network down',
    )
    expect(state.drafts).toHaveLength(0)
    expect(state.runs).toHaveLength(1)
    expect(state.runs[0]).toMatchObject({ status: 'failed', topic: 'Daily agent run failed' })
    expect(state.runs[0].error).toContain('network down')
  })

  it('runs hermetically in mock mode without any LLM keys or network services', async () => {
    const { store, state } = makeStore()
    const result = await runDailyAgent({ store, env: ENV, now: NOW, mock: true })
    expect(result.status).toBe('created')
    expect(state.drafts).toHaveLength(1)
    expect(state.runs[0]).toMatchObject({ status: 'success', model: 'mock' })
    expect(state.media).toHaveLength(0)
  })
})
