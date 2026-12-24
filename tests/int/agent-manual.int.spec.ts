// @vitest-environment node
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { POST } from '@/app/api/agent/manual/route'
import { testPayload } from '../helpers/test-payload'

let payload: Payload
const stamp = Date.now().toString(36)
const editorEmail = `tst-agent-manual-editor-${stamp}@gracewood.test`
const viewerEmail = `tst-agent-manual-viewer-${stamp}@gracewood.test`
const PASSWORD = 'AgentManual123!'
let editorToken = ''
let viewerToken = ''
let editorId: number | null = null
let viewerId: number | null = null
const createdPostIds: number[] = []
const savedEnv: Record<string, string | undefined> = {}

function setEnv(key: string, value: string | undefined) {
  if (!(key in savedEnv)) savedEnv[key] = process.env[key]
  if (value === undefined) delete process.env[key]
  else process.env[key] = value
}

function request(headers: Record<string, string> = {}, body: Record<string, unknown> = {}) {
  return new Request('http://localhost/api/agent/manual', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

beforeAll(async () => {
  payload = await testPayload()
  for (const email of [editorEmail, viewerEmail]) {
    await payload.delete({ collection: 'users', where: { email: { equals: email } } }).catch(() => undefined)
  }
  const editor = await payload.create({
    collection: 'users',
    data: { email: editorEmail, password: PASSWORD, name: 'Manual Agent Editor', role: 'editor' } as never,
  })
  const viewer = await payload.create({
    collection: 'users',
    data: { email: viewerEmail, password: PASSWORD, name: 'Manual Agent Viewer', role: 'viewer' } as never,
  })
  editorId = editor.id
  viewerId = viewer.id
  editorToken = (await payload.login({ collection: 'users', data: { email: editorEmail, password: PASSWORD } })).token || ''
  viewerToken = (await payload.login({ collection: 'users', data: { email: viewerEmail, password: PASSWORD } })).token || ''
})

afterEach(async () => {
  for (const key of Object.keys(savedEnv)) {
    const value = savedEnv[key]
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
    delete savedEnv[key]
  }
  while (createdPostIds.length) {
    const id = createdPostIds.pop()!
    await payload.delete({ collection: 'agent-runs', where: { post: { equals: id } } }).catch(() => undefined)
    await payload.delete({ collection: 'blog-posts', id }).catch(() => undefined)
  }
})

afterAll(async () => {
  for (const id of [editorId, viewerId]) {
    if (id) await payload.delete({ collection: 'users', id }).catch(() => undefined)
  }
})

describe('POST /api/agent/manual (admin UI trigger)', () => {
  it('rejects anonymous and non-editor requests', async () => {
    const anonymous = await POST(request())
    expect(anonymous.status).toBe(401)

    const viewer = await POST(request({ authorization: `JWT ${viewerToken}` }))
    expect(viewer.status).toBe(403)
    expect(await viewer.json()).toMatchObject({
      error: expect.stringContaining('admin and editor'),
    })
  })

  it('lets an editor trigger a run and returns the created post', async () => {
    setEnv('AGENT_MOCK', '1')
    setEnv('AGENT_AUTO_PUBLISH', 'false')

    const res = await POST(request({ authorization: `JWT ${editorToken}` }, { force: true }))
    expect(res.status).toBe(201)
    const json = (await res.json()) as {
      status?: string
      postId?: number
      title?: string
      published?: boolean
      slot?: string
    }
    expect(json).toMatchObject({ status: 'created', published: false })
    expect(json.postId).toBeTruthy()
    if (json.postId) createdPostIds.push(json.postId)

    const post = await payload.findByID({
      collection: 'blog-posts',
      id: json.postId!,
      depth: 0,
      draft: true,
    })
    expect(post.aiGenerated).toBe(true)
    expect(post._status).toBe('draft')
  })
})
