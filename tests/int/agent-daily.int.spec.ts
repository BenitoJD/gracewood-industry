// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import sharp from 'sharp'
import type { Payload } from 'payload'
import { createPayloadAgentStore } from '@/agent/store'
import { runDailyAgent } from '@/agent/pipeline'
import type { AgentServices, SourcedImage } from '@/agent/types'
import { TEST_PREFIX, testPayload } from '../helpers/test-payload'

let payload: Payload
const stamp = Date.now().toString(36)
const slug = `tst-agent-draft-${stamp}`
const title = `${TEST_PREFIX} Agent Draft ${stamp}`
const SIGNAL_A = 'https://example.com/tst-agent-trend'
const SIGNAL_B = 'https://example.com/tst-agent-guide'
const ENV = { AGENT_TIMEZONE: 'Asia/Kolkata', NEXT_PUBLIC_SITE_URL: 'https://gracewood.test' }
const RUN_NOW = new Date()

let postId: number | null = null
let draftPostId: number | null = null
let mediaIds: number[] = []

const filler = (count: number) =>
  Array.from(
    { length: count },
    () =>
      'A practical kitchen should still feel calm after a busy morning of cooking, cleaning and packing lunch boxes.',
  ).join(' ')

const plan = {
  topic: `${TEST_PREFIX} kitchen storage planning`,
  angle: 'A practical storage-first approach for busy Indian kitchens',
  whyNow: 'Homeowners are rethinking shallow shelves and glossy finishes.',
  keywords: ['kitchen storage', 'modular kitchen'],
  imageQueries: ['warm wooden kitchen interior', 'kitchen drawer detail'],
  sourceUrls: [SIGNAL_A, SIGNAL_B],
}

const article = {
  title,
  slug,
  excerpt:
    'A practical test draft about planning kitchen storage around daily Indian cooking routines.',
  quickAnswer:
    'Start with the vessels and appliances you use every day, plan deep drawers at waist height, and choose easy-clean finishes that hide everyday wear.',
  keyTakeaways: [
    'Plan drawers around your largest pressure cooker and idli steamer.',
    'Keep open shelves away from the stove and wet counter.',
    'Choose easy-clean laminates for coastal humidity.',
  ],
  categorySlug: 'kitchen-ideas',
  heroImageQuery: 'warm wooden kitchen interior',
  inlineImageQuery: 'kitchen drawer detail',
  inlineImageCaption: 'Deep drawers keep everyday vessels easy to reach.',
  seoTitle: 'Planning Kitchen Storage Around Real Routines',
  seoDescription:
    'A practical guide to planning modular kitchen storage around daily Indian cooking routines, from deep drawers to easy-clean finishes.',
  blocks: [
    {
      type: 'paragraph',
      text: `${filler(4)} The morning rush starts before the first cup of coffee.`,
    },
    { type: 'heading', level: 2, text: 'Start with what you actually use every day' },
    { type: 'paragraph', text: filler(4) },
    {
      type: 'list',
      style: 'bullet',
      items: [
        'Measure your largest pressure cooker.',
        'Keep daily vessels at waist height.',
        'Use deep drawers for heavy pans.',
      ],
    },
    {
      type: 'callout',
      tone: 'tip',
      heading: 'Measure before you finalise',
      body: 'Check the height of your idli steamer and pressure cooker before locking drawer heights.',
    },
    { type: 'heading', level: 2, text: 'Materials that handle coastal humidity' },
    { type: 'paragraph', text: filler(4) },
    {
      type: 'quote',
      quote: 'A calm kitchen is planned around habits, not photographs.',
      attribution: 'Gracewood Design Team',
    },
    { type: 'paragraph', text: filler(4) },
    {
      type: 'ctaBanner',
      heading: 'Planning a kitchen refit?',
      body: 'Talk to our designers about storage that fits your routine.',
      buttonLabel: 'Book a free consultation',
      buttonHref: '/contact',
    },
  ],
  sourceUrls: [SIGNAL_A],
}

async function image(role: 'hero' | 'inline', label = ''): Promise<SourcedImage> {
  const seed = Array.from(`${role}-${label}`).reduce((sum, char) => sum + char.charCodeAt(0), 0)
  const color =
    role === 'hero'
      ? { r: 226 + (seed % 20), g: 220 + (seed % 12), b: 206 + (seed % 20) }
      : { r: 200 + (seed % 24), g: 204 + (seed % 16), b: 195 + (seed % 24) }
  const buffer = await sharp({
    create: { width: 1200, height: 800, channels: 3, background: color },
  })
    .jpeg({ quality: 80 })
    .toBuffer()
  return {
    buffer,
    filename: `tst-agent-${stamp}${label ? `-${label}` : ''}-${role}.jpg`,
    mimeType: 'image/jpeg',
    alt: `${title} ${role} image`,
    caption: `${title} ${role} caption`,
    credit: 'TST Photographer / TestSource',
    sourceUrl: `https://example.com/photos/${role}-${stamp}${label ? `-${label}` : ''}`,
    license: 'CC0 1.0',
  }
}

