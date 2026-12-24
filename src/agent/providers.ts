/**
 * LLM provider presets supported by the daily content agent.
 *
 * To add another provider later: add a row here with its OpenAI-compatible base URL,
 * default model and (if required) session header name. The admin select, resolver and
 * HTTP client pick it up automatically.
 */
export type AgentProviderId = 'opencode-go' | 'command-code'

export type AgentProviderPreset = {
  id: AgentProviderId
  label: string
  /** OpenAI-compatible `/v1` base URL. */
  baseUrl: string
  /** Used when the admin leaves the Model field blank. */
  defaultModel: string | null
  /** Header that receives a stable per-conversation session ID, when the provider asks for one. */
  sessionHeader: string | null
  docsUrl?: string
  keyUrl?: string
}

export const AGENT_PROVIDERS: readonly AgentProviderPreset[] = [
  {
    id: 'command-code',
    label: 'Command Code (GOAT / Pro / Max)',
    baseUrl: 'https://api.commandcode.ai/provider/v1',
    defaultModel: 'deepseek/deepseek-v4.1-flash',
    sessionHeader: 'CommandCode-Session-Id',
    docsUrl: 'https://commandcode.ai/docs/provider',
    keyUrl: 'https://commandcode.ai/settings/keys',
  },
  {
    id: 'opencode-go',
    label: 'OpenCode Go plan',
    baseUrl: 'https://opencode.ai/inference/go/openai/v1',
    defaultModel: 'deepseek-v4.1-flash',
    sessionHeader: 'x-opencode-session',
    docsUrl: 'https://opencode.ai/docs/go/',
    keyUrl: 'https://opencode.ai/console',
  },
]

export const DEFAULT_AGENT_PROVIDER: AgentProviderId = 'command-code'

export function isAgentProviderId(value: unknown): value is AgentProviderId {
  return typeof value === 'string' && AGENT_PROVIDERS.some((provider) => provider.id === value)
}

export function getAgentProvider(id: unknown): AgentProviderPreset {
  const match = AGENT_PROVIDERS.find((provider) => provider.id === id)
  return (
    match ??
    AGENT_PROVIDERS.find((provider) => provider.id === DEFAULT_AGENT_PROVIDER) ??
    AGENT_PROVIDERS[0]
  )
}

export function agentProviderOptions(): { label: string; value: AgentProviderId }[] {
  return AGENT_PROVIDERS.map((provider) => ({ label: provider.label, value: provider.id }))
}
