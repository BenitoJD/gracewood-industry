import { expect, test } from '@playwright/test'

const PUBLIC_ROUTES = [
  '/',
  '/offers',
  '/offers/craft',
  '/offers/signature',
  '/offers/signature-luxe',
  '/products',
  '/products/kitchen',
  '/products/bedroom',
  '/products/kitchen/l-shape-kitchen',
  '/products/kitchen/l-shape-kitchen/ivory-arch',
  '/projects',
  '/projects/chettikulam-courtyard-home',
  '/projects/kanyakumari-coastal-retreat',
  '/gallery',
  '/testimonials',
  '/testimonials/priya-karthik',
  '/blog',
  '/blog/modular-kitchen-layouts-explained',
  '/blog/home-interior-cost-nagercoil-2026',
  '/blog/category/kitchen-ideas',
  '/locations',
  '/showrooms/nagercoil',
  '/services',
  '/services/cnc-cutting',
  '/services/panel-processing',
  '/design-and-build',
  '/videos',
  '/referrals',
  '/about',
  '/factory',
  '/contact',
  '/faq',
  '/careers',
  '/careers/interior-design-consultant',
  '/careers/cnc-machine-operator',
  '/estimate',
  '/style-quiz',
  '/search?q=kitchen',
  '/search',
  '/sitemap',
  '/privacy-policy',
  '/terms',
  '/thank-you',
]