function makeServices(images: SourcedImage[]): AgentServices {
  const queue = [...images]
  return {
    model: 'test-llm',
    research: {
      collect: async () => ({
        signals: [
          { title: 'TST trend signal', url: SIGNAL_A, source: 'TST Trends', kind: 'trend' },
          { title: 'TST guide signal', url: SIGNAL_B, source: 'TST Guides', kind: 'search' },
        ],
        articles: [
          { title: 'TST trend signal', url: SIGNAL_A, source: 'TST Trends', text: filler(4) },
        ],
      }),
    },
    llm: {
      generate: async (request) => JSON.stringify(request.step === 'plan' ? plan : article),
    },
    images: {
      findImage: async () => queue.shift() ?? null,
    },
  }
}

beforeAll(async () => {
  payload = await testPayload()
})

afterAll(async () => {
  for (const id of [postId, draftPostId].filter(
    (value): value is number => typeof value === 'number',
  )) {
    await payload
      .delete({ collection: 'agent-runs', where: { post: { equals: id } } })
      .catch(() => undefined)
    await payload.delete({ collection: 'blog-posts', id }).catch(() => undefined)
  }
  // Clean up any media/run rows even if a test failed before recording their IDs
  await payload
    .delete({ collection: 'media', where: { filename: { like: `tst-agent-${stamp}` } } })
    .catch(() => undefined)
  await payload
    .delete({ collection: 'agent-runs', where: { model: { equals: 'test-llm' } } })
    .catch(() => undefined)
  await payload
    .delete({ collection: 'agent-runs', where: { error: { like: '%article body is too short%' } } })
    .catch(() => undefined)
})

