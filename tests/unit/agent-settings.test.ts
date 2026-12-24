// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AGENT_PROVIDERS,
  DEFAULT_AGENT_PROVIDER,
  agentProviderOptions,
  getAgentProvider,
} from '@/agent/providers'
import { decryptSecret, encryptSecret, isEncryptedSecret } from '@/agent/secrets'
import { AgentConfigError, createLlmClient, resolveLlmConfig } from '@/agent/llm'
import type { StoredAgentSettings } from '@/agent/types'

const TEST_SECRET = 'unit-test-payload-secret'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('agent settings secrets', () => {
  it('encrypts API keys with a random IV and decrypts them with PAYLOAD_SECRET', () => {
    const encrypted = encryptSecret('sk-super-secret-key', TEST_SECRET)
    expect(isEncryptedSecret(encrypted)).toBe(true)
    expect(encrypted.startsWith('enc:v1:')).toBe(true)
    expect(encrypted).not.toContain('sk-super-secret-key')
    expect(decryptSecret(encrypted, TEST_SECRET)).toBe('sk-super-secret-key')
    // Re-encrypting produces a different ciphertext
    expect(encryptSecret('sk-super-secret-key', TEST_SECRET)).not.toBe(encrypted)
    // Wrong secret cannot decrypt it
    expect(() => decryptSecret(encrypted, 'other-secret')).toThrow()
    // Plaintext (env/legacy) passes through for runtime resolution
    expect(decryptSecret('plain-key', TEST_SECRET)).toBe('plain-key')
  })
})

describe('agent provider registry', () => {
  it('ships Command Code (default) and OpenCode Go presets and is extensible', () => {
    expect(DEFAULT_AGENT_PROVIDER).toBe('command-code')
    expect(agentProviderOptions().map((o) => o.value)).toEqual(['command-code', 'opencode-go'])
    expect(getAgentProvider('opencode-go')).toMatchObject({
      baseUrl: 'https://opencode.ai/inference/go/openai/v1',
      defaultModel: 'deepseek-v4.1-flash',
      sessionHeader: 'x-opencode-session',
    })
    expect(getAgentProvider('command-code')).toMatchObject({
      baseUrl: 'https://api.commandcode.ai/provider/v1',
      defaultModel: 'deepseek/deepseek-v4.1-flash',
      sessionHeader: 'CommandCode-Session-Id',
    })
    // Unknown values fall back safely to the default preset
    expect(getAgentProvider('unknown').id).toBe('command-code')
    expect(AGENT_PROVIDERS[0].id).toBe(DEFAULT_AGENT_PROVIDER)
  })
})

describe('resolveLlmConfig', () => {
  it('falls back to env variables when admin settings have no saved key', () => {
    const config = resolveLlmConfig(null, {
      AGENT_LLM_API_KEY: 'env-key',
      AGENT_LLM_BASE_URL: 'https://env.example.com/v1',
      AGENT_LLM_MODEL: 'env-model',
    })
    expect(config).toMatchObject({
      baseUrl: 'https://env.example.com/v1',
      apiKey: 'env-key',
      model: 'env-model',
      sessionHeader: null,
    })
    // Selecting a provider without a saved key still falls back to env
    const partial = resolveLlmConfig(
      { provider: 'command-code', apiKey: '' },
      { AGENT_LLM_API_KEY: 'env-key' },
    )
    expect(partial.baseUrl).toBe('https://api.openai.com/v1')
    expect(partial.apiKey).toBe('env-key')
  })

  it('throws a helpful config error when no admin key and no env key exist', () => {
    vi.stubEnv('PAYLOAD_SECRET', TEST_SECRET)
    expect(() => resolveLlmConfig(null, {})).toThrow(AgentConfigError)
    expect(() => resolveLlmConfig(null, {})).toThrow(/AGENT_LLM_API_KEY/)
    // Local/self-hosted endpoints are not exempt from requiring an API key.
    expect(() =>
      resolveLlmConfig(null, { AGENT_LLM_BASE_URL: 'http://localhost:11434/v1' }),
    ).toThrow(AgentConfigError)
    expect(() =>
      resolveLlmConfig(
        { provider: 'command-code', apiKey: '' },
        { AGENT_LLM_BASE_URL: 'http://127.0.0.1:11434/v1' },
      ),
    ).toThrow(/AGENT_LLM_API_KEY/)
  })

  it('resolves the OpenCode Go preset with its default model, custom model override and session header', () => {
    vi.stubEnv('PAYLOAD_SECRET', TEST_SECRET)
    const settings: StoredAgentSettings = {
      provider: 'opencode-go',
      apiKey: encryptSecret('oc-key-123', TEST_SECRET),
      model: '',
    }
    const config = resolveLlmConfig(settings, {})
    expect(config).toMatchObject({
      provider: 'opencode-go',
      baseUrl: 'https://opencode.ai/inference/go/openai/v1',
      apiKey: 'oc-key-123',
      model: 'deepseek-v4.1-flash',
      sessionHeader: 'x-opencode-session',
    })
    expect(resolveLlmConfig({ ...settings, model: 'glm-5.3-flash' }, {}).model).toBe(
      'glm-5.3-flash',
    )
  })

  it('resolves the Command Code preset with its default model and session header', () => {
    vi.stubEnv('PAYLOAD_SECRET', TEST_SECRET)
    const config = resolveLlmConfig(
      {
        provider: 'command-code',
        apiKey: encryptSecret('cmd-key-456', TEST_SECRET),
        model: 'moonshotai/Kimi-K3',
      },
      {},
    )
    expect(config).toMatchObject({
      provider: 'command-code',
      baseUrl: 'https://api.commandcode.ai/provider/v1',
      apiKey: 'cmd-key-456',
      model: 'moonshotai/Kimi-K3',
      sessionHeader: 'CommandCode-Session-Id',
    })
    expect(
      resolveLlmConfig(
        { provider: 'command-code', apiKey: encryptSecret('cmd-key-456', TEST_SECRET) },
        {},
      ).model,
    ).toBe('deepseek/deepseek-v4.1-flash')
  })

  it('reports a clear error when the saved key cannot be decrypted', () => {
    vi.stubEnv('PAYLOAD_SECRET', 'new-secret-that-differs')
    const encryptedWithOld = encryptSecret('cmd-key-456', 'old-secret')
    expect(() =>
      resolveLlmConfig({ provider: 'command-code', apiKey: encryptedWithOld }, {}),
    ).toThrow(/AI Agent Settings/)
  })
})

