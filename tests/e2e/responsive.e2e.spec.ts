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
  test('bottom nav → sticky mobile header → desktop nav switch and menu controls stay inside the viewport', async ({ browser }) => {
    for (const [w, h] of [
      [280, 653],
      [320, 568],
      [390, 844],
      [768, 1024],
      [992, 900],
      [1024, 768],
      [1440, 900],
    ] as const) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } })
      const page = await ctx.newPage()
      await page.goto('/', { waitUntil: 'load' })
      const menuBtn = page.locator('button[aria-label="Open menu"]:visible').first()
      const productsBtn = page.locator('header nav[aria-label="Primary"]').getByRole('button', { name: /^Products/ })
      const bottomNav = page.locator('nav[aria-label="Mobile quick links"]')
      const belowDesktop = w < 992
      const belowPhone = w < 468

      await expect(menuBtn, `menu button visible at ${w}px`).toBeVisible()
      const box = await menuBtn.boundingBox()
      expect(box!.x + box!.width, `menu button fits at ${w}px`).toBeLessThanOrEqual(w)

      if (belowPhone) {
        await expect(bottomNav).toBeVisible()
        await expect(bottomNav.getByRole('link', { name: 'Offers' })).toBeVisible()
      } else {
        await expect(bottomNav).toBeHidden()
      }

      if (belowDesktop) {
        await expect(productsBtn).toBeHidden()
        // Mobile hamburger strip is a 60px column flush to the right edge at 469–991px
        if (w >= 469) {
          const strip = page.locator('header button[aria-controls="gw-mobile-drawer"]:visible').first()
          const stripBox = await strip.boundingBox()
          expect(Math.round(stripBox!.x + stripBox!.width), `burger strip reaches right edge at ${w}px`).toBe(w)
          expect(Math.round(stripBox!.width)).toBe(60)
        }
      } else {
        await expect(productsBtn).toBeVisible()
        await expect(page.getByRole('link', { name: 'Free Estimate', exact: true })).toBeVisible()
        // D'LIFE keeps search inside the slide-in menu drawer, not in the desktop top strip
        await expect(page.locator('header a[href="/search"]:visible')).toHaveCount(0)
      }

      await menuBtn.click()
      if (belowDesktop) {
        const drawer = page.getByRole('dialog', { name: 'Menu' })
        await expect(drawer).toBeVisible()
        await expect(drawer.locator('a[href="/search"]')).toBeVisible()
        const closeBtn = drawer.getByRole('button', { name: 'Close menu' })
        await expect(closeBtn).toBeVisible()
        const cBox = await closeBtn.boundingBox()
        expect(cBox!.x + cBox!.width, `drawer close button fits at ${w}px`).toBeLessThanOrEqual(w)
        await closeBtn.click()
        await expect(drawer).toBeHidden()
      } else {
        // Desktop hamburger opens the white utility dropdown under the nav, like D'LIFE
        const util = page.locator('header nav[aria-label="Primary"] a[href="/faq"]:visible').first()
        await expect(util).toBeVisible()
        const uBox = await util.boundingBox()
        expect(uBox!.x + uBox!.width, `utility dropdown fits at ${w}px`).toBeLessThanOrEqual(w)
        await page.keyboard.press('Escape')
        await expect(util).toBeHidden()
        await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden()
      }
      await ctx.close()
    }
  })

  test('fixed mobile bottom nav, mobile rail and desktop rail match the D’LIFE breakpoints', async ({ browser }) => {
    for (const [w, h, navVisible, tabVisible, barHeight, glassW, glassH] of [
      [390, 844, true, true, 72, 39, 104],
      [430, 932, true, true, 78, 39, 104],
      [768, 1024, false, true, 0, 54, 174],
      [1440, 900, false, false, 0, 57, 154],
    ] as const) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } })
      const page = await ctx.newPage()
      await page.goto('/', { waitUntil: 'load' })
      const nav = page.locator('nav[aria-label="Mobile quick links"]')
      const estimateTab = page.locator('a[href="/estimate"][class*="vertical-lr"]')
      if (navVisible) {
        await expect(nav).toBeVisible()
        await expect(nav.locator('a[href="/about"]')).toBeVisible()
        await expect(nav.locator('a[href="/offers"]')).toBeVisible()
        await expect(nav.locator('a[href="/gallery"]')).toBeVisible()
        await expect(nav.getByRole('button', { name: 'Open menu' })).toBeVisible()
        const barBox = await nav.boundingBox()
        expect(Math.round(barBox!.height), `bottom bar height at ${w}px`).toBe(barHeight)
        const hump = await nav.evaluate((el) => getComputedStyle(el, '::before').backgroundImage)
        expect(hump).toContain('btm-hump.svg')
        // The fixed bar stays anchored inside the viewport when scrolled to the footer
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
        await page.waitForTimeout(250)
        const scrolledBarBox = await nav.boundingBox()
        expect(scrolledBarBox!.y + scrolledBarBox!.height).toBeLessThanOrEqual(h + 1)
        await page.evaluate(() => window.scrollTo(0, 0))
        await page.waitForTimeout(150)
      } else {
        await expect(nav).toBeHidden()
      }
      if (tabVisible) {
        await expect(estimateTab).toBeVisible()
        const tabBox = await estimateTab.boundingBox()
        expect(Math.round(tabBox!.width), `mobile estimate tab width at ${w}px`).toBe(w < 992 ? (w < 576 ? Math.round(glassW) : 54) : 0)
      } else {
        await expect(estimateTab).toBeHidden()
      }

      const glass = page.locator('.dl-rail-glass:visible').first()
      await expect(glass).toBeVisible()
      const railInfo = await glass.evaluate((el) => {
        const r = el.getBoundingClientRect()
        const cs = getComputedStyle(el)
        return {
          w: Math.round(r.width),
          h: Math.round(r.height),
          blur: cs.backdropFilter,
          mail: Array.from(el.querySelectorAll('a')).some((a) => {
            const b = a.getBoundingClientRect()
            return a.getAttribute('href')?.startsWith('mailto:') && b.width > 0 && b.height > 0
          }),
        }
      })
      expect(railInfo.blur).toContain('blur(30px)')
      expect(railInfo.w, `rail glass width at ${w}px`).toBe(glassW)
      expect(railInfo.h, `rail glass height at ${w}px`).toBeLessThanOrEqual(glassH + 2)
      expect(railInfo.h, `rail glass height at ${w}px`).toBeGreaterThanOrEqual(glassH - 2)
      // Send Mail is present from 576px up (mobile band 576–991 and desktop rail)
      expect(railInfo.mail, `rail Send Mail at ${w}px`).toBe(w >= 576)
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
