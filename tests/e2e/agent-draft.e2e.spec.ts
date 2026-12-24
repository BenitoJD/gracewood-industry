import { test, expect } from '@playwright/test'
import sharp from 'sharp'
import { testPayload } from '../helpers/test-payload'
import { login } from '../helpers/login'

const BASE = 'http://localhost:3000'
const stamp = Date.now().toString(36)
const slug = `tst-agent-e2e-${stamp}`
const title = `TST-QA AI Agent Draft ${stamp}`
const runTopic = `TST-QA Agent topic ${stamp}`

const editorUser = {
  email: `tst-agent-editor-${stamp}@gracewood.test`,
  password: 'AgentE2E123!',
  name: 'Agent E2E Editor',
  role: 'editor' as const,
}

let postId: number | null = null
let mediaId: number | null = null
let runId: number | null = null
let userId: number | null = null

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
const block = (blockType: string, fields: Record<string, unknown>) => ({
  type: 'block',
  format: '',
  version: 2,
  fields: { id: `${blockType}-${stamp}`, blockType, ...fields },
})

test.describe('Daily agent drafts: admin review, publish & public rendering', () => {
  test.beforeAll(async () => {
    const payload = await testPayload()
    await payload.delete({ collection: 'users', where: { email: { equals: editorUser.email } } }).catch(() => undefined)
    const user = await payload.create({ collection: 'users', data: { ...editorUser } as never })
    userId = user.id

    const categoryRes = await payload.find({ collection: 'blog-categories', limit: 1, depth: 0, sort: 'name' })
    const categoryId = categoryRes.docs[0]?.id
    const authorRes = await payload.find({ collection: 'authors', limit: 1, depth: 0 })
    const authorId = authorRes.docs[0]?.id

    const buffer = await sharp({ create: { width: 1200, height: 800, channels: 3, background: { r: 226, g: 218, b: 205 } } })
      .jpeg({ quality: 80 })
      .toBuffer()
    const media = await payload.create({
      collection: 'media',
      data: {
        alt: 'TST agent hero image',
        caption: 'TST agent hero',
        credit: 'TST Agent Photographer / AgentSource',
        sourceUrl: `https://example.com/photos/tst-agent-${stamp}`,
        license: 'CC0 1.0',
      } as never,
      file: { data: buffer, mimetype: 'image/jpeg', name: `tst-agent-${stamp}.jpg`, size: buffer.length },
    })
    mediaId = media.id

    const post = await payload.create({
      collection: 'blog-posts',
      draft: true,
      context: { disableRevalidate: true },
      data: {
        title,
        slug,
        excerpt: 'An AI-assisted draft waiting for an editor to review and publish it.',
        quickAnswer: 'An editor reviews the draft, edits if needed, and publishes it to the blog.',
        keyTakeaways: ['Drafted by the agent', 'Reviewed by a human', 'Published only after approval'],
        author: authorId,
        category: categoryId,
        heroImage: mediaId,
        content: {
          root: {
            type: 'root',
            format: '',
            indent: 0,
            version: 1,
            direction: 'ltr',
            children: [
              paragraph('Opening paragraph of the AI-assisted draft.'),
              block('callout', {
                tone: 'tip',
                heading: 'Agent tip',
                body: 'Review facts and sources before publishing.',
              }),
              block('ctaBanner', {
                heading: 'Talk to our designers',
                body: 'Plan your interiors with the Gracewood team.',
                buttonLabel: 'Book a consultation',
                buttonHref: '/contact',
              }),
            ],
          },
        },
        publishedAt: new Date().toISOString(),
        readTimeMinutes: 2,
        isFeatured: false,
        aiGenerated: true,
        aiSources: [
          { title: 'Trend source one', url: 'https://example.com/trends/one', publisher: 'Example Trends' },
          { title: 'Guide source two', url: 'https://example.com/guides/two', publisher: 'Example Guides' },
        ],
        seo: { title: `${title} SEO`, description: 'SEO description for the agent E2E draft.' },
        _status: 'draft',
      } as never,
    })
    postId = post.id

    const run = await payload.create({
      collection: 'agent-runs',
      context: { disableRevalidate: true },
      data: {
        status: 'success',
        startedAt: new Date().toISOString(),
        finishedAt: new Date().toISOString(),
        topic: runTopic,
        model: 'test-e2e',
        post: postId,
        summary: 'Draft created for admin review.',
      } as never,
    })
    runId = run.id
  })

  test.afterAll(async () => {
    const payload = await testPayload()
    if (runId) await payload.delete({ collection: 'agent-runs', id: runId }).catch(() => undefined)
    if (postId) {
      await payload.delete({ collection: 'agent-runs', where: { post: { equals: postId } } }).catch(() => undefined)
      await payload.delete({ collection: 'blog-posts', id: postId }).catch(() => undefined)
    }
    if (mediaId) await payload.delete({ collection: 'media', id: mediaId }).catch(() => undefined)
    if (userId) await payload.delete({ collection: 'users', id: userId }).catch(() => undefined)
  })

  test('an editor reviews the AI draft in admin, sees provenance and publishes it to the public blog', async ({ browser }) => {
    test.setTimeout(120000)
    const context = await browser.newContext()
    const page = await context.newPage()

    await login({ page, user: editorUser, serverURL: BASE })
    await page.goto(`${BASE}/admin/collections/blog-posts/${postId}`, { waitUntil: 'domcontentloaded' })
    await page.waitForURL((u) => u.pathname.startsWith(`/admin/collections/blog-posts/${postId}`), { timeout: 30000 })
    await expect(page.locator('body')).not.toContainText('Something went wrong')

    // Provenance shown to reviewers
    const bodyText = await page.locator('body').innerText()
    expect(bodyText).toContain('Created by the daily content agent')
    expect(bodyText).toContain('Agent research sources')

    // Editors can trigger the content agent directly from the document controls.
    const triggerButton = page.locator('#gw-run-agent-button')
    await expect(triggerButton).toBeVisible()
    await expect(triggerButton).toContainText('Generate blog post')
    // Source rows are visible/editable in the form
    const inputValues = await page
      .locator('input')
      .evaluateAll((inputs) => inputs.map((input) => (input as HTMLInputElement).value))
    expect(inputValues).toContain('https://example.com/trends/one')

    // Publish the draft (non-autosave PATCH/POST)
    const saved = page.waitForResponse(
      (res) =>
        /\/api\/blog-posts\/\d+/.test(res.url()) &&
        ['PATCH', 'POST'].includes(res.request().method()) &&
        !res.url().includes('draft=true') &&
        res.status() < 400,
      { timeout: 30000 },
    )
    await page.locator('#action-save').click()
    await saved

    // Public blog page now renders the article, blocks, hero image credit and no draft-review fields
    const publicPage = await context.newPage()
    const resp = await publicPage.goto(`${BASE}/blog/${slug}`, { waitUntil: 'domcontentloaded' })
    expect(resp?.status()).toBe(200)
    await expect(publicPage.locator('h1')).toHaveText(title)
    const callout = publicPage.locator('.gw-block.gw-callout', { hasText: 'Agent tip' })
    await expect(callout).toBeVisible({ timeout: 15000 })
    await expect(callout.locator('.gw-callout-text')).toHaveText('Review facts and sources before publishing.')
    const cta = publicPage.locator('.gw-block.gw-cta a.gw-cta-button')
    await expect(cta).toHaveText('Book a consultation')
    await expect(cta).toHaveAttribute('href', '/contact')
    const publicText = await publicPage.locator('body').innerText()
    expect(publicText).not.toContain('TST Agent Photographer')
    expect(publicText).not.toContain('https://example.com/trends/one')

    // Agent Runs log is visible to staff in admin
    await page.goto(`${BASE}/admin/collections/agent-runs`, { waitUntil: 'domcontentloaded' })
    await page.waitForURL((u) => u.pathname.startsWith('/admin/collections/agent-runs'), { timeout: 30000 })
    await expect(page.locator('h1', { hasText: 'Agent Runs' }).first()).toBeVisible({ timeout: 15000 })
    await expect(page.locator('body')).toContainText(runTopic)

    await context.close()
  })
})
