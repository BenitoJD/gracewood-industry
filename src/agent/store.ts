import type { Payload } from 'payload'
import { hashImageBytes } from './hash'
import type {
  AgentCategory,
  AgentDraftRecord,
  AgentRunRecord,
  AgentStore,
  SourcedImage,
} from './types'

export async function loadAgentPayload(): Promise<Payload> {
  const [{ getPayload }, { default: config }] = await Promise.all([
    import('payload'),
    import('@payload-config'),
  ])
  return getPayload({ config })
}

/**
 * Payload-backed storage for the daily content agent. Accepts an existing Payload instance
 * (used by tests, the CLI script and the API route); otherwise loads the shared instance lazily.
 */
export function createPayloadAgentStore(
  payload?: Payload,
  opts: { authorSlug?: string } = {},
): AgentStore {
  let cached: Payload | null = payload ?? null
  const authorSlug = opts.authorSlug ?? process.env.AGENT_AUTHOR_SLUG ?? 'gracewood-production-team'
  const db = async () => {
    if (!cached) cached = await loadAgentPayload()
    return cached
  }

  return {
    async getAgentSettings() {
      const p = await db()
      const settings = await p.findGlobal({ slug: 'agent-settings', depth: 0 })
      return {
        provider: settings.provider ?? null,
        apiKey: settings.apiKey ?? null,
        model: settings.model ?? null,
        tinyfishApiKey: settings.tinyfishApiKey ?? null,
      }
    },

    async getUsedImageReferences() {
      const p = await db()
      const sourceUrls = new Set<string>()
      const contentHashes = new Set<string>()
      let page = 1
      for (let guard = 0; guard < 100; guard++) {
        const res = await p.find({
          collection: 'media',
          depth: 0,
          limit: 200,
          page,
          sort: 'id',
        })
        for (const doc of res.docs) {
          const record = doc as unknown as { sourceUrl?: unknown; contentHash?: unknown }
          if (typeof record.sourceUrl === 'string' && record.sourceUrl.trim()) {
            sourceUrls.add(record.sourceUrl.trim())
          }
          if (typeof record.contentHash === 'string' && record.contentHash.trim()) {
            contentHashes.add(record.contentHash.trim())
          }
        }
        const limit = 200
        if (page * limit >= res.totalDocs) break
        page += 1
      }
      return { sourceUrls: [...sourceUrls], contentHashes: [...contentHashes] }
    },

    async findExistingTitles(limit) {
      const p = await db()
      const res = await p.find({
        collection: 'blog-posts',
        limit,
        depth: 0,
        sort: '-createdAt',
        draft: true,
      })
      return res.docs.map((doc) => doc.title).filter(Boolean)
    },

    async findAiDraftSince(since) {
      const p = await db()
      const where = {
        and: [
          { aiGenerated: { equals: true } },
          { createdAt: { greater_than_equal: since.toISOString() } },
        ],
      }
      const [drafts, published] = await Promise.all([
        p.find({
          collection: 'blog-posts',
          where: where as never,
          limit: 1,
          depth: 0,
          sort: '-createdAt',
          draft: true,
        }),
        p.find({
          collection: 'blog-posts',
          where: where as never,
          limit: 1,
          depth: 0,
          sort: '-createdAt',
        }),
      ])
      const doc = drafts.docs[0] ?? published.docs[0]
      return doc ? { id: doc.id, title: doc.title } : null
    },

    async findAiPostBySlotKey(slotKey, fallbackLegacySince) {
      const p = await db()
      const findOne = async (where: unknown) => {
        const [drafts, published] = await Promise.all([
          p.find({
            collection: 'blog-posts',
            where: where as never,
            limit: 1,
            depth: 0,
            sort: '-createdAt',
            draft: true,
          }),
          p.find({
            collection: 'blog-posts',
            where: where as never,
            limit: 1,
            depth: 0,
            sort: '-createdAt',
          }),
        ])
        return drafts.docs[0] ?? published.docs[0]
      }

      const keyed = await findOne({ agentSlotKey: { equals: slotKey } })
      if (keyed) return { id: keyed.id, title: keyed.title }

      // Rollout compatibility: posts created before slot keys were persisted have no
      // agentSlotKey. Match them only inside this slot's window so we do not duplicate a
      // post published while the old image was still serving.
      if (fallbackLegacySince) {
        const fallbackWindowEnd = new Date(fallbackLegacySince.getTime() + 12 * 60 * 60 * 1000)
        const legacy = await findOne({
          and: [
            { aiGenerated: { equals: true } },
            { agentSlotKey: { exists: false } },
            { createdAt: { greater_than_equal: fallbackLegacySince.toISOString() } },
            { createdAt: { less_than: fallbackWindowEnd.toISOString() } },
          ],
        })
        if (legacy) return { id: legacy.id, title: legacy.title }
      }
      return null
    },

    async hasCompletedSlotRun(slotKey) {
      const p = await db()
      const res = await p.find({
        collection: 'agent-runs',
        where: {
          and: [{ slotKey: { equals: slotKey } }, { status: { equals: 'success' } }],
        } as never,
        limit: 1,
        depth: 0,
      })
      return res.totalDocs > 0
    },

    async slugExists(slug) {
      const p = await db()
      const res = await p.find({
        collection: 'blog-posts',
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 0,
        draft: true,
      })
      return res.totalDocs > 0
    },

    async listCategories(): Promise<AgentCategory[]> {
      const p = await db()
      const res = await p.find({
        collection: 'blog-categories',
        limit: 100,
        depth: 0,
        sort: 'name',
      })
      return res.docs.map((doc) => ({ id: Number(doc.id), slug: doc.slug, name: doc.name }))
    },

    async findOrCreateAuthor() {
      const p = await db()
      const existing = await p.find({
        collection: 'authors',
        where: { slug: { equals: authorSlug } },
        limit: 1,
        depth: 0,
      })
      if (existing.docs[0]) return Number(existing.docs[0].id)
      const anyAuthor = await p.find({ collection: 'authors', limit: 1, depth: 0 })
      if (anyAuthor.docs[0]) return Number(anyAuthor.docs[0].id)
      const created = await p.create({
        collection: 'authors',
        context: { disableRevalidate: true },
        data: {
          name: 'Gracewood Production Team',
          slug: authorSlug,
          role: 'CNC & Production, Gracewood Industry',
          bio: 'Our machinists and production team share practical job-work knowledge from the CNC shop floor in Nagercoil, serving trade partners across Kanyakumari district and Tirunelveli.',
        } as never,
      })
      return Number(created.id)
    },

    async createMedia(image: SourcedImage) {
      const p = await db()
      const created = await p.create({
        collection: 'media',
        context: { disableRevalidate: true },
        data: {
          alt: image.alt,
          caption: image.caption,
          credit: image.credit,
          sourceUrl: image.sourceUrl,
          license: image.license,
          contentHash: image.contentHash ?? hashImageBytes(image.buffer),
        } as never,
        file: {
          data: image.buffer,
          mimetype: image.mimeType,
          name: image.filename,
          size: image.buffer.length,
        },
      })
      return created ? { id: Number(created.id) } : null
    },

    async createDraft(input: AgentDraftRecord) {
      const p = await db()
      const publish = input.status === 'published'
      const data = {
        title: input.title,
        slug: input.slug,
        excerpt: input.excerpt,
        quickAnswer: input.quickAnswer,
        keyTakeaways: input.keyTakeaways,
        author: input.authorId ?? undefined,
        category: input.categoryId ?? undefined,
        heroImage: input.heroImageId ?? undefined,
        content: input.content,
        publishedAt: input.publishedAt.toISOString(),
        readTimeMinutes: input.readTimeMinutes,
        isFeatured: false,
        aiGenerated: true,
        aiSources: input.aiSources,
        agentSlotKey: input.slotKey ?? undefined,
        seo: {
          title: input.seoTitle,
          description: input.seoDescription,
          noIndex: false,
        },
        _status: publish ? 'published' : 'draft',
      } as never
      const created = publish
        ? await p.create({
            collection: 'blog-posts',
            data,
          })
        : await p.create({
            collection: 'blog-posts',
            draft: true,
            context: { disableRevalidate: true },
            data,
          })
      return { id: Number(created.id) }
    },

    async logRun(run: AgentRunRecord) {
      const p = await db()
      await p.create({
        collection: 'agent-runs',
        context: { disableRevalidate: true },
        data: {
          status: run.status,
          startedAt: run.startedAt.toISOString(),
          finishedAt: run.finishedAt.toISOString(),
          topic: run.topic || 'Daily agent run',
          model: run.model,
          post: run.postId ?? undefined,
          slotKey: run.slotKey ?? undefined,
          summary: run.summary,
          error: run.error,
        } as never,
      })
    },
  }
}
