import { expect, test } from '@playwright/test'
import { expectNoOverflow, trackErrors } from '../helpers/e2e'

const DEVICES = [
  { name: 'fold-cover', width: 280, height: 653, mobile: true },
  { name: 'tiny', width: 320, height: 568, mobile: true },
  { name: 'phone', width: 390, height: 844, mobile: true },
  { name: 'phone-lg', width: 430, height: 932, mobile: true },
  { name: 'landscape-phone', width: 844, height: 390, mobile: true },
  { name: 'tablet', width: 768, height: 1024, mobile: false },
  { name: 'tablet-landscape', width: 1024, height: 768, mobile: false },
  { name: 'laptop', width: 1366, height: 768, mobile: false },
  { name: 'desktop', width: 1440, height: 900, mobile: false },
  { name: 'ultrawide', width: 2560, height: 1080, mobile: false },
]

const ROUTES = [
  '/',
  '/offers',
  '/offers/signature',
  '/products',
  '/products/kitchen',
  '/products/kitchen/l-shape-kitchen/ivory-arch',
  '/projects',
  '/projects/chettikulam-courtyard-home',
  '/gallery',
  '/blog',
  '/blog/home-interior-cost-nagercoil-2026',
  '/locations',
  '/locations/nagercoil',
  '/locations/nagercoil/services/kitchen-wardrobes',
  '/showrooms/nagercoil',
  '/services/cnc-cutting',
  '/design-and-build',
  '/videos',
  '/referrals',
  '/about',
  '/factory',
  '/contact',
  '/faq',
  '/careers/interior-design-consultant',
  '/testimonials/priya-karthik',
  '/estimate',
  '/style-quiz',
  '/search?q=kitchen',
  '/sitemap',
]

const FOLD_ROUTES = ['/', '/offers', '/offers/signature', '/products/kitchen/l-shape-kitchen/ivory-arch', '/gallery', '/blog/home-interior-cost-nagercoil-2026', '/locations/nagercoil', '/design-and-build', '/contact', '/estimate']

test.describe('Responsive: no horizontal overflow on any device shape', () => {
  for (const d of DEVICES) {
    test(`${d.name} (${d.width}×${d.height})`, async ({ browser }) => {
      test.setTimeout(300000)
      const ctx = await browser.newContext({ viewport: { width: d.width, height: d.height }, isMobile: d.mobile, hasTouch: d.mobile })
      const page = await ctx.newPage()
      const routes = d.width <= 280 ? FOLD_ROUTES : ROUTES
      for (const route of routes) {
        await page.goto(route, { waitUntil: 'load', timeout: 60000 })
        await page.waitForTimeout(60)
        await expectNoOverflow(page, `${d.name} ${route}`)
      }
      await ctx.close()
    })
  }
})

test.describe('Responsive: header & sticky controls adapt to breakpoints', () => {
  test('mobile bottom nav → desktop mega-menu switch at 1024px and search/menu controls stay inside the viewport', async ({ browser }) => {
    for (const [w, h, mobileNav] of [
      [280, 653, true],
      [320, 568, true],
      [390, 844, true],
      [768, 1024, true],
      [1024, 768, false],
      [1440, 900, false],
    ] as const) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } })
      const page = await ctx.newPage()
      await page.goto('/', { waitUntil: 'load' })
      const menuBtn = page.getByRole('button', { name: 'Open menu' })
      const productsBtn = page.locator('header nav[aria-label="Primary"]').getByRole('button', { name: /^Products/ })

      if (mobileNav) {
        await expect(menuBtn, `menu button visible at ${w}px`).toBeVisible()
        await expect(productsBtn).toBeHidden()
        const box = await menuBtn.boundingBox()
        expect(box!.x + box!.width, `menu button fits at ${w}px`).toBeLessThanOrEqual(w)
        await expect(page.locator('nav[aria-label="Mobile quick links"]')).toBeVisible()
        await expect(page.locator('nav[aria-label="Mobile quick links"]').getByRole('link', { name: 'Offers' })).toBeVisible()
        // D'LIFE mobile header shows only the logo block; search lives inside the slide-in menu drawer
        await expect(page.locator('header a[href="/search"]:visible')).toHaveCount(0)
        await menuBtn.click()
        const drawer = page.getByRole('dialog', { name: 'Menu' })
        await expect(drawer).toBeVisible()
        const drawerSearch = drawer.locator('a[href="/search"]')
        await expect(drawerSearch).toBeVisible()
        const sBox = await drawerSearch.boundingBox()
        expect(sBox!.x + sBox!.width, `drawer search fits at ${w}px`).toBeLessThanOrEqual(w)
        await drawer.getByRole('button', { name: 'Close menu' }).click()
        await expect(drawer).toBeHidden()
      } else {
        // D'LIFE-style desktop header keeps a hamburger / side-menu trigger on the right of the nav
        await expect(menuBtn, `desktop hamburger visible at ${w}px`).toBeVisible()
        await expect(productsBtn).toBeVisible()
        await expect(page.locator('nav[aria-label="Mobile quick links"]')).toBeHidden()
        await expect(page.getByRole('link', { name: 'Free Estimate', exact: true })).toBeVisible()
        const searchLink = page.locator('header a[href="/search"]:visible').first()
        await expect(searchLink).toBeVisible()
        const sBox = await searchLink.boundingBox()
        expect(sBox!.x + sBox!.width, `search icon fits at ${w}px`).toBeLessThanOrEqual(w)
      }
      await ctx.close()
    }
  })

  test('fixed mobile bottom nav & vertical Free Estimate tab show below 1024px and hide on desktop', async ({ browser }) => {
    for (const [w, h, visible] of [
      [390, 844, true],
      [768, 1024, true],
      [1440, 900, false],
    ] as const) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } })
      const page = await ctx.newPage()
      await page.goto('/', { waitUntil: 'load' })
      const nav = page.locator('nav[aria-label="Mobile quick links"]')
      const estimateTab = page.locator('a[href="/estimate"][class*="vertical-rl"]')
      if (visible) {
        await expect(nav).toBeVisible()
        await expect(nav.locator('a[href="/about"]')).toBeVisible()
        await expect(nav.locator('a[href="/offers"]')).toBeVisible()
        await expect(nav.locator('a[href="/gallery"]')).toBeVisible()
        await expect(nav.getByRole('button', { name: 'Open menu' })).toBeVisible()
        await expect(estimateTab).toBeVisible()
        // The fixed bar stays anchored inside the viewport when scrolled to the footer
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
        await page.waitForTimeout(250)
        const barBox = await nav.boundingBox()
        expect(barBox!.y + barBox!.height).toBeLessThanOrEqual(h + 1)
      } else {
        await expect(nav).toBeHidden()
        await expect(estimateTab).toBeHidden()
      }
      await ctx.close()
    }
  })
})

