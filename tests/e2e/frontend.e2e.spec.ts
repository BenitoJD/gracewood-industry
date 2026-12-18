import { test, expect } from '@playwright/test'

test.describe('Frontend', () => {
  test('homepage renders with brand title and hero', async ({ page }) => {
    await page.goto('http://localhost:3000')

    await expect(page).toHaveTitle(/Gracewood Industry/)

    const heading = page.locator('h1').first()
    await expect(heading).toContainText('Factory-made interiors')
  })

  test('offers page lists packages', async ({ page }) => {
    await page.goto('http://localhost:3000/offers')
    await expect(page.locator('body')).toContainText('Signature')
  })

  test('estimate page renders the estimator', async ({ page }) => {
    await page.goto('http://localhost:3000/estimate')
    await expect(page.locator('body')).toContainText('Which package fits your home')
  })

  test('GEO endpoints: llms.txt, llms-full.txt and robots.txt expose AI crawler policy', async ({ request }) => {
    const llms = await request.get('http://localhost:3000/llms.txt')
    expect(llms.ok()).toBeTruthy()
    expect(await llms.text()).toContain('# Gracewood Industry')

    const full = await request.get('http://localhost:3000/llms-full.txt')
    expect(full.ok()).toBeTruthy()
    expect(await full.text()).toContain('## Package offers')

    const robots = await request.get('http://localhost:3000/robots.txt')
    const robotsTxt = await robots.text()
    expect(robotsTxt).toContain('OAI-SearchBot')
    expect(robotsTxt).toContain('PerplexityBot')
    expect(robotsTxt).toContain('Sitemap:')
  })

  test('city × service landing page and blog quick answer render', async ({ page }) => {
    await page.goto('http://localhost:3000/locations/nagercoil/services/kitchen-wardrobes')
    await expect(page.locator('h1').first()).toContainText('Kitchen & Wardrobes in Nagercoil')

    await page.goto('http://localhost:3000/blog/home-interior-cost-nagercoil-2026')
    await expect(page.locator('body')).toContainText('Quick answer')
    await expect(page.locator('body')).toContainText('Key takeaways')
  })

  test('D’LIFE-parity pages: search, testimonials detail, Design ’N’ Build, videos & referrals', async ({ page }) => {
    await page.goto('http://localhost:3000/search?q=kitchen')
    await expect(page.locator('body')).toContainText('results for')
    await expect(page.locator('body')).toContainText('Signature')

    await page.goto('http://localhost:3000/testimonials/priya-karthik')
    await expect(page.locator('h1').first()).toContainText('Priya')

    await page.goto('http://localhost:3000/design-and-build')
    await expect(page.locator('h1').first()).toContainText('One team from first sketch')

    await page.goto('http://localhost:3000/videos')
    await expect(page.locator('h1').first()).toContainText('in motion')

    await page.goto('http://localhost:3000/referrals')
    await expect(page.locator('h1').first()).toContainText('Know someone planning their home')
  })
})