describe('provider HTTP client headers', () => {
  const mockFetch = () => {
    const fetchMock = vi.fn(
      async (_input: RequestInfo | URL, _init?: RequestInit) =>
        new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
    )
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
  }

  it('sends bearer auth and x-opencode-session to OpenCode Go', async () => {
    vi.stubEnv('PAYLOAD_SECRET', TEST_SECRET)
    const fetchMock = mockFetch()
    const client = createLlmClient(
      resolveLlmConfig(
        { provider: 'opencode-go', apiKey: encryptSecret('oc-key', TEST_SECRET) },
        {},
      ),
    )
    await client.generate({ step: 'plan', system: 'system', user: 'user' })
    await client.generate({ step: 'write', system: 'system', user: 'user' })
    const firstUrl = String(fetchMock.mock.calls[0]?.[0])
    expect(firstUrl).toBe('https://opencode.ai/inference/go/openai/v1/chat/completions')
    const first = fetchMock.mock.calls[0]?.[1] as RequestInit
    const headers = first.headers as Record<string, string>
    expect(headers.authorization).toBe('Bearer oc-key')
    expect(headers['user-agent']).toContain('GracewoodContentAgent')
    expect(headers['x-opencode-session']).toBeTruthy()
    const secondHeaders = (fetchMock.mock.calls[1]?.[1] as RequestInit).headers as Record<
      string,
      string
    >
    expect(secondHeaders['x-opencode-session']).toBeTruthy()
    expect(secondHeaders['x-opencode-session']).not.toBe(headers['x-opencode-session'])
    const body = JSON.parse(String(first.body)) as Record<string, unknown>
    expect(body.model).toBe('deepseek-v4.1-flash')
  })

  it('sends bearer auth and CommandCode-Session-Id to Command Code', async () => {
    vi.stubEnv('PAYLOAD_SECRET', TEST_SECRET)
    const fetchMock = mockFetch()
    const client = createLlmClient(
      resolveLlmConfig(
        { provider: 'command-code', apiKey: encryptSecret('cmd-key', TEST_SECRET) },
        {},
      ),
    )
    await client.generate({ step: 'write', system: 'system', user: 'user' })
    const url = String(fetchMock.mock.calls[0]?.[0])
    expect(url).toBe('https://api.commandcode.ai/provider/v1/chat/completions')
    const headers = (fetchMock.mock.calls[0]?.[1] as RequestInit).headers as Record<string, string>
    expect(headers.authorization).toBe('Bearer cmd-key')
    expect(headers['CommandCode-Session-Id']).toBeTruthy()
    const body = JSON.parse(String((fetchMock.mock.calls[0]?.[1] as RequestInit).body)) as Record<
      string,
      unknown
    >
    expect(body.model).toBe('deepseek/deepseek-v4.1-flash')
  })
})