const A11Y_ROUTES = [
  '/',
  '/offers',
  '/offers/signature',
  '/products',
  '/products/kitchen/l-shape-kitchen/ivory-arch',
  '/projects',
  '/projects/chettikulam-courtyard-home',
  '/gallery',
  '/blog',
  '/blog/home-interior-cost-nagercoil-2026',
  '/locations/nagercoil',
  '/locations/nagercoil/services/kitchen-wardrobes',
  '/showrooms/nagercoil',
  '/design-and-build',
  '/videos',
  '/referrals',
  '/about',
  '/factory',
  '/contact',
  '/faq',
  '/careers',
  '/careers/interior-design-consultant',
  '/estimate',
  '/style-quiz',
  '/search?q=kitchen',
  '/testimonials/priya-karthik',
  '/sitemap',
  '/thank-you',
]

test('content & accessibility baseline: lang, single H1, unique IDs, image alts, named controls', async ({ page }) => {
  test.setTimeout(240000)
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport)
    for (const route of A11Y_ROUTES) {
      await page.goto(route, { waitUntil: 'load', timeout: 60000 })
      const res = await page.evaluate(() => {
        const ids = Array.from(document.querySelectorAll('[id]')).map((e) => e.id)
        const dupIds = Array.from(new Set(ids.filter((v, i) => v && ids.indexOf(v) !== i)))
        const imgsMissingAlt = Array.from(document.querySelectorAll('img')).filter((i) => !i.hasAttribute('alt')).length
        const unnamed = Array.from(document.querySelectorAll('a, button'))
          .filter((el) => {
            const cs = getComputedStyle(el)
            if (cs.display === 'none' || cs.visibility === 'hidden') return false
            const name = (el.getAttribute('aria-label') || el.textContent || '').trim() || el.getAttribute('title') || ''
            return name.length === 0
          })
          .map((el) => el.outerHTML.slice(0, 120))
        return {
          h1: document.querySelectorAll('h1').length,
          lang: document.documentElement.lang,
          dupIds,
          imgsMissingAlt,
          unnamed: unnamed.slice(0, 4),
        }
      })
      const label = `${route} @ ${viewport.width}px`
      expect(res.lang, `${label} lang`).toBe('en-IN')
      expect(res.h1, `${label} should have exactly one <h1>`).toBe(1)
      expect(res.dupIds, `${label} duplicate ids`).toEqual([])
      expect(res.imgsMissingAlt, `${label} images missing alt attribute`).toBe(0)
      expect(res.unnamed, `${label} controls without accessible names`).toEqual([])
    }
  }
})

test('no console or runtime errors on key pages (mobile & desktop)', async ({ browser }) => {
  test.setTimeout(180000)
  const routes = ['/', '/offers', '/offers/signature', '/products/kitchen/l-shape-kitchen/ivory-arch', '/gallery', '/estimate', '/contact', '/style-quiz', '/search?q=kitchen', '/blog/home-interior-cost-nagercoil-2026', '/locations/nagercoil']
  for (const [w, h, mobile] of [
    [390, 844, true],
    [1440, 900, false],
  ] as const) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile })
    const page = await ctx.newPage()
    const errors = trackErrors(page)
    for (const r of routes) {
      await page.goto(r, { waitUntil: 'load', timeout: 60000 })
      await page.waitForTimeout(350)
    }
    expect(errors, `console/page errors at ${w}px`).toEqual([])
    await ctx.close()
  }
})
