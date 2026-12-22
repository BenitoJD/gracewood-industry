import { z } from 'zod'
import type { DraftBlock, GeneratedArticle, TopicPlan } from './types'

/** Strip markdown fences / surrounding prose and parse the first JSON object from an LLM reply. */
export function parseJsonObject(raw: string): unknown {
  const trimmed = raw.replace(/^\uFEFF/, '').trim()
  const candidates: string[] = []
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fenced) candidates.push(fenced[1].trim())
  candidates.push(trimmed)
  const start = trimmed.indexOf('{')
  const end = trimmed.lastIndexOf('}')
  if (start !== -1 && end > start) candidates.push(trimmed.slice(start, end + 1))

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate)
    } catch {
      // try next candidate
    }
  }
  throw new Error(`Model reply is not valid JSON: ${trimmed.slice(0, 160)}`)
}

const shortText = (max: number) => z.string().trim().min(1).max(max)
const optionalText = (max: number) => z.string().trim().max(max).optional()

const paragraphBlockSchema = z.object({
  type: z.literal('paragraph'),
  text: z.string().trim().min(1).max(8000),
})

const headingBlockSchema = z.object({
  type: z.literal('heading'),
  text: shortText(240),
  level: z.union([z.literal(2), z.literal(3)]).optional().default(2),
})

const listBlockSchema = z.object({
  type: z.literal('list'),
  style: z.enum(['bullet', 'number']).optional().default('bullet'),
  items: z.array(shortText(800)).min(2).max(16),
})

const calloutBlockSchema = z.object({
  type: z.literal('callout'),
  tone: z.enum(['note', 'tip', 'warning']).optional().default('note'),
  heading: optionalText(240),
  body: z.string().trim().min(1).max(5000),
})

const keyTakeawaysBlockSchema = z.object({
  type: z.literal('keyTakeaways'),
  heading: optionalText(240),
  items: z.array(shortText(600)).min(1).max(8),
})

const quoteBlockSchema = z.object({
  type: z.literal('quote'),
  quote: z.string().trim().min(1).max(1200),
  attribution: optionalText(180),
  role: optionalText(180),
})

const ctaBannerBlockSchema = z.object({
  type: z.literal('ctaBanner'),
  heading: shortText(240),
  body: optionalText(1200),
  buttonLabel: shortText(120),
  buttonHref: z
    .string()
    .trim()
    .min(1)
    .max(400)
    .refine((value) => value.startsWith('/') || /^https?:\/\//i.test(value), {
      message: 'buttonHref must be a root-relative path or an http(s) URL',
    }),
})

export const draftBlockSchema = z.union([
  paragraphBlockSchema,
  headingBlockSchema,
  listBlockSchema,
  calloutBlockSchema,
  keyTakeawaysBlockSchema,
  quoteBlockSchema,
  ctaBannerBlockSchema,
])

export const topicPlanSchema = z.object({
  topic: z.string().trim().min(8).max(320),
  angle: z.string().trim().min(5).max(1600),
  whyNow: optionalText(1600).default(''),
  keywords: z.array(shortText(180)).max(15).default([]),
  imageQueries: z.array(shortText(220)).max(8).default([]),
  sourceUrls: z.array(z.string().trim().max(4000)).max(12).default([]),
})

export const generatedArticleSchema = z.object({
  title: z.string().trim().min(8).max(220),
  slug: optionalText(160),
  excerpt: z.string().trim().min(20).max(600),
  quickAnswer: z.string().trim().min(20).max(1400),
  keyTakeaways: z.array(shortText(600)).min(3).max(6),
  categorySlug: optionalText(120),
  heroImageQuery: optionalText(240),
  inlineImageQuery: optionalText(240),
  inlineImageCaption: optionalText(320),
  seoTitle: optionalText(180),
  seoDescription: optionalText(450),
  blocks: z.array(draftBlockSchema).min(4).max(60),
  sourceUrls: z.array(z.string().trim().max(4000)).max(12).default([]),
})

export function parseTopicPlan(raw: string): TopicPlan {
  return topicPlanSchema.parse(parseJsonObject(raw)) as TopicPlan
}

export function parseGeneratedArticle(raw: string): GeneratedArticle {
  return generatedArticleSchema.parse(parseJsonObject(raw)) as GeneratedArticle
}

export function slugifyTitle(value: string): string {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
    .replace(/-+$/g, '')
  return slug || 'post'
}

export function countWordsInBlocks(blocks: DraftBlock[]): number {
  const textOf = (block: DraftBlock): string => {
    switch (block.type) {
      case 'paragraph':
      case 'heading':
        return block.text
      case 'list':
      case 'keyTakeaways':
        return block.items.join(' ')
      case 'callout':
        return `${block.heading || ''} ${block.body}`
      case 'quote':
        return `${block.quote} ${block.attribution || ''} ${block.role || ''}`
      case 'ctaBanner':
        return `${block.heading} ${block.body || ''} ${block.buttonLabel}`
    }
  }
  return blocks
    .map(textOf)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length
}
