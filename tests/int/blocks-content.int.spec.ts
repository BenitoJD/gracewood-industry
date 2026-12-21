// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { TEST_PREFIX, testPayload } from '../helpers/test-payload'

let payload: Payload
const stamp = Date.now().toString(36)
const userIds: number[] = []
const postIds: number[] = []

type TestUser = { id: number; email: string; role: string; name: string; [k: string]: unknown }
const PASSWORD = 'BlockTest123!'
let editor: TestUser
let viewer: TestUser
let mediaId: number | null = null
let postSlug = ''
let postId = 0

const textNode = (text: string) => ({ type: 'text', text, format: 0, version: 1, detail: 0, mode: 'normal', style: '' })

const paragraph = (value: string) => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  textFormat: 0,
  textStyle: '',
  children: [textNode(value)],
})

/** Serialized node shape produced by Payload's Lexical BlocksFeature. */
const block = (blockType: string, fields: Record<string, unknown>) => ({
  type: 'block',
  format: '',
  version: 2,
  fields: { id: `${blockType}-${stamp}`, blockType, ...fields },
})

const contentWithBlocks = () => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [
      paragraph(`${TEST_PREFIX} opening paragraph.`),
      block('callout', { tone: 'tip', heading: 'Pro tip', body: 'Measure twice.\n\nCut once.' }),
      block('keyTakeaways', {
        heading: 'Key takeaways',
        items: [{ text: 'Measure twice' }, { text: 'Cut once' }],
      }),
      block('imageWithCaption', {
        image: mediaId,
        altText: 'Finished kitchen',
        caption: 'A finished Gracewood kitchen',
      }),
      block('quote', { quote: 'Built to last.', attribution: 'Meera', role: 'Head of Design' }),
      block('ctaBanner', {
        heading: 'Planning a renovation?',
        body: 'Talk to our team.',
        buttonLabel: 'Book a consultation',
        buttonHref: '/contact',
      }),
    ],
  },
})

async function makeUser(role: 'editor' | 'viewer'): Promise<TestUser> {
  const user = await payload.create({
    collection: 'users',
    data: { name: `${TEST_PREFIX} ${role}`, email: `tst-blocks-${role}-${stamp}@gracewood.test`, password: PASSWORD, role },
  })
  userIds.push(user.id)
  return user as unknown as TestUser
}

beforeAll(async () => {
  payload = await testPayload()
  editor = await makeUser('editor')
  viewer = await makeUser('viewer')
  const media = await payload.find({ collection: 'media', limit: 1, depth: 0 })
  mediaId = media.docs[0]?.id ?? null
  postSlug = `tst-blocks-post-${stamp}`
})

afterAll(async () => {
  if (postIds.length) {
    await payload.delete({ collection: 'blog-posts', where: { id: { in: postIds } } }).catch(() => undefined)
  }
  if (userIds.length) {
    await payload.delete({ collection: 'users', where: { id: { in: userIds } } }).catch(() => undefined)
  }
})

describe('admin authentication', () => {
  it('issues a session token for valid staff credentials and rejects a wrong password', async () => {
    const success = await payload.login({
      collection: 'users',
      data: { email: editor.email, password: PASSWORD },
    })
    expect(success.user?.email).toBe(editor.email)
    expect(success.user?.role).toBe('editor')
    expect(success.token).toBeTruthy()

    await expect(
      payload.login({ collection: 'users', data: { email: editor.email, password: 'DefinitelyWrong!' } }),
    ).rejects.toThrow()
  })

  it('rejects an unauthenticated login attempt instead of returning a user', async () => {
    const me = await payload.auth({ headers: new Headers() })
    expect(me.user).toBeFalsy()
  })
})

describe('content blocks persistence & access control', () => {
  it('anonymous and viewer users cannot create blog posts with blocks', async () => {
    const data = {
      title: `${TEST_PREFIX} Block Post`,
      slug: postSlug,
      content: contentWithBlocks(),
      publishedAt: new Date().toISOString(),
      _status: 'published',
    } as never

    await expect(payload.create({ collection: 'blog-posts', data, overrideAccess: false })).rejects.toThrow()
    await expect(
      payload.create({ collection: 'blog-posts', data, overrideAccess: false, user: viewer as never }),
    ).rejects.toThrow()
  })

  it('an editor can create a published post containing every block type and read it back intact', async () => {
    const created = await payload.create({
      collection: 'blog-posts',
      overrideAccess: false,
      user: editor as never,
      data: {
        title: `${TEST_PREFIX} Block Post`,
        slug: postSlug,
        excerpt: 'QA post exercising content blocks.',
        content: contentWithBlocks(),
        publishedAt: new Date().toISOString(),
        _status: 'published',
      } as never,
    })
    postIds.push(created.id)
    postId = created.id

    const state = created.content as unknown as { root: { children: { type: string; fields?: Record<string, unknown> }[] } }
    const blocks = state.root.children.filter((node) => node.type === 'block').map((node) => node.fields?.blockType)
    expect(blocks).toEqual(['callout', 'keyTakeaways', 'imageWithCaption', 'quote', 'ctaBanner'])

    const callout = state.root.children.find((node) => node.fields?.blockType === 'callout')?.fields
    expect(callout?.tone).toBe('tip')
    expect(callout?.body).toBe('Measure twice.\n\nCut once.')

    const takeaways = state.root.children.find((node) => node.fields?.blockType === 'keyTakeaways')?.fields
    expect((takeaways?.items as { text: string }[])?.map((item) => item.text)).toEqual(['Measure twice', 'Cut once'])

    const cta = state.root.children.find((node) => node.fields?.blockType === 'ctaBanner')?.fields
    expect(cta?.buttonHref).toBe('/contact')
  })

  it('blocks are publicly readable on a published post and stay persisted without a user session', async () => {
    const found = await payload.find({
      collection: 'blog-posts',
      overrideAccess: false,
      where: { slug: { equals: postSlug } },
      limit: 1,
      depth: 2,
    })
    expect(found.docs).toHaveLength(1)
    const doc = found.docs[0]
    const state = doc.content as unknown as { root: { children: { type: string; fields?: Record<string, unknown> }[] } }
    const blockTypes = state.root.children.filter((n) => n.type === 'block').map((n) => n.fields?.blockType)
    expect(blockTypes).toContain('ctaBanner')
    expect(blockTypes).toContain('quote')
  })

  it('viewer and anonymous users cannot update a post containing blocks, but an editor can', async () => {
    const updatedContent = {
      root: {
        type: 'root',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: [
          block('callout', { tone: 'note', heading: 'Updated', body: 'Editor update.' }),
          block('quote', { quote: 'Updated quote.', attribution: 'Editor' }),
        ],
      },
    }

    await expect(
      payload.update({
        collection: 'blog-posts',
        id: postId,
        overrideAccess: false,
        data: { content: updatedContent } as never,
      }),
    ).rejects.toThrow()

    await expect(
      payload.update({
        collection: 'blog-posts',
        id: postId,
        overrideAccess: false,
        user: viewer as never,
        data: { content: updatedContent } as never,
      }),
    ).rejects.toThrow()

    const updated = await payload.update({
      collection: 'blog-posts',
      id: postId,
      overrideAccess: false,
      user: editor as never,
      data: { content: updatedContent } as never,
    })
    const state = updated.content as unknown as { root: { children: { type: string; fields?: Record<string, unknown> }[] } }
    const blocks = state.root.children.filter((node) => node.type === 'block')
    expect(blocks).toHaveLength(2)
    expect(blocks[0].fields?.heading).toBe('Updated')
    expect(blocks[1].fields?.quote).toBe('Updated quote.')
  })
})
