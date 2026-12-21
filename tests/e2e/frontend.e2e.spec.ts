import { expect, test } from '@playwright/test'

const PUBLIC_ROUTES = [
  '/',
  '/offers',
  '/offers/cut-and-nest',
  '/offers/complete-panel-kit',
  '/offers/production-partner',
  '/products',
  '/products/kitchen-components',
  '/products/wardrobe-components',
  '/products/kitchen-components/kitchen-shutters',
  '/products/kitchen-components/kitchen-shutters/pressed-kitchen-shutter',
  '/projects',
  '/projects/kitchen-batch-nagercoil',
  '/projects/wardrobe-batch-kanyakumari',
  '/gallery',
  '/testimonials',
  '/testimonials/arun-kitchen-studio',
  '/blog',
  '/blog/cnc-job-work-rates-nagercoil-2026',
  '/blog/category/rates-quotes',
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

  test('homepage renders brand title, hero, navigation and job-work structured sections', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page).toHaveTitle(/Gracewood Industry/)
    await expect(page.locator('header a[aria-label="Gracewood Industry: Home"]').first()).toContainText(/Gracewood\s*Industry/i)
    await expect(page.locator('h1').first()).toContainText('You design it. We machine it.')
    for (const heading of [
      /B2B CNC job work & panel processing/i,
      /Price list/i,
      /What we machine/i,
      /500\+ jobs machined/i,
      /Inside our nagercoil job-work factory/i,
      /Trade guides & job-work notes/i,
    ]) {
      await expect(page.getByRole('heading', { name: heading }).first(), `home heading ${heading}`).toBeVisible()
    }
    for (const label of [
      'Double Side Laminate',
      'Single Side Laminate',
      'Acrylic – Single Side Laminated',
      'Multiwood – Laminated',
      'Cutting Charge',
      'Acrylic Cutting Charge',
      '2MM Edgeband Lipping',
      '0.8MM Edgeband Lipping',
      'Holes',
      'Connector Drill Charge',
      'Factory Assembling',
      'Installation Charge - On Site',
    ]) {
      await expect(page.getByText(label, { exact: true }).first(), `home rate ${label}`).toBeVisible()
    }
  })

  test('offers page lists every price separately with the rate-card poster and table', async ({ page }) => {
    await page.goto('/offers', { waitUntil: 'networkidle' })
    await expect(page.locator('h1')).toContainText('Price List')
    for (const label of ['Double Side Laminate', 'Single Side Laminate', 'Acrylic Cutting Charge', '2MM Edgeband Lipping', 'Installation Charge - On Site']) {
      await expect(page.getByText(label, { exact: true }).first(), `offers ${label}`).toBeVisible()
    }
    for (const amount of ['₹340', '₹170', '₹500', '₹700', '₹350', '₹450', '₹9', '₹8', '₹25', '₹150']) {
      await expect(page.locator('main')).toContainText(amount)
    }
    await expect(page.getByRole('heading', { name: 'Price list at a glance' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Our full price list on one card' })).toBeVisible()
    await expect(page.locator('a[href="/rates/gracewood-price-list.png"][download]').first()).toBeVisible()
  })

  test('legacy package detail URLs redirect to the price list', async ({ page, request }) => {
    const res = await request.get('/offers/complete-panel-kit', { maxRedirects: 0 })
    expect(res.status()).toBe(308)
    expect(res.headers()['location']).toBe('/offers')
    await page.goto('/offers/complete-panel-kit', { waitUntil: 'networkidle' })
    await expect(page).toHaveURL(/\/offers$/)
    await expect(page.locator('h1')).toContainText('Price List')
  })

  test('product model page shows description, rate and opens the enquiry modal', async ({ page }) => {
    await page.goto('/products/kitchen-components/kitchen-shutters/pressed-kitchen-shutter', { waitUntil: 'networkidle' })
    await expect(page.locator('h1')).toContainText('Pressed Laminate Kitchen Shutter')
    await expect(page.locator('main')).toContainText('On request')
    await page.getByRole('button', { name: /Get a Quote for This Component/i }).first().click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('form')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('estimate page renders the job-work estimator', async ({ page }) => {
    await page.goto('/estimate', { waitUntil: 'networkidle' })
    await expect(page.locator('body')).toContainText('Enter quantities for anything on our price list')
  })

  test('GEO endpoints: llms.txt, llms-full.txt and robots.txt expose AI crawler policy', async ({ request }) => {
    const llms = await request.get('/llms.txt')
    expect(llms.ok()).toBeTruthy()
    expect(await llms.text()).toContain('# Gracewood Industry')

    const full = await request.get('/llms-full.txt')
    expect(full.ok()).toBeTruthy()
    expect(await full.text()).toContain('## Price list')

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

    await page.goto('/blog/cnc-job-work-rates-nagercoil-2026', { waitUntil: 'networkidle' })
    await expect(page.locator('body')).toContainText('Quick answer')
    await expect(page.locator('body')).toContainText('Key takeaways')
  })

  test('D’LIFE-parity pages: search, testimonials detail, how job work works, videos & referrals', async ({ page }) => {
    await page.goto('/search?q=kitchen', { waitUntil: 'networkidle' })
    await expect(page.locator('body')).toContainText('results for')
    await expect(page.locator('body')).toContainText('Kitchen')

    await page.goto('/testimonials/arun-kitchen-studio', { waitUntil: 'networkidle' })
    await expect(page.locator('h1').first()).toContainText('TRADE PARTNER TESTIMONIALS')
    await expect(page.locator('main')).toContainText('Arun K.')

    await page.goto('/design-and-build', { waitUntil: 'networkidle' })
    await expect(page.locator('h1').first()).toContainText('How Job Work Works')
    await expect(page.locator('main')).toContainText('From Cut List to Labelled Panels')

    await page.goto('/videos', { waitUntil: 'networkidle' })
    await expect(page.locator('h1').first()).toContainText('VIDEO GALLERY')
    await expect(page.locator('main')).toContainText('CNC cutting in close-up')

    await page.goto('/referrals', { waitUntil: 'networkidle' })
    await expect(page.locator('h1').first()).toContainText('Trade Partner Programme')
    await expect(page.locator('main')).toContainText('Refer a job-work batch')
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
      ['/furniture_manufacturing.html', '/products'],
      ['/assembly.html', '/products'],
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
