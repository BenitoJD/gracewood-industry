// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { createPayloadAgentStore } from '@/agent/store'
import { resolveLlmConfig } from '@/agent/llm'
import { isEncryptedSecret } from '@/agent/secrets'
import { testPayload } from '../helpers/test-payload'

let payload: Payload
let original: { provider: string | null; apiKey: string | null; model: string | null } = {
  provider: null,
  apiKey: null,
  model: null,
}

beforeAll(async () => {
  payload = await testPayload()
  const doc = await payload.findGlobal({ slug: 'agent-settings', depth: 0 })
  original = {
    provider: doc.provider ?? null,
    apiKey: doc.apiKey ?? null,
    model: doc.model ?? null,
  }
})

afterAll(async () => {
  // Restore the dev database settings even if a test failed midway.
  await payload
    .updateGlobal({
      slug: 'agent-settings',
      data: {
        provider: original.provider || 'opencode-go',
        apiKey: original.apiKey || '',
        clearApiKey: false,
        model: original.model || '',
      } as never,
    })
    .catch(() => undefined)
})

describe('AI Agent Settings global (admin-managed LLM credentials)', () => {
  it('encrypts a saved API key at rest and resolves it for the daily agent store', async () => {
    const saved = await payload.updateGlobal({
      slug: 'agent-settings',
      data: {
        provider: 'command-code',
        apiKey: 'cmd-live-test-key-123456',
        clearApiKey: false,
        model: '',
      } as never,
    })

    expect(isEncryptedSecret(saved.apiKey)).toBe(true)
    expect(saved.apiKey).not.toContain('cmd-live-test-key-123456')

    // The raw database value is the encrypted blob, never plaintext
    const raw = await payload.findGlobal({ slug: 'agent-settings', depth: 0 })
    expect(raw.apiKey).toBe(saved.apiKey)

    // Saving other fields without replacing the key preserves the encrypted blob
    const updated = await payload.updateGlobal({
      slug: 'agent-settings',
      data: {
        provider: 'opencode-go',
        apiKey: saved.apiKey,
        clearApiKey: false,
        model: 'glm-5.3-flash',
      } as never,
    })
    expect(updated.apiKey).toBe(saved.apiKey)
    expect(updated.model).toBe('glm-5.3-flash')

    // The agent's Payload store reads the global and resolves it with the decrypted key
    const store = createPayloadAgentStore(payload)
    const settings = await store.getAgentSettings!()
    const config = resolveLlmConfig(settings, {})
    expect(config).toMatchObject({
      provider: 'opencode-go',
      baseUrl: 'https://opencode.ai/inference/go/openai/v1',
      apiKey: 'cmd-live-test-key-123456',
      model: 'glm-5.3-flash',
      sessionHeader: 'x-opencode-session',
    })
  })

  it('clears a saved key when the remove checkbox is used and trims model', async () => {
    const saved = await payload.updateGlobal({
      slug: 'agent-settings',
      data: {
        provider: 'command-code',
        apiKey: 'sk-custom-key',
        clearApiKey: false,
        model: '  qwen-test  ',
      } as never,
    })
    expect(isEncryptedSecret(saved.apiKey)).toBe(true)
    expect(saved.model).toBe('qwen-test')

    const cleared = await payload.updateGlobal({
      slug: 'agent-settings',
      data: {
        provider: 'command-code',
        apiKey: saved.apiKey,
        clearApiKey: true,
        model: 'qwen-test',
      } as never,
    })
    expect(cleared.apiKey).toBe('')
    expect(cleared.clearApiKey).toBe(false)
    const store = createPayloadAgentStore(payload)
    const settings = await store.getAgentSettings!()
    expect(settings).toMatchObject({ provider: 'command-code', apiKey: '', model: 'qwen-test' })
  })

  it('hides the settings from anonymous requests', async () => {
    await expect(
      payload.findGlobal({ slug: 'agent-settings', overrideAccess: false, depth: 0 }),
    ).rejects.toThrow()
    await expect(
      payload.updateGlobal({
        slug: 'agent-settings',
        overrideAccess: false,
        data: { provider: 'command-code', apiKey: 'anon-key' } as never,
      }),
    ).rejects.toThrow()
  })
})
