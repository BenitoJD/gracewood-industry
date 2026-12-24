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
  '/offers/complete-panel-kit',
  '/products',
  '/products/kitchen-components',
  '/products/kitchen-components/kitchen-shutters/pressed-kitchen-shutter',
  '/projects',
  '/projects/kitchen-batch-nagercoil',
  '/gallery',
  '/blog',
  '/blog/cnc-job-work-rates-nagercoil-2026',
  '/locations',
  '/showrooms/nagercoil',
  '/services/cnc-cutting',
  '/design-and-build',
  '/videos',
  '/referrals',
  '/about',
  '/factory',
  '/contact',
  '/faq',
  '/careers/cnc-machine-operator',
  '/testimonials/arun-kitchen-studio',
  '/estimate',
  '/style-quiz',
  '/search?q=kitchen',
  '/sitemap',
]

const FOLD_ROUTES = ['/', '/offers', '/offers/complete-panel-kit', '/products/kitchen-components/kitchen-shutters/pressed-kitchen-shutter', '/gallery', '/blog/cnc-job-work-rates-nagercoil-2026', '/locations', '/design-and-build', '/contact', '/estimate']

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
      const componentsBtn = page.locator('header nav[aria-label="Primary"]').getByRole('button', { name: /^Components/i })
      const bottomNav = page.locator('nav[aria-label="Mobile quick links"]')
      const belowDesktop = w < 992
      const belowPhone = w < 468

      await expect(menuBtn, `menu button visible at ${w}px`).toBeVisible()
      const box = await menuBtn.boundingBox()
      expect(box!.x + box!.width, `menu button fits at ${w}px`).toBeLessThanOrEqual(w)

      if (belowPhone) {
        await expect(bottomNav).toBeVisible()
        await expect(bottomNav.getByRole('link', { name: /rates/i })).toBeVisible()
      } else {
        await expect(bottomNav).toBeHidden()
      }

      if (belowDesktop) {
        await expect(componentsBtn).toBeHidden()
        // Mobile hamburger strip is a 60px column flush to the right edge at 469–991px
        if (w >= 469) {
          const strip = page.locator('header button[aria-controls="gw-mobile-drawer"]:visible').first()
          const stripBox = await strip.boundingBox()
          expect(Math.round(stripBox!.x + stripBox!.width), `burger strip reaches right edge at ${w}px`).toBe(w)
          expect(Math.round(stripBox!.width)).toBe(60)
        }
      } else {
        await expect(componentsBtn).toBeVisible()
        await expect(page.locator('header nav[aria-label="Primary"]').getByRole('link', { name: /^price list$/i })).toBeVisible()
        // Search lives inside the menu drawer, not in the desktop top strip
        await expect(page.locator('header a[href="/search"]:visible')).toHaveCount(0)
      }

      await menuBtn.click()
      if (belowDesktop) {
        const drawer = page.getByRole('dialog', { name: 'Menu' })
        await expect(drawer).toBeVisible()
        await expect(drawer.locator('a[href="/search"]').first()).toBeAttached()
        const closeBtn = drawer.getByRole('button', { name: 'Close menu' })
        await expect(closeBtn).toBeVisible()
        const cBox = await closeBtn.boundingBox()
        expect(cBox!.x + cBox!.width, `drawer close button fits at ${w}px`).toBeLessThanOrEqual(w)
        await closeBtn.click()
        await expect(drawer).toBeHidden()
      } else {
        // Desktop hamburger opens the white utility dropdown under the nav, like D'LIFE
        const util = page.locator('#desk-utility-panel')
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
      const estimateTab = page.locator('a[href="/estimate"][data-rail="mobile-tab"]')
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

test.describe('Responsive: laptop widths (992–1760px)', () => {
  const LAPTOP_BASE = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000'
  const LAPTOP_WIDTHS = [992, 1024, 1200, 1280, 1309, 1332, 1340, 1366, 1440, 1441, 1551, 1681, 1760]

  test('ticker stays on one line, nav fits, and header offset matches the real header height for EN / TA / HI', async ({ browser }) => {
    test.setTimeout(300000)
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await ctx.newPage()
    for (const prefix of ['', '/ta', '/hi']) {
      for (const w of LAPTOP_WIDTHS) {
        await page.setViewportSize({ width: w, height: 800 })
        await page.goto(`${LAPTOP_BASE}${prefix}/`, { waitUntil: 'load', timeout: 60000 })
        const res = await page.evaluate(() => {
          const header = document.querySelector('header')!
          const main = document.querySelector('main')!
          const ticker = document.querySelector<HTMLElement>('.gw-header-ticker')!
          const nav = document.querySelector('header nav[aria-label="Primary"]')!
          const tickerRect = ticker.getBoundingClientRect()
          const tickerStyle = getComputedStyle(ticker)
          const navRect = nav.getBoundingClientRect()
          const kids = Array.from(nav.children).map((el) => el.getBoundingClientRect())
          return {
            headerH: Math.round(header.getBoundingClientRect().height),
            mainPad: Math.round(parseFloat(getComputedStyle(main).paddingTop)),
            tickerH: Math.round(tickerRect.height),
            tickerLineH: parseFloat(tickerStyle.lineHeight),
            tickerWhiteSpace: tickerStyle.whiteSpace,
            tickerOverflowX: tickerStyle.overflowX,
            tickerClipped: ticker.scrollWidth > ticker.clientWidth + 1,
            navRight: Math.round(navRect.right),
            navLastRight: Math.round(Math.max(...kids.map((r) => r.right))),
            navFirstLeft: Math.round(Math.min(...kids.map((r) => r.left))),
            scrollW: document.documentElement.scrollWidth,
            vw: innerWidth,
          }
        })
        const label = `${prefix || '/en'} @ ${w}px`
        expect(Math.abs(res.headerH - res.mainPad), `${label}: --header-h (${res.mainPad}) should match header height (${res.headerH})`).toBeLessThanOrEqual(1)
        expect(res.tickerH, `${label}: ticker must stay one line`).toBeLessThanOrEqual(Math.round(res.tickerLineH) + 1)
        expect(res.tickerWhiteSpace, `${label}: ticker white-space`).toBe('nowrap')
        expect(res.tickerOverflowX, `${label}: ticker overflow`).toBe('hidden')
        // The full ticker copy should fit at common 1280+ laptop widths instead of clipping mid-phrase.
        if (w >= 1280) expect(res.tickerClipped, `${label}: ticker text clipped at laptop width`).toBe(false)
        expect(res.navLastRight, `${label}: nav spills past its row`).toBeLessThanOrEqual(res.navRight + 1)
        expect(res.navFirstLeft, `${label}: nav spills left`).toBeGreaterThanOrEqual(0)
        expect(res.scrollW, `${label}: horizontal scroll`).toBeLessThanOrEqual(res.vw + 1)
      }
    }
    await ctx.close()
  })

  test('product category rows keep a readable copy column and aligned image tiles at 1024–1366px', async ({ browser }) => {
    test.setTimeout(120000)
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await ctx.newPage()
    for (const w of [1024, 1200, 1280, 1366]) {
      await page.setViewportSize({ width: w, height: 800 })
      await page.goto(`${LAPTOP_BASE}/products/kitchen-components`, { waitUntil: 'load', timeout: 60000 })
      const res = await page.evaluate(() => {
        const desktopRow = Array.from(document.querySelectorAll('main div')).find(
          (el) => String(el.className).includes('grid-cols-12') && getComputedStyle(el).display === 'grid' && el.getBoundingClientRect().width > 0,
        )!
        const [copy, images] = Array.from(desktopRow.children).map((el) => el.getBoundingClientRect())
        const intro = desktopRow.querySelector('p')!
        const tile = desktopRow.querySelector<HTMLElement>('a[aria-label]')!
        return {
          copyWidth: Math.round(copy.width),
          imageColWidth: Math.round(images.width),
          textAlign: getComputedStyle(intro).textAlign,
          tileHeight: Math.round(tile.getBoundingClientRect().height),
          copyRight: Math.round(copy.right),
          imagesLeft: Math.round(images.left),
        }
      })
      expect(res.copyWidth, `copy column width at ${w}px`).toBeGreaterThanOrEqual(370)
      expect(res.copyRight, `copy clears images at ${w}px`).toBeLessThanOrEqual(res.imagesLeft + 1)
      expect(res.textAlign, `intro stays left-aligned on laptop at ${w}px`).toBe('left')
      expect(res.tileHeight, `image tile height at ${w}px`).toBeLessThanOrEqual(300)
    }
    await ctx.close()
  })
})

const A11Y_ROUTES = [
  '/',
  '/offers',
  '/offers/complete-panel-kit',
  '/products',
  '/products/kitchen-components/kitchen-shutters/pressed-kitchen-shutter',
  '/projects',
  '/projects/kitchen-batch-nagercoil',
  '/gallery',
  '/blog',
  '/blog/cnc-job-work-rates-nagercoil-2026',
  '/locations',
  '/showrooms/nagercoil',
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
  '/testimonials/arun-kitchen-studio',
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
  const routes = ['/', '/offers', '/offers/complete-panel-kit', '/products/kitchen-components/kitchen-shutters/pressed-kitchen-shutter', '/gallery', '/estimate', '/contact', '/style-quiz', '/search?q=kitchen', '/blog/cnc-job-work-rates-nagercoil-2026', '/locations', '/videos', '/testimonials']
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
