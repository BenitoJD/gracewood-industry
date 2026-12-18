import { test, expect, Page, BrowserContext } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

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
    // Payload appends list params (e.g. ?depth=1&limit=10) — assert the path, not the exact query string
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
    ]
    for (const [url, heading] of views) {
      const resp = await page.goto(`http://localhost:3000${url}`, { waitUntil: 'domcontentloaded' })
      expect(resp?.status(), url).toBeLessThan(400)
      await page.waitForURL((u) => u.pathname.startsWith(url), { timeout: 15000 })
      await expect(page.locator('body')).not.toContainText('Something went wrong')
      await expect(page.locator('h1', { hasText: heading }).first(), `${url} heading`).toBeVisible({ timeout: 15000 })
    }
  })

  test('CRM add-lead capability is disabled for manual creation (leads come from forms only)', async () => {
    await page.goto('http://localhost:3000/admin/collections/leads', { waitUntil: 'domcontentloaded' })
    await page.waitForURL((u) => u.pathname.startsWith('/admin/collections/leads'), { timeout: 15000 })
    // create view is protected by access control → should be forbidden/not available for even an admin
    const resp = await page.goto('http://localhost:3000/admin/collections/leads/create', { waitUntil: 'domcontentloaded' })
    const bodyText = await page.locator('body').innerText()
    expect(resp?.status() === 403 || /not allowed|not authorized|forbidden/i.test(bodyText)).toBe(true)
  })
})
