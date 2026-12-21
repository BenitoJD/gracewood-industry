// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { createMockServices } from '@/agent/mock'
import { formatImageCaption, runDailyAgent } from '@/agent/pipeline'
import type {
  AgentDraftRecord,
  AgentRunRecord,
  AgentStore,
  SourcedImage,
} from '@/agent/types'

const NOW = new Date('2026-12-20T10:00:00.000Z')
const ENV = { AGENT_TIMEZONE: 'Asia/Kolkata', NEXT_PUBLIC_SITE_URL: 'https://gracewood.test/' }

const makeImage = (name: string): SourcedImage => ({
  buffer: Buffer.alloc(1200, 1),
  filename: `agent-${name}.jpg`,
  mimeType: 'image/jpeg',
  alt: `${name} alt`,
  caption: `${name} caption`,
  credit: 'Test Photographer / Unsplashtest',
  sourceUrl: `https://example.com/images/${name}`,
  license: 'CC0 1.0',
})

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
  }
  const store: AgentStore = {
    findExistingTitles: async () => state.titles,
    findAiDraftSince: async () => {
      state.findSinceCalls++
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
  it('appends credit and license to the base caption', () => {
    const image = makeImage('hero')
    expect(formatImageCaption('A calm kitchen.', image)).toBe(
      'A calm kitchen. Photo: Test Photographer / Unsplashtest (CC0 1.0).',
    )
    expect(formatImageCaption('   ', image)).toBe('Photo: Test Photographer / Unsplashtest (CC0 1.0).')
    expect(formatImageCaption('Caption', { ...image, credit: '', license: '' })).toBe('Caption')
  })
})

describe('runDailyAgent', () => {
  it('creates an unpublished draft with blocks, sources, images and logs a success run', async () => {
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
      adminUrl: 'https://gracewood.test/admin/collections/blog-posts/42',
      publicUrl: 'https://gracewood.test/blog/clean-cut-list-cnc-job-work-rework',
    })
    expect(state.findSinceCalls).toBe(1)
    expect(state.drafts).toHaveLength(1)
    const draft = state.drafts[0]
    expect(draft).toMatchObject({
      title: 'How a Clean Cut List Cuts CNC Job-Work Rework',
      categoryId: 5,
      authorId: 7,
      heroImageId: 1,
      readTimeMinutes: 1,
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
    expect(contentJson).toContain('Photo: Test Photographer / Unsplashtest (CC0 1.0).')

    // Two images saved to Media; inline query excludes the hero image URL
    expect(state.media).toHaveLength(2)
    expect(imageCalls).toHaveLength(2)
    expect(imageCalls[1].excludeUrls).toEqual(['https://example.com/images/kitchen-hero'])

    expect(state.runs).toHaveLength(1)
    expect(state.runs[0]).toMatchObject({ status: 'success', postId: 42, model: 'mock' })
    expect(state.runs[0].summary).toContain('2 image(s)')
    expect(state.runs[0].summary).toContain('2 source(s)')
  })

  it('skips without calling services when an AI draft was already created today', async () => {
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

    expect(result).toEqual({ status: 'skipped', reason: 'already-created-today', postId: 9, title: 'Existing draft' })
    expect(llm).not.toHaveBeenCalled()
    expect(state.drafts).toHaveLength(0)
    expect(state.runs).toHaveLength(1)
    expect(state.runs[0]).toMatchObject({ status: 'skipped', postId: 9 })
  })

  it('bypasses the daily check with force and resolves slug collisions', async () => {
    const { store, state } = makeStore()
    state.existingSlugs.add('clean-cut-list-cnc-job-work-rework')
    state.existingSlugs.add('clean-cut-list-cnc-job-work-rework-2')

    const result = await runDailyAgent({ store, services: createMockServices(), env: ENV, now: NOW, force: true })

    expect(result.status).toBe('created')
    if (result.status === 'created') expect(result.slug).toBe('clean-cut-list-cnc-job-work-rework-3')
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

    await expect(runDailyAgent({ store, services, env: ENV, now: NOW })).rejects.toThrow('network down')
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