test.describe('Public site smoke tests', () => {
  test('all public routes return HTTP 200', async ({ request }) => {
    test.setTimeout(120000)
    for (const route of PUBLIC_ROUTES) {
      const res = await request.get(route)
      expect(res.status(), route).toBe(200)
    }
  })

  test('homepage renders brand title, hero, navigation and D’LIFE-style structured sections', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page).toHaveTitle(/Gracewood Industry/)
    await expect(page.locator('h1').first()).toContainText('Factory-made interiors')
    await expect(page.getByRole('heading', { name: 'Professional Home Interior Design Company' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Package Offers', exact: true })).toBeVisible()
    for (const t of ['Craft', 'Signature', 'Signature Luxe']) {
      await expect(page.getByRole('heading', { name: t, exact: true }).first()).toBeVisible()
    }
    await expect(page.getByRole('heading', { name: 'What We Do', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Project Completion in 40 Working Days*' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Latest Blogs', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Projects Delivered/i })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Large Modular Furniture Factories' })).toBeVisible()
  })

  test('offers page lists all three packages with prices and comparison table', async ({ page }) => {
    await page.goto('/offers', { waitUntil: 'networkidle' })
    for (const t of ['Craft', 'Signature', 'Signature Luxe']) await expect(page.getByRole('heading', { name: t, exact: true }).first()).toBeVisible()
    await expect(page.locator('main')).toContainText('₹5.65 Lac')
    await expect(page.locator('main')).toContainText('₹11.40 Lac')
    await expect(page.locator('main')).toContainText('₹16.50 Lac')
    await expect(page.getByRole('heading', { name: 'Compare the packages at a glance' })).toBeVisible()
  })

  test('package detail shows room-by-room inclusions, sticky price card and enquiry form', async ({ page }) => {
    await page.goto('/offers/signature', { waitUntil: 'networkidle' })
    await expect(page.locator('h1')).toContainText('Signature')
    await expect(page.locator('main')).toContainText('₹11.40 Lac')
    await expect(page.getByRole('heading', { name: 'Modular Kitchen' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Hettich soft-close hardware & accessories' }).or(page.getByText('Hettich soft-close hardware & accessories').first())).toBeVisible()
    await expect(page.locator('#enquiry form')).toBeVisible()
  })

  test('product model page shows price, description and opens the enquiry modal', async ({ page }) => {
    await page.goto('/products/kitchen/l-shape-kitchen/ivory-arch', { waitUntil: 'networkidle' })
    await expect(page.locator('h1')).toContainText('Ivory Arch L-Shape Kitchen')
    await expect(page.locator('main')).toContainText('From ₹1,85,000')
    await page.getByRole('button', { name: /Talk to an Interior Design Consultant/i }).first().click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('form')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('estimate page renders the estimator', async ({ page }) => {
    await page.goto('/estimate', { waitUntil: 'networkidle' })
    await expect(page.locator('body')).toContainText('Which package fits your home')
  })

  test('GEO endpoints: llms.txt, llms-full.txt and robots.txt expose AI crawler policy', async ({ request }) => {
    const llms = await request.get('/llms.txt')
    expect(llms.ok()).toBeTruthy()
    expect(await llms.text()).toContain('# Gracewood Industry')

    const full = await request.get('/llms-full.txt')
    expect(full.ok()).toBeTruthy()
    expect(await full.text()).toContain('## Package offers')

    const robots = await request.get('/robots.txt')
    const robotsTxt = await robots.text()
    expect(robotsTxt).toContain('OAI-SearchBot')
    expect(robotsTxt).toContain('PerplexityBot')
    expect(robotsTxt).toContain('Sitemap:')
  })

  test('retired city pages redirect and blog quick answer renders', async ({ page, request }) => {
    const retiredCity = await request.get('/locations/kanyakumari', { maxRedirects: 0 })
    expect(retiredCity.status()).toBe(308)
    expect(retiredCity.headers()['location']).toContain('/locations')
    const retiredService = await request.get('/locations/tirunelveli/services/cnc-cutting', { maxRedirects: 0 })
    expect(retiredService.status()).toBe(308)
    expect(retiredService.headers()['location']).toBe('/services/cnc-cutting')
    const nagercoilAlias = await request.get('/locations/nagercoil', { maxRedirects: 0 })
    expect(nagercoilAlias.status()).toBe(308)
    expect(nagercoilAlias.headers()['location']).toBe('/showrooms/nagercoil')

    await page.goto('/blog/home-interior-cost-nagercoil-2026', { waitUntil: 'networkidle' })
    await expect(page.locator('body')).toContainText('Quick answer')
    await expect(page.locator('body')).toContainText('Key takeaways')
  })

  test('D’LIFE-parity pages: search, testimonials detail, Design ’N’ Build, videos & referrals', async ({ page }) => {
    await page.goto('/search?q=kitchen', { waitUntil: 'networkidle' })
    await expect(page.locator('body')).toContainText('results for')
    await expect(page.locator('body')).toContainText('Signature')

    await page.goto('/testimonials/priya-karthik', { waitUntil: 'networkidle' })
    await expect(page.locator('h1').first()).toContainText('CUSTOMER TESTIMONIALS')
    await expect(page.locator('main')).toContainText('Priya')

    await page.goto('/design-and-build', { waitUntil: 'networkidle' })
    await expect(page.locator('h1').first()).toContainText('Design ’N’ Build')
    await expect(page.locator('main')).toContainText('Design, Production & Execution')

    await page.goto('/videos', { waitUntil: 'networkidle' })
    await expect(page.locator('h1').first()).toContainText('VIDEO GALLERY')

    await page.goto('/referrals', { waitUntil: 'networkidle' })
    await expect(page.locator('h1').first()).toContainText('Refer a Friend')
    await expect(page.locator('main')).toContainText('Know someone planning')
  })

  test('unknown routes return the branded 404 page with helpful links', async ({ page }) => {
    const res = await page.goto('/this-page-does-not-exist', { waitUntil: 'networkidle' })
    expect(res?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('never cut')
    await page.getByRole('link', { name: 'Back to home' }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('legacy Firebase URLs redirect permanently to their new pages', async ({ request }) => {
    const redirects: [string, string][] = [
      ['/cnc_cutting.html', '/services/cnc-cutting'],
      ['/panel_processing.html', '/services/panel-processing'],
      ['/furniture_manufacturing.html', '/services/furniture-manufacturing'],
      ['/assembly.html', '/services/assembly'],
      ['/quality_control.html', '/services/quality-control'],
      ['/index.html', '/'],
    ]
    for (const [from, to] of redirects) {
      const res = await request.get(from, { maxRedirects: 0 })
      expect(res.status(), `${from} status`).toBe(301)
      expect(res.headers()['location'], from).toBe(to)
    }
  })
})
