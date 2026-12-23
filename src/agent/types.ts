export type AgentEnv = Record<string, string | undefined>

/** Stored in the `agent-settings` global. apiKey is encrypted at rest when saved from admin. */
export type StoredAgentSettings = {
  provider?: string | null
  apiKey?: string | null
  model?: string | null
  tinyfishApiKey?: string | null
}

export type TrendSignal = {
  title: string
  url: string
  source?: string
  snippet?: string
  publishedAt?: string
  kind?: 'trend' | 'news' | 'search' | 'feed'
}

export type ResearchArticle = {
  title: string
  url: string
  source?: string
  text: string
}

export type ResearchResult = {
  signals: TrendSignal[]
  articles: ResearchArticle[]
}

export type TopicPlan = {
  topic: string
  angle: string
  whyNow: string
  keywords: string[]
  imageQueries: string[]
  sourceUrls: string[]
}

export type DraftBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string; level?: 2 | 3 }
  | { type: 'list'; style: 'bullet' | 'number'; items: string[] }
  | { type: 'callout'; tone: 'note' | 'tip' | 'warning'; heading?: string; body: string }
  | { type: 'keyTakeaways'; heading?: string; items: string[] }
  | { type: 'quote'; quote: string; attribution?: string; role?: string }
  | { type: 'ctaBanner'; heading: string; body?: string; buttonLabel: string; buttonHref: string }

export type GeneratedArticle = {
  title: string
  slug?: string
  excerpt: string
  quickAnswer: string
  keyTakeaways: string[]
  categorySlug?: string
  heroImageQuery?: string
  inlineImageQuery?: string
  inlineImageCaption?: string
  seoTitle?: string
  seoDescription?: string
  blocks: DraftBlock[]
  sourceUrls: string[]
}

export type SourcedImage = {
  buffer: Buffer
  filename: string
  mimeType: string
  alt: string
  caption: string
  credit: string
  sourceUrl: string
  license: string
  /** SHA-256 of the image bytes, stored on Media to prevent repeats across posts. */
  contentHash?: string
}

export type AgentCategory = {
  id: number
  slug: string
  name: string
}

export type AiSource = {
  title?: string
  url: string
  publisher?: string
}

export type AgentDraftRecord = {
  title: string
  slug: string
  excerpt: string
  quickAnswer: string
  keyTakeaways: string[]
  categoryId: number | null
  authorId: number | null
  heroImageId: number | null
  content: unknown
  publishedAt: Date
  readTimeMinutes: number
  seoTitle?: string
  seoDescription?: string
  aiSources: AiSource[]
  status?: 'draft' | 'published'
  /** Scheduled slot occurrence that produced this post (e.g. `2026-12-23:morning`). */
  slotKey?: string
}

export type AgentRunRecord = {
  status: 'success' | 'failed' | 'skipped'
  startedAt: Date
  finishedAt: Date
  topic?: string
  model?: string
  postId?: number | null
  summary?: string
  error?: string
  /** Scheduled slot occurrence this run belongs to (e.g. `2026-12-23:morning`). */
  slotKey?: string
}

export interface AgentStore {
  findExistingTitles(limit: number): Promise<string[]>
  /** Admin-managed LLM provider settings (`agent-settings` global). Optional for test stores. */
  getAgentSettings?(): Promise<StoredAgentSettings | null>
  /** Source URLs + byte hashes of images already stored in Media (must never be reused). */
  getUsedImageReferences?(): Promise<{ sourceUrls: string[]; contentHashes: string[] }>
  findAiDraftSince(since: Date): Promise<{ id: number; title?: string | null } | null>
  /** Find an AI post for a specific scheduled slot occurrence (draft or published). */
  findAiPostBySlotKey?(
    slotKey: string,
    fallbackLegacySince?: Date,
  ): Promise<{ id: number; title?: string | null } | null>
  /**
   * Whether a prior successful run already fulfilled this slot occurrence. Prevents a post
   * deleted by an admin from being automatically regenerated on the next scheduler tick.
   */
  hasCompletedSlotRun?(slotKey: string): Promise<boolean>
  slugExists(slug: string): Promise<boolean>
  listCategories(): Promise<AgentCategory[]>
  findOrCreateAuthor(): Promise<number | null>
  createMedia(image: SourcedImage): Promise<{ id: number } | null>
  createDraft(input: AgentDraftRecord): Promise<{ id: number }>
  logRun(run: AgentRunRecord): Promise<void>
}

export interface ImageService {
  findImage(input: {
    query: string
    alt: string
    caption: string
    excludeUrls?: string[]
  }): Promise<SourcedImage | null>
}

export interface ResearchService {
  collect(input: { existingTitles: string[] }): Promise<ResearchResult>
}

export type LlmStep = 'plan' | 'write' | 'translate'

export type LlmRequest = {
  step: LlmStep
  system: string
  user: string
  temperature?: number
}

export interface LlmClient {
  generate(request: LlmRequest): Promise<string>
}

export interface AgentServices {
  research: ResearchService
  llm: LlmClient
  images: ImageService
  model: string
}

export type DailyAgentResult =
  | {
      status: 'created'
      postId: number
      title: string
      slug: string
      adminUrl: string
      publicUrl: string
      topic: string
      sources: number
      images: number
      published: boolean
      slot: 'morning' | 'evening'
      runId?: number
    }
  | {
      status: 'skipped'
      reason: string
      slot: 'morning' | 'evening'
      postId?: number
      title?: string
    }
