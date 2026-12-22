import { getAgentProvider, type AgentProviderId } from './providers'
import { decryptSecret, isEncryptedSecret } from './secrets'
import type { AgentEnv, LlmClient, LlmRequest, StoredAgentSettings } from './types'

export class AgentConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AgentConfigError'
  }
}

export const DEFAULT_OPENAI_BASE_URL = 'https://api.openai.com/v1'
export const DEFAULT_ENV_MODEL = 'gpt-4o-mini'
const USER_AGENT = 'GracewoodContentAgent/1.0'

export function llmModelFromEnv(env: AgentEnv = process.env): string {
  return env.AGENT_LLM_MODEL || DEFAULT_ENV_MODEL
}

type ChatCompletionResponse = {
  choices?: {
    finish_reason?: string
    message?: { content?: string | { type?: string; text?: string }[]; reasoning_content?: string }
  }[]
}

function extractContent(payload: ChatCompletionResponse): string {
  const content = payload.choices?.[0]?.message?.content
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === 'string' ? part : part?.text || ''))
      .join('')
  }
  return ''
}

function isLocalEndpoint(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1|host\.docker\.internal)(:|\/|$)/i.test(url)
}

function sessionId(): string {
  const uuid = globalThis.crypto?.randomUUID?.()
  if (uuid) return uuid
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

function missingKeyError(detail?: string): AgentConfigError {
  return new AgentConfigError(
    `${detail ? `${detail} ` : ''}No LLM API key configured. Add your own key in Admin → Settings → AI Agent Settings (OpenCode Go or Command Code), or set AGENT_LLM_API_KEY (or OPENAI_API_KEY) in the environment. You can also point AGENT_LLM_BASE_URL at a local OpenAI-compatible endpoint, or set AGENT_MOCK=1 for a dry run.`,
  )
}

export type ResolvedLlmConfig = {
  provider: AgentProviderId
  providerLabel: string
  baseUrl: string
  apiKey: string
  model: string
  /** Header that should carry a stable per-conversation session ID (OpenCode Go / Command Code). */
  sessionHeader: string | null
  /** Optional OpenRouter-style attribution headers. */
  siteUrl?: string
  appName?: string
}

/** Resolve connection details from the legacy environment variables. */
export function resolveLlmFromEnv(env: AgentEnv = process.env): ResolvedLlmConfig {
  const apiKey = env.AGENT_LLM_API_KEY || env.OPENAI_API_KEY || ''
  const baseUrl = (env.AGENT_LLM_BASE_URL || DEFAULT_OPENAI_BASE_URL).replace(/\/+$/, '')
  if (!apiKey && !isLocalEndpoint(baseUrl)) throw missingKeyError()
  return {
    provider: 'custom',
    providerLabel: 'Environment',
    baseUrl,
    apiKey,
    model: llmModelFromEnv(env),
    sessionHeader: null,
    siteUrl: env.AGENT_LLM_SITE_URL,
    appName: env.AGENT_LLM_APP_NAME,
  }
}

/**
 * Resolve the LLM connection. Admin settings win when they contain a saved API key
 * (or a custom base URL for local/custom endpoints); otherwise fall back to env vars.
 */
export function resolveLlmConfig(
  settings: StoredAgentSettings | null | undefined,
  env: AgentEnv = process.env,
): ResolvedLlmConfig {
  const provider = getAgentProvider(settings?.provider)
  const rawKey = typeof settings?.apiKey === 'string' ? settings.apiKey.trim() : ''
  let apiKey = ''
  if (rawKey) {
    if (isEncryptedSecret(rawKey)) {
      try {
        apiKey = decryptSecret(rawKey)
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        throw new AgentConfigError(
          `Saved LLM API key could not be decrypted (${message}). Re-enter the key in Admin → Settings → AI Agent Settings.`,
        )
      }
    } else {
      apiKey = rawKey
    }
  }

  const customBaseUrl = typeof settings?.customBaseUrl === 'string' ? settings.customBaseUrl.trim().replace(/\/+$/, '') : ''
  const adminActive = provider.id === 'custom' ? Boolean(apiKey || customBaseUrl) : Boolean(apiKey)
  if (!adminActive) return resolveLlmFromEnv(env)

  if (provider.id === 'custom') {
    const baseUrl = (customBaseUrl || env.AGENT_LLM_BASE_URL || DEFAULT_OPENAI_BASE_URL).replace(/\/+$/, '')
    if (!apiKey && !isLocalEndpoint(baseUrl)) {
      throw missingKeyError('The selected custom endpoint requires an API key.')
    }
    return {
      provider: 'custom',
      providerLabel: provider.label,
      baseUrl,
      apiKey,
      model: (settings?.model || env.AGENT_LLM_MODEL || DEFAULT_ENV_MODEL).trim(),
      sessionHeader: null,
      siteUrl: env.AGENT_LLM_SITE_URL,
      appName: env.AGENT_LLM_APP_NAME,
    }
  }

  // Built-in presets always have baseUrl + defaultModel.
  return {
    provider: provider.id,
    providerLabel: provider.label,
    baseUrl: (provider.baseUrl as string).replace(/\/+$/, ''),
    apiKey,
    model: (settings?.model || provider.defaultModel || llmModelFromEnv(env)).trim(),
    sessionHeader: provider.sessionHeader,
    siteUrl: env.AGENT_LLM_SITE_URL,
    appName: env.AGENT_LLM_APP_NAME,
  }
}

/**
 * OpenAI-compatible chat-completions client. Works with OpenCode Go, Command Code,
 * OpenAI, OpenRouter, DeepSeek, Groq, Together, local Ollama, etc.
 */
export function createLlmClient(config: ResolvedLlmConfig): LlmClient {
  const baseUrl = config.baseUrl.replace(/\/+$/, '')
  if (!config.apiKey && !isLocalEndpoint(baseUrl)) throw missingKeyError()

  return {
    async generate(request: LlmRequest): Promise<string> {
      const url = `${baseUrl}/chat/completions`
      // No max_tokens cap: let the model use its full output budget for quality.
      const body: Record<string, unknown> = {
        model: config.model,
        messages: [
          { role: 'system', content: request.system },
          { role: 'user', content: request.user },
        ],
        temperature: request.temperature ?? 0.7,
        response_format: { type: 'json_object' },
      }

      const headers: Record<string, string> = {
        'content-type': 'application/json',
        accept: 'application/json',
        'user-agent': USER_AGENT,
      }
      if (config.apiKey) headers.authorization = `Bearer ${config.apiKey}`
      if (config.sessionHeader) headers[config.sessionHeader] = sessionId()
      // Optional headers for OpenRouter attribution.
      if (config.siteUrl) headers['HTTP-Referer'] = config.siteUrl
      if (config.appName) headers['X-Title'] = config.appName

      const call = async (payload: Record<string, unknown>) => {
        const res = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(280_000),
        })
        const text = await res.text()
        return { res, text }
      }

      const retryableStatus = new Set([408, 409, 425, 429, 500, 502, 503, 504])
      const callWithRetry = async (payload: Record<string, unknown>) => {
        let lastError: unknown = null
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const result = await call(payload)
            if (result.res.ok || !retryableStatus.has(result.res.status)) return result
            lastError = new Error(`LLM request failed (${result.res.status}): ${result.text.slice(0, 500)}`)
          } catch (error) {
            lastError = error
          }
          if (attempt < 2) {
            await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)))
          }
        }
        if (lastError instanceof Error) throw lastError
        throw new Error('LLM request failed after retries')
      }

      let { res, text } = await callWithRetry(body)
      // Some OpenAI-compatible providers don't support response_format: retry once without it.
      if (!res.ok && res.status === 400 && /response_format|json_object/i.test(text)) {
        const fallback = { ...body }
        delete fallback.response_format
        ;({ res, text } = await callWithRetry(fallback))
      }

      if (!res.ok) {
        throw new Error(`LLM request failed (${res.status}): ${text.slice(0, 500)}`)
      }

      let parsed: ChatCompletionResponse
      try {
        parsed = JSON.parse(text) as ChatCompletionResponse
      } catch {
        throw new Error(`LLM returned a non-JSON HTTP response: ${text.slice(0, 300)}`)
      }
      const content = extractContent(parsed).trim()
      if (!content) {
        const finishReason = parsed.choices?.[0]?.finish_reason
        if (finishReason === 'length') {
          throw new Error('LLM ran out of output tokens before returning an answer (finish_reason: length). Increase the token budget or pick a faster non-reasoning model in AI Agent Settings.')
        }
        throw new Error('LLM returned an empty response')
      }
      return content
    },
  }
}

/** Convenience wrapper kept for callers/tests that configure the agent via env only. */
export function createLlmFromEnv(env: AgentEnv = process.env): LlmClient {
  return createLlmClient(resolveLlmFromEnv(env))
}

/** Convenience wrapper that resolves admin settings first, then env fallback. */
export function createLlmFromSettings(settings: StoredAgentSettings | null | undefined, env: AgentEnv = process.env): LlmClient {
  return createLlmClient(resolveLlmConfig(settings, env))
}
