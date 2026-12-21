// @vitest-environment node
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { POST } from '@/app/api/agent/daily/route'
import { testPayload } from '../helpers/test-payload'

let payload: Payload
const savedEnv: Record<string, string | undefined> = {}
const ENV_KEYS = [
  'AGENT_CRON_SECRET',
  'AGENT_MOCK',
  'AGENT_LLM_API_KEY',
  'OPENAI_API_KEY',
  'AGENT_LLM_BASE_URL',
  'AGENT_LLM_MODEL',
]

function setEnv(key: string, value: string | undefined) {
  if (!(key in savedEnv)) savedEnv[key] = process.env[key]
  if (value === undefined) delete process.env[key]
  else process.env[key] = value
}

function request(headers: Record<string, string> = {}, body: Record<string, unknown> = {}) {
  return new Request('http://localhost/api/agent/daily', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

beforeAll(async () => {
  payload = await testPayload()
})

afterEach(async () => {
  for (const key of ENV_KEYS) {
    if (key in savedEnv) {
      if (savedEnv[key] === undefined) delete process.env[key]
      else process.env[key] = savedEnv[key]
      delete savedEnv[key]
    }
  }
  await payload
    .delete({ collection: 'agent-runs', where: { error: { like: '%AGENT_LLM_API_KEY%' } } })
    .catch(() => undefined)
})

describe('POST /api/agent/daily authentication', () => {
  it('returns 503 when AGENT_CRON_SECRET is not configured', async () => {
    setEnv('AGENT_CRON_SECRET', '')
    const res = await POST(request())
    expect(res.status).toBe(503)
    expect(await res.json()).toMatchObject({ error: expect.stringContaining('AGENT_CRON_SECRET') })
  })

  it('rejects missing or wrong bearer secrets', async () => {
    setEnv('AGENT_CRON_SECRET', 'top-secret-test-value')
    const missing = await POST(request())
    expect(missing.status).toBe(401)
    const wrong = await POST(request({ authorization: 'Bearer wrong-secret' }))
    expect(wrong.status).toBe(401)
    const wrongHeaderLength = await POST(request({ authorization: 'Bearer short' }))
    expect(wrongHeaderLength.status).toBe(401)
  })

  it('accepts the configured secret header but reports a config error when the LLM key is missing', async () => {
    setEnv('AGENT_CRON_SECRET', 'top-secret-test-value')
    setEnv('AGENT_MOCK', undefined)
    setEnv('AGENT_LLM_API_KEY', undefined)
    setEnv('OPENAI_API_KEY', undefined)
    setEnv('AGENT_LLM_BASE_URL', 'https://api.openai.com/v1')
    setEnv('AGENT_LLM_MODEL', 'gpt-4o-mini')

    const res = await POST(
      request({ authorization: 'Bearer top-secret-test-value' }, { force: true }),
    )
    expect(res.status).toBe(503)
    const json = (await res.json()) as { error?: string }
    expect(json.error).toMatch(/AGENT_LLM_API_KEY/)

    // A failed agent run was logged for admins to inspect
    const runs = await payload.find({
      collection: 'agent-runs',
      where: { error: { like: '%AGENT_LLM_API_KEY%' } },
      limit: 1,
      depth: 0,
      draft: true,
    })
    expect(runs.docs.length).toBeGreaterThan(0)
    expect(runs.docs[0].status).toBe('failed')
  })
})
