import { expect, test } from '@playwright/test'

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

test.describe('SEO & GEO endpoints over HTTP', () => {
  test('robots.txt welcomes search + AI crawlers and points to the sitemap', async ({ request }) => {
    const res = await request.get('/robots.txt')
    expect(res.status()).toBe(200)
    const txt = await res.text()
    for (const bot of ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'meta-externalagent']) {
      expect(txt, `robots missing ${bot}`).toContain(`User-Agent: ${bot}`)
    }
    expect(txt).toContain('Disallow: /admin')
    expect(txt).toContain('Disallow: /api/')
    expect(txt).toContain(`Sitemap: ${SITE}/sitemap.xml`)
  })

  test('sitemap.xml is well-formed, absolute and covers every content template', async ({ request }) => {
    const res = await request.get('/sitemap.xml')
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toContain('xml')
    const xml = await res.text()
    expect(xml).toContain('<urlset')
    expect(xml).toContain('</urlset>')
    const locs = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1])
    expect(locs.length).toBeGreaterThanOrEqual(70)
    expect(new Set(locs).size).toBe(locs.length)
    expect(locs.every((u) => u.startsWith(SITE))).toBe(true)
    for (const path of [
      '/',
      '/offers/cut-and-nest',
      '/products/kitchen-components/kitchen-shutters',
      '/products/kitchen-components/kitchen-shutters/pressed-kitchen-shutter',
      '/projects/kitchen-batch-nagercoil',
      '/blog/cnc-job-work-rates-nagercoil-2026',
      '/gallery',
      '/testimonials/arun-kitchen-studio',
      '/locations',
      '/showrooms/nagercoil',
      '/services/cnc-cutting',
      '/design-and-build',
      '/videos',
      '/referrals',
      '/careers/cnc-machine-operator',
    ]) {
      expect(locs, `sitemap missing ${path}`).toContain(`${SITE}${path}`)
    }
    // City × service doorway pages are retired - one factory, one service-page set.
    expect(locs.filter((u) => /\/locations\/[^/]+\/services\//.test(u))).toHaveLength(0)
    // no admin/api/thank-you leakage
    expect(locs.some((u) => /\/(admin|api|thank-you|search)(\/|$)/.test(u.replace(SITE, '')))).toBe(false)
  })

  test('llms.txt, llms-full.txt, RSS feed and web manifest are served with the right content types', async ({ request }) => {
    const llms = await request.get('/llms.txt')
    expect(llms.status()).toBe(200)
    expect(llms.headers()['content-type']).toContain('text/plain')
    expect(llms.headers()['cache-control']).toContain('max-age')
    const llmsText = await llms.text()
    expect(llmsText).toMatch(/^# Gracewood Industry/)
    expect(llmsText).toContain(`Canonical site: ${SITE}`)
    expect(llmsText).toContain('## Package offers')
    expect(llmsText).toContain(`${SITE}/offers/complete-panel-kit`)
    expect(llmsText).toContain(`${SITE}/locations`)
    expect(llmsText).not.toContain('/locations/Nagercoil')
    expect(llmsText).toContain('## Frequently asked questions')

    const full = await request.get('/llms-full.txt')
    expect(full.status()).toBe(200)
    const fullText = await full.text()
    expect(fullText.length).toBeGreaterThan(8000)
    expect(fullText).toContain('### Complete Panel Kit (10+ sheets)')
    expect(fullText).toContain('Quick answer:')
    expect(fullText).toContain('## Job-work case studies')
    expect(fullText).toContain('## Citation guidance')
    expect(fullText).toContain('## Video gallery')

    const feed = await request.get('/feed.xml')
    expect(feed.status()).toBe(200)
    expect(feed.headers()['content-type']).toContain('application/rss+xml')
    const rss = await feed.text()
    expect(rss).toContain('<rss version="2.0"')
    expect(rss).toContain('Gracewood Industry: Trade Guides &amp; Job-Work Notes')
    expect(rss).toContain('/blog/cnc-job-work-rates-nagercoil-2026')
    expect(rss.match(/<item>/g)?.length).toBeGreaterThanOrEqual(3)

    const manifest = await request.get('/manifest.webmanifest')
    expect(manifest.status()).toBe(200)
    expect(await manifest.text()).toContain('Gracewood Industry')
  })

  test('JSON-LD structured data is valid and complete on every template', async ({ request }) => {
    test.setTimeout(120000)
    const templates: [string, string[]][] = [
      ['/', ['Organization', 'WebSite', 'ItemList']],
      ['/offers', ['BreadcrumbList', 'ItemList', 'FAQPage']],
      ['/offers/complete-panel-kit', ['Product', 'BreadcrumbList', 'FAQPage']],
      ['/products', ['BreadcrumbList', 'ItemList']],
      ['/products/kitchen-components', ['BreadcrumbList', 'CollectionPage']],
      ['/products/kitchen-components/kitchen-shutters/pressed-kitchen-shutter', ['Product', 'BreadcrumbList']],
      ['/projects/kitchen-batch-nagercoil', ['CreativeWork', 'BreadcrumbList']],
      ['/gallery', ['ImageGallery', 'BreadcrumbList']],
      ['/blog/cnc-job-work-rates-nagercoil-2026', ['Article', 'FAQPage', 'BreadcrumbList']],
      ['/locations', ['FAQPage', 'BreadcrumbList']],
      ['/showrooms/nagercoil', ['LocalBusiness', 'FAQPage', 'BreadcrumbList']],
      ['/services/cnc-cutting', ['Service']],
      ['/factory', ['AboutPage', 'HowTo']],
      ['/careers/cnc-machine-operator', ['JobPosting', 'BreadcrumbList']],
      ['/estimate', ['FAQPage', 'WebApplication']],
      ['/videos', ['VideoObject', 'BreadcrumbList']],
    ]
    for (const [path, expected] of templates) {
      const res = await request.get(path)
      expect(res.status(), path).toBe(200)
      const html = await res.text()
      const blocks = Array.from(html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)).map((m) => m[1])
      expect(blocks.length, `${path} has JSON-LD`).toBeGreaterThan(0)
      const types: string[] = []
      for (const b of blocks) {
        const parsed = JSON.parse(b) as Record<string, unknown>
        const graph = (parsed['@graph'] as Record<string, unknown>[] | undefined) ?? [parsed]
        for (const node of graph) if (node && typeof node['@type'] === 'string') types.push(node['@type'] as string)
      }
      for (const t of expected) expect(types, `${path} missing schema ${t}`).toContain(t)
    }
  })

  test('meta tags: canonical, Open Graph, one H1, en-IN and noindex where required', async ({ request }) => {
    test.setTimeout(120000)
    const pages = ['/', '/offers', '/offers/complete-panel-kit', '/products', '/projects', '/gallery', '/blog', '/blog/cnc-job-work-rates-nagercoil-2026', '/locations', '/showrooms/nagercoil', '/contact', '/faq', '/estimate', '/design-and-build', '/videos', '/referrals', '/careers/cnc-machine-operator']
    for (const path of pages) {
      const html = await (await request.get(path)).text()
      // Next.js normalises the root canonical to the bare origin (no trailing slash)
      const canonical = path === '/' ? SITE : `${SITE}${path}`
      expect(html, `${path} canonical`).toContain(`<link rel="canonical" href="${canonical}"`)
      expect(html, `${path} og:title`).toContain('property="og:title"')
      expect(html, `${path} og:description`).toContain('property="og:description"')
      expect(html, `${path} lang`).toContain('lang="en-IN"')
      expect((html.match(/<h1[\s>]/g) || []).length, `${path} single h1`).toBe(1)
    }
    // pages with hero media must expose an OG image
    for (const path of ['/offers/complete-panel-kit', '/products/kitchen-components/kitchen-shutters/pressed-kitchen-shutter', '/blog/cnc-job-work-rates-nagercoil-2026', '/locations', '/showrooms/nagercoil']) {
      const html = await (await request.get(path)).text()
      expect(html, `${path} og:image`).toContain('property="og:image"')
    }
    // noindex pages
    for (const path of ['/thank-you', '/search?q=kitchen']) {
      const html = await (await request.get(path)).text()
      expect(html, `${path} noindex`).toMatch(/<meta name="robots" content="noindex/)
    }
  })
})

