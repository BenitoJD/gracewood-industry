import type { AgentCategory, GeneratedArticle, LlmClient, ResearchArticle, ResearchResult, TopicPlan, TrendSignal } from './types'
import { AGENT_SYSTEM_PROMPT, buildArticlePrompt, buildPlanPrompt } from './prompts'
import { countWordsInBlocks, parseGeneratedArticle, parseTopicPlan } from './schema'

const PLAN_ATTEMPTS = 2
const WRITE_ATTEMPTS = 2
const MIN_ARTICLE_WORDS = 250

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export async function generatePlan(
  llm: LlmClient,
  input: {
    research: ResearchResult
    existingTitles: string[]
    categories: AgentCategory[]
    today: string
  },
): Promise<TopicPlan> {
  const basePrompt = buildPlanPrompt({
    signals: input.research.signals,
    existingTitles: input.existingTitles,
    categories: input.categories,
    today: input.today,
  })
  let lastError = ''
  for (let attempt = 0; attempt < PLAN_ATTEMPTS; attempt++) {
    let user = basePrompt
    if (attempt > 0) {
      user += `\n\nYour previous reply was invalid or cut off (${lastError}). Reply again with ONLY a small valid JSON object matching the exact shape. Do not repeat the prompt or explain.`
    }
    let raw = ''
    try {
      raw = await llm.generate({
        step: 'plan',
        system: AGENT_SYSTEM_PROMPT,
        user,
        temperature: 0.45,
        // Reasoning models (e.g. deepseek-v4.1-flash) spend part of this budget on hidden reasoning tokens.
        maxTokens: 4096,
      })
    } catch (error) {
      lastError = errorMessage(error)
      continue
    }
    try {
      return parseTopicPlan(raw)
    } catch (error) {
      lastError = errorMessage(error)
    }
  }
  throw new Error(`Topic planning failed after ${PLAN_ATTEMPTS} attempts: ${lastError}`)
}

export async function generateArticle(
  llm: LlmClient,
  input: {
    plan: TopicPlan
    today: string
    research: ResearchResult
    sources: { signals: TrendSignal[]; articles: ResearchArticle[] }
    categories: AgentCategory[]
  },
): Promise<GeneratedArticle> {
  const basePrompt = buildArticlePrompt({
    plan: input.plan,
    today: input.today,
    sources: input.sources.signals,
    articles: input.sources.articles,
    categories: input.categories,
  })
  let lastError = ''
  for (let attempt = 0; attempt < WRITE_ATTEMPTS; attempt++) {
    let user = basePrompt
    if (attempt > 0) {
      user += `\n\nYour previous reply was invalid or cut off (${lastError}). Reply again with the complete valid JSON object only (no markdown, no commentary). Keep the article within 950-1400 words so the JSON fits comfortably.`
    }
    let raw = ''
    try {
      raw = await llm.generate({
        step: 'write',
        system: AGENT_SYSTEM_PROMPT,
        user,
        temperature: 0.75,
        // Leave headroom for reasoning tokens on thinking models before the long JSON article.
        maxTokens: 12000,
      })
    } catch (error) {
      lastError = errorMessage(error)
      continue
    }
    try {
      const article = parseGeneratedArticle(raw)
      const words = countWordsInBlocks(article.blocks)
      if (words < MIN_ARTICLE_WORDS) {
        throw new Error(`article body is too short (${words} words)`)
      }
      return article
    } catch (error) {
      lastError = errorMessage(error)
    }
  }
  throw new Error(`Article writing failed after ${WRITE_ATTEMPTS} attempts: ${lastError}`)
}
