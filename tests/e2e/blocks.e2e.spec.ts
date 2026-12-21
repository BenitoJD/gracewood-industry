import { test, expect } from '@playwright/test'
import { testPayload } from '../helpers/test-payload'
import { login } from '../helpers/login'

const BASE = 'http://localhost:3000'
const stamp = Date.now().toString(36)
const slug = `tst-blocks-e2e-${stamp}`
const blankSlug = `tst-blocks-editor-${stamp}`

const editorUser = {
  email: `tst-blocks-editor-${stamp}@gracewood.test`,
  password: 'BlockE2E123!',
  name: 'Blocks E2E Editor',
  role: 'editor' as const,
}

let postId: number | null = null
let blankPostId: number | null = null
let userId: number | null = null
let mediaId: number | null = null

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

test.describe('Content blocks, admin authentication & public rendering', () => {
  test.beforeAll(async () => {
    const payload = await testPayload()
    await payload.delete({ collection: 'users', where: { email: { equals: editorUser.email } } }).catch(() => undefined)
    const user = await payload.create({ collection: 'users', data: { ...editorUser } as never })
    userId = user.id

    const media = await payload.find({ collection: 'media', limit: 1, depth: 0 })
    mediaId = media.docs[0]?.id ?? null

    const children = [
      paragraph('Intro paragraph for the blocks E2E post.'),
      block('callout', { tone: 'tip', heading: 'Pro tip', body: 'Measure twice.\n\nCut once.' }),
      block('keyTakeaways', {
        heading: 'What matters',
        items: [{ text: 'Plan storage first' }, { text: 'Lock the layout early' }],
      }),
      ...(mediaId
        ? [
            block('imageWithCaption', {
              image: mediaId,
              altText: 'Finished Gracewood kitchen',
              caption: 'A finished kitchen',
            }),
          ]
        : []),
      block('quote', { quote: 'Built to last.', attribution: 'Meera', role: 'Head of Design' }),
      block('ctaBanner', {
        heading: 'Planning a renovation?',
        body: 'Talk to our team.',
        buttonLabel: 'Book a consultation',
        buttonHref: '/contact',
      }),
    ]

    const post = await payload.create({
      collection: 'blog-posts',
      data: {
        title: 'TST-QA Blocks E2E Post',
        slug,
        excerpt: 'QA post exercising admin content blocks.',
        content: { root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children } },
        publishedAt: new Date().toISOString(),
        _status: 'published',
      } as never,
    })
    postId = post.id

    // Separate clean post (single paragraph) so admin UI tests can insert their first block without ambiguity
    const blank = await payload.create({
      collection: 'blog-posts',
      data: {
        title: 'TST-QA Blocks Editor Flow',
        slug: blankSlug,
        excerpt: 'QA post for writing blocks in the admin editor.',
        content: {
          root: {
            type: 'root',
            format: '',
            indent: 0,
            version: 1,
            direction: 'ltr',
            children: [paragraph('Starting paragraph written before the block.')],
          },
        },
        publishedAt: new Date().toISOString(),
        _status: 'published',
      } as never,
    })
    blankPostId = blank.id
  })

  test.afterAll(async () => {
    const payload = await testPayload()
    if (postId) await payload.delete({ collection: 'blog-posts', id: postId }).catch(() => undefined)
    if (blankPostId) await payload.delete({ collection: 'blog-posts', id: blankPostId }).catch(() => undefined)
    if (userId) await payload.delete({ collection: 'users', id: userId }).catch(() => undefined)
  })

  test('anonymous visitors cannot reach the admin or write content through the API', async ({ browser, request }) => {
    const context = await browser.newContext()
    const page = await context.newPage()

    // Admin pages bounce unauthenticated visitors to the Payload login screen
    await page.goto(`${BASE}/admin/collections/blog-posts`)
    await page.waitForURL(/\/admin\/login/, { timeout: 30000 })
    await expect(page.locator('#field-email')).toBeVisible()
    await expect(page.locator('#field-password')).toBeVisible()

    // The REST API also rejects writes without an authenticated staff session
    const res = await request.post(`${BASE}/api/blog-posts`, {
      data: { title: 'Anonymous write', content: { root: { children: [] } } },
    })
    expect(res.status()).toBeGreaterThanOrEqual(400)

    await context.close()
  })

  test('an editor logs in and sees every content block in the blog editor', async ({ browser }) => {
    test.setTimeout(120000)
    const context = await browser.newContext()
    const page = await context.newPage()

    await login({ page, user: editorUser, serverURL: BASE })

    await page.goto(`${BASE}/admin/collections/blog-posts/${blankPostId}`, { waitUntil: 'domcontentloaded' })
    await page.waitForURL((u) => u.pathname.startsWith(`/admin/collections/blog-posts/${blankPostId}`), { timeout: 30000 })
    await expect(page.locator('body')).not.toContainText('Something went wrong')

    // Wait for the Lexical editor and open its slash menu
    const editor = page.locator('[contenteditable="true"]').first()
    await expect(editor).toBeVisible({ timeout: 45000 })
    await editor.click()
    await page.keyboard.press('End')
    await page.keyboard.press('Enter')
    await page.keyboard.type('/')
    const slashMenu = page.locator('#slash-menu')
    await expect(slashMenu).toBeVisible({ timeout: 15000 })

    // Blocks registered via BlocksFeature should be listed in the slash menu
    for (const label of ['Callout box', 'Key takeaways', 'Image with caption', 'Pull quote', 'CTA banner']) {
      await expect(slashMenu.getByText(label, { exact: true }), `${label} in slash menu`).toBeVisible({ timeout: 15000 })
    }

    await context.close()
  })

  test('an editor can insert a Callout block in the admin editor, publish it, and it renders publicly', async ({ browser }) => {
    test.setTimeout(120000)
    const context = await browser.newContext()
    const page = await context.newPage()

    await login({ page, user: editorUser, serverURL: BASE })
    await page.goto(`${BASE}/admin/collections/blog-posts/${blankPostId}`, { waitUntil: 'domcontentloaded' })
    await page.waitForURL((u) => u.pathname.startsWith(`/admin/collections/blog-posts/${blankPostId}`), { timeout: 30000 })

    const editor = page.locator('[contenteditable="true"]').first()
    await expect(editor).toBeVisible({ timeout: 45000 })
    await editor.click()
    await page.keyboard.press('End')
    await page.keyboard.press('Enter')
    await page.keyboard.type('/')
    await page.locator('#slash-menu').getByText('Callout box', { exact: true }).click()

    // The inserted block renders its fields inline inside the Lexical editor
    const headingInput = page.locator('#field-heading')
    const bodyInput = page.locator('#field-body')
    await expect(headingInput).toBeVisible({ timeout: 15000 })
    await headingInput.fill('Written in the admin editor')
    await bodyInput.fill('This callout was inserted with the slash menu and published by an editor.')

    // Inline block fields sync into the Lexical node state via the autosave cycle - wait for it
    // to flush before publishing, otherwise the publish request carries the pre-edit block fields.
    const autosaved = page.waitForResponse(
      (res) =>
        /\/api\/blog-posts\/\d+/.test(res.url()) &&
        res.url().includes('autosave=true') &&
        res.request().method() === 'PATCH' &&
        res.status() < 400,
      { timeout: 20000 },
    )
    await bodyInput.blur()
    await autosaved

    // Publish (the non-autosave PATCH/POST request)
    const saved = page.waitForResponse(
      (res) =>
        /\/api\/blog-posts\/\d+/.test(res.url()) &&
        ['PATCH', 'POST'].includes(res.request().method()) &&
        !res.url().includes('draft=true') &&
        res.status() < 400,
      { timeout: 30000 },
    )
    await page.getByRole('button', { name: 'Publish changes' }).click()
    await saved

    // The published change shows up on the public article
    const publicPage = await context.newPage()
    await publicPage.goto(`${BASE}/blog/${blankSlug}`, { waitUntil: 'domcontentloaded' })
    const callout = publicPage.locator('.gw-block.gw-callout', { hasText: 'Written in the admin editor' })
    await expect(callout).toBeVisible({ timeout: 15000 })
    await expect(callout.locator('.gw-callout-text')).toHaveText(
      'This callout was inserted with the slash menu and published by an editor.',
    )

    await context.close()
  })

  test('the published post renders all content blocks for public readers', async ({ browser }) => {
    const context = await browser.newContext()
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    const resp = await page.goto(`${BASE}/blog/${slug}`, { waitUntil: 'domcontentloaded' })
    expect(resp?.status()).toBe(200)

    // Callout
    const callout = page.locator('.gw-block.gw-callout.gw-callout-tip').first()
    await expect(callout).toBeVisible()
    await expect(callout.locator('.gw-callout-label')).toHaveText('Tip')
    await expect(callout.locator('.gw-callout-heading')).toHaveText('Pro tip')
    await expect(callout.locator('.gw-callout-text')).toHaveCount(2)

    // Key takeaways
    const takeaways = page.locator('.gw-block.gw-takeaways').first()
    await expect(takeaways).toBeVisible()
    await expect(takeaways.locator('.gw-takeaways-heading')).toHaveText('What matters')
    await expect(takeaways.locator('.gw-takeaways-item')).toHaveCount(2)

    // Pull quote
    const quote = page.locator('.gw-block.gw-quote').first()
    await expect(quote.locator('blockquote')).toHaveText('Built to last.')
    await expect(quote.locator('.gw-quote-cite')).toHaveText('By Meera, Head of Design')

    // CTA banner
    const cta = page.locator('.gw-block.gw-cta').first()
    await expect(cta.locator('.gw-cta-heading')).toHaveText('Planning a renovation?')
    const ctaLink = cta.locator('a.gw-cta-button')
    await expect(ctaLink).toHaveText('Book a consultation')
    await expect(ctaLink).toHaveAttribute('href', '/contact')

    // Image with caption (only when the seeded DB has a media item)
    if (mediaId) {
      const figure = page.locator('.gw-block.gw-figure').first()
      await expect(figure).toBeVisible()
      await expect(figure.locator('img')).toHaveAttribute('alt', 'Finished Gracewood kitchen')
      await expect(figure.locator('figcaption')).toHaveText('A finished kitchen')
    }

    // No horizontal overflow from the new blocks
    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth)
    const vw = await page.evaluate(() => window.innerWidth)
    expect(scrollW).toBeLessThanOrEqual(vw + 1)
    expect(errors).toEqual([])

    await context.close()
  })
})