test.describe('Security surface', () => {
  test('private APIs are not readable anonymously', async ({ request }) => {
    for (const path of ['/api/leads', '/api/applications', '/api/private-files', '/api/users']) {
      const res = await request.get(path)
      expect([401, 403, 405], `GET ${path}`).toContain(res.status())
      const body = await res.text()
      expect(body).not.toContain('"docs"')
    }
    const postUser = await request.post('/api/users', { data: { email: 'hacker@example.com', password: 'Password123!', name: 'Hacker', role: 'admin' } })
    expect([401, 403], 'anonymous user creation must be blocked').toContain(postUser.status())
  })

  test('admin panel requires authentication', async ({ page }) => {
    await page.goto('/admin', { waitUntil: 'networkidle' })
    await expect(page.locator('#field-email')).toBeVisible()
    await expect(page.locator('#field-password')).toBeVisible()
  })

  test('security headers are present on HTML responses', async ({ request }) => {
    const res = await request.get('/')
    // Next.js sets x-powered-by: Next.js, content-type etc. Behind Caddy (prod) HSTS etc. are added at the proxy.
    expect(res.headers()['content-type']).toContain('text/html')
    expect(res.headers()['x-content-type-options']).toBe('nosniff')
    expect(res.headers()['referrer-policy']).toBeTruthy()
  })
})
