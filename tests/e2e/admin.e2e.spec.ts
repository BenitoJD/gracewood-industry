import { test, expect, Page, BrowserContext } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'
import { testPayload } from '../helpers/test-payload'

test.describe('Admin Panel', () => {
  let page: Page
  let context: BrowserContext

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()

    context = await browser.newContext()
    page = await context.newPage()

    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await context.close()
    await cleanupTestUser()
  })

  test('can navigate to dashboard', async () => {
    await page.goto('http://localhost:3000/admin')
    await expect(page).toHaveURL('http://localhost:3000/admin')
    const dashboardArtifact = page.locator('span[title="Dashboard"]').first()
    await expect(dashboardArtifact).toBeVisible()
  })

  test('can navigate to list view', async () => {
    await page.goto('http://localhost:3000/admin/collections/users')
    // Payload appends list params (e.g. ?depth=1&limit=10): assert the path, not the exact query string
    await expect(page).toHaveURL(/\/admin\/collections\/users(\?.*)?$/)
    const listViewArtifact = page.locator('h1', { hasText: 'Users' }).first()
    await expect(listViewArtifact).toBeVisible()
  })

  test('can navigate to edit view', async () => {
    await page.goto('http://localhost:3000/admin/collections/users/create')
    await expect(page).toHaveURL(/\/admin\/collections\/users\/[a-zA-Z0-9-_]+/)
    const editViewArtifact = page.locator('input[name="email"]')
    await expect(editViewArtifact).toBeVisible()
  })

  test('CRM, catalog, HR and settings admin views render without errors', async () => {
    test.setTimeout(120000)
    const views: [string, RegExp][] = [
      ['/admin/collections/leads', /Leads/],
      ['/admin/collections/packages', /Packages/],
      ['/admin/collections/products', /Products/],
      ['/admin/collections/videos', /Videos/],
      ['/admin/collections/applications', /Applications/],
      ['/admin/collections/redirects', /Redirects/],
      ['/admin/globals/site-settings', /Site Settings/],
      ['/admin/globals/lead-settings', /Lead Settings/],
      ['/admin/globals/estimator-settings', /Estimator Settings/],
      ['/admin/globals/agent-settings', /AI Agent Settings/],
    ]
    for (const [url, heading] of views) {
      const resp = await page.goto(`http://localhost:3000${url}`, { waitUntil: 'domcontentloaded' })
      expect(resp?.status(), url).toBeLessThan(400)
      await page.waitForURL((u) => u.pathname.startsWith(url), { timeout: 15000 })
      await expect(page.locator('body')).not.toContainText('Something went wrong')
      await expect(page.locator('h1', { hasText: heading }).first(), `${url} heading`).toBeVisible({
        timeout: 15000,
      })
    }
  })

  test('AI Agent Settings lets an admin select a provider and save an encrypted API key', async () => {
    const payload = await testPayload()
    const original = await payload.findGlobal({ slug: 'agent-settings', depth: 0 })
    try {
      await page.goto('http://localhost:3000/admin/globals/agent-settings', {
        waitUntil: 'domcontentloaded',
      })
      await expect(page.locator('h1', { hasText: 'AI Agent Settings' }).first()).toBeVisible({
        timeout: 15000,
      })

      // Password-style key field never renders the saved/encrypted value.
      const keyInput = page.locator('#field-apiKey')
      await expect(keyInput).toHaveAttribute('type', 'password')

      // Choose Command Code (GOAT / Pro / Max) from the provider select.
      const providerInput = page.locator('input[id^="react-select-"]').first()
      await providerInput.click()
      await providerInput.fill('Command')
      await expect(
        page.getByText('Command Code (GOAT / Pro / Max)', { exact: true }).first(),
      ).toBeVisible()
      await page.keyboard.press('Enter')

      await keyInput.fill('cmd-e2e-secret-key-12345')
      await page.click('#action-save')

      await expect
        .poll(
          async () => {
            const doc = await payload.findGlobal({ slug: 'agent-settings', depth: 0 })
            return doc.provider === 'command-code' && Boolean(doc.apiKey?.startsWith('enc:v1:'))
          },
          { message: 'encrypted Command Code key saved in agent-settings' },
        )
        .toBe(true)
      const saved = await payload.findGlobal({ slug: 'agent-settings', depth: 0 })
      expect(saved.apiKey).not.toContain('cmd-e2e-secret-key-12345')
      await expect(keyInput).toHaveValue('')
      await expect(page.getByText('A key is saved (encrypted)', { exact: false })).toBeVisible()

      // Removing the saved key via the checkbox clears the encrypted blob.
      const clear = page.locator('#field-clearApiKey')
      await expect(clear).toBeVisible()
      await clear.check()
      await page.click('#action-save')
      await expect
        .poll(async () => (await payload.findGlobal({ slug: 'agent-settings', depth: 0 })).apiKey)
        .toBe('')
    } finally {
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
    }
  })

  test('CRM add-lead capability is disabled for manual creation (leads come from forms only)', async () => {
    await page.goto('http://localhost:3000/admin/collections/leads', {
      waitUntil: 'domcontentloaded',
    })
    await page.waitForURL((u) => u.pathname.startsWith('/admin/collections/leads'), {
      timeout: 15000,
    })
    // create view is protected by access control → should be forbidden/not available for even an admin
    const resp = await page.goto('http://localhost:3000/admin/collections/leads/create', {
      waitUntil: 'domcontentloaded',
    })
    const bodyText = await page.locator('body').innerText()
    expect(resp?.status() === 403 || /not allowed|not authorized|forbidden/i.test(bodyText)).toBe(
      true,
    )
  })
})