describe('daily content agent - real Payload persistence', () => {
  it('publishes an AI post by default with blocks, sourced media, provenance and an audit log', async () => {
    const store = createPayloadAgentStore(payload, { authorSlug: 'gracewood-design-team' })
    const services = makeServices([await image('hero'), await image('inline')])
    const result = await runDailyAgent({ store, services, env: ENV, now: RUN_NOW })

    expect(result.status).toBe('created')
    if (result.status !== 'created') throw new Error('expected created post')
    postId = result.postId
    expect(result).toMatchObject({
      title,
      slug,
      sources: 2,
      images: 2,
      published: true,
      adminUrl: `https://gracewood.test/admin/collections/blog-posts/${postId}`,
      publicUrl: `https://gracewood.test/blog/${slug}`,
    })
    expect(['morning', 'evening']).toContain(result.slot)

    const draft = await payload.findByID({
      collection: 'blog-posts',
      id: postId,
      draft: true,
      depth: 2,
    })
    expect(draft._status).toBe('published')
    expect(draft.aiGenerated).toBe(true)
    expect(draft.agentSlotKey).toMatch(/^\d{4}-\d{2}-\d{2}:(morning|evening)$/)
    expect(draft.title).toBe(title)
    expect(draft.slug).toBe(slug)
    expect(draft.excerpt).toContain('practical test draft')
    expect(draft.quickAnswer).toContain('Start with the vessels')
    expect(draft.keyTakeaways?.length).toBe(3)
    expect(
      draft.aiSources?.map((source) => (typeof source === 'object' ? source.url : null)),
    ).toEqual([SIGNAL_A, SIGNAL_B])
    expect(draft.author).toBeTruthy()
    expect(draft.category).toBeTruthy()

    const hero = typeof draft.heroImage === 'object' ? draft.heroImage : null
    expect(hero).toBeTruthy()
    expect(hero?.credit).toBe('TST Photographer / TestSource')
    expect(hero?.sourceUrl).toBe(`https://example.com/photos/hero-${stamp}`)
    expect(hero?.license).toBe('CC0 1.0')
    expect(hero?.contentHash).toMatch(/^[a-f0-9]{64}$/)

    const state = draft.content as unknown as {
      root: { children: { type: string; fields?: Record<string, unknown> }[] }
    }
    const blockTypes = state.root.children
      .filter((node) => node.type === 'block')
      .map((node) => node.fields?.blockType)
    expect(blockTypes).toEqual(['imageWithCaption', 'callout', 'quote', 'ctaBanner'])
    const imageBlock = state.root.children.find(
      (node) => node.fields?.blockType === 'imageWithCaption',
    )
    expect(String(imageBlock?.fields?.caption)).not.toContain('Photo:')

    const inlineImage = imageBlock?.fields?.image
    const inlineId =
      typeof inlineImage === 'object' && inlineImage
        ? (inlineImage as { id?: number }).id
        : Number(inlineImage)
    mediaIds = [Number(hero?.id), Number(inlineId)].filter(
      (id) => Number.isFinite(id) && id > 0,
    ) as number[]
    expect(mediaIds).toHaveLength(2)
    const mediaDocs = await payload.find({
      collection: 'media',
      where: { id: { in: mediaIds } },
      depth: 0,
    })
    expect(
      mediaDocs.docs.every(
        (doc) => doc.credit === 'TST Photographer / TestSource' && doc.license === 'CC0 1.0',
      ),
    ).toBe(true)

    const runs = await payload.find({
      collection: 'agent-runs',
      where: { post: { equals: postId } },
      depth: 0,
      sort: '-createdAt',
    })
    expect(runs.docs.some((run) => run.status === 'success' && run.model === 'test-llm')).toBe(true)
    expect(runs.docs[0].slotKey).toBe(draft.agentSlotKey)
    expect(runs.docs[0].summary).toContain('Published')
    expect(runs.docs[0].summary).toContain('2 image(s)')

    const publicBySlug = await payload.find({
      collection: 'blog-posts',
      where: { slug: { equals: slug } },
      overrideAccess: false,
      limit: 1,
    })
    expect(publicBySlug.totalDocs).toBe(1)
  })

  it('skips a second run in the same slot before touching LLM/search/images, even after publishing', async () => {
    expect(postId).toBeTruthy()
    const store = createPayloadAgentStore(payload, { authorSlug: 'gracewood-design-team' })
    const called: string[] = []
    const services: AgentServices = {
      model: 'should-not-run',
      research: {
        collect: async () => {
          called.push('research')
          return { signals: [], articles: [] }
        },
      },
      llm: {
        generate: async () => {
          called.push('llm')
          return '{}'
        },
      },
      images: {
        findImage: async () => {
          called.push('images')
          return null
        },
      },
    }

    const result = await runDailyAgent({ store, services, env: ENV, now: RUN_NOW })
    expect(result).toMatchObject({
      status: 'skipped',
      reason: 'already-created-this-slot',
      postId,
      title,
    })
    if (result.status === 'skipped') {
      expect(['morning', 'evening']).toContain(result.slot)
    }
    expect(called).toEqual([])

    const runs = await payload.find({
      collection: 'agent-runs',
      where: { post: { equals: postId } },
      depth: 0,
    })
    expect(runs.docs.some((run) => run.status === 'skipped')).toBe(true)
  })

  it('keeps an explicit publish:false run as a hidden draft until an admin publishes it', async () => {
    const store = createPayloadAgentStore(payload, { authorSlug: 'gracewood-design-team' })
    const services = makeServices([await image('hero', 'draft'), await image('inline', 'draft')])
    const draftSlug = `${slug}-2`
    const result = await runDailyAgent({
      store,
      services,
      env: ENV,
      now: RUN_NOW,
      force: true,
      publish: false,
    })

    expect(result.status).toBe('created')
    if (result.status !== 'created') throw new Error('expected created draft')
    draftPostId = result.postId
    expect(result).toMatchObject({
      title,
      slug: draftSlug,
      sources: 2,
      images: 2,
      published: false,
      adminUrl: `https://gracewood.test/admin/collections/blog-posts/${draftPostId}`,
      publicUrl: `https://gracewood.test/blog/${draftSlug}`,
    })

    const draft = await payload.findByID({
      collection: 'blog-posts',
      id: draftPostId,
      draft: true,
      depth: 0,
    })
    expect(draft._status).toBe('draft')

    const publicBySlug = await payload.find({
      collection: 'blog-posts',
      where: { slug: { equals: draftSlug } },
      overrideAccess: false,
      limit: 1,
    })
    expect(publicBySlug.totalDocs).toBe(0)

    const runs = await payload.find({
      collection: 'agent-runs',
      where: { post: { equals: draftPostId } },
      depth: 0,
    })
    expect(runs.docs[0]?.summary).toContain('Draft')

    const published = await payload.update({
      collection: 'blog-posts',
      id: draftPostId as number,
      data: { _status: 'published' } as never,
    })
    expect(published._status).toBe('published')

    const visible = await payload.find({
      collection: 'blog-posts',
      where: { slug: { equals: draftSlug } },
      overrideAccess: false,
      limit: 1,
    })
    expect(visible.totalDocs).toBe(1)
    // Agent research sources are staff-only, never returned by the public API
    expect(visible.docs[0].aiSources ?? []).toEqual([])
  })
})
