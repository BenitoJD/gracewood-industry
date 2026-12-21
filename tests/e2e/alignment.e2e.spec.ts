import { test, expect } from '@playwright/test'
import { expectNoOverflow } from '../helpers/e2e'

const BASE = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000'

test.describe('Visual alignment contract', () => {
  test('page content always clears the fixed rail across breakpoints', async ({ browser }) => {
    test.setTimeout(180000)
    const routes = ['/', '/offers', '/contact', '/blog', '/blog/cnc-job-work-rates-nagercoil-2026', '/factory', '/about', '/locations', '/showrooms/nagercoil']
    for (const width of [390, 576, 768, 1024, 1440]) {
      const ctx = await browser.newContext({ viewport: { width, height: width > 1000 ? 900 : 844 } })
      const page = await ctx.newPage()
      for (const route of routes) {
        await page.goto(BASE + route, { waitUntil: 'load', timeout: 60000 })
        const res = await page.evaluate(() => {
          const cp = document.querySelector('main .container-page')
          if (!cp) return { ok: true, reason: 'no container' }
          const cs = getComputedStyle(cp)
          const cr = cp.getBoundingClientRect()
          const contentRight = cr.right - parseFloat(cs.paddingRight)
          const rails = [...document.querySelectorAll('.dl-rail-glass, a[href="/estimate"]')]
            .filter((el) => {
              const r = el.getBoundingClientRect()
              const s = getComputedStyle(el)
              return Boolean(el.closest('.fixed')) && r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && s.visibility !== 'hidden' && s.display !== 'none'
            })
            .map((el) => {
              const r = el.getBoundingClientRect()
              return { left: r.left, right: r.right, width: r.width }
            })
          const violations = rails.filter((r) => r.left < contentRight - 0.5 || r.right > innerWidth + 1)
          return { ok: violations.length === 0, contentRight, width: innerWidth, rails, violations }
        })
        expect(res.ok, `${route} @ ${width}: ${JSON.stringify(res)}`).toBe(true)
        // Center-head headings outside the container must also stay clear of the rail (homepage).
        if (route === '/') {
          const headingClear = await page.evaluate(() => {
            const rail = [...document.querySelectorAll('.dl-rail-glass')].find((el) => {
              const r = el.getBoundingClientRect()
              return r.width > 0 && r.height > 0 && r.left >= 0
            })
            if (!rail) return true
            const railLeft = rail.getBoundingClientRect().left
            const hs = [...document.querySelectorAll('main h2')].filter((h) => /Project Completion|Professional Home Interior/i.test(h.textContent || ''))
            return hs.every((h) => {
              const cs = getComputedStyle(h)
              return h.getBoundingClientRect().right - parseFloat(cs.paddingRight) <= railLeft + 0.5
            })
          })
          expect(headingClear, `home headings clear of rail @ ${width}`).toBe(true)
        }
      }
      await ctx.close()
    }
  })

  test('intermediate breakpoints have no horizontal overflow', async ({ browser }) => {
    test.setTimeout(150000)
    const routes = ['/', '/contact', '/offers', '/gallery', '/blog', '/locations', '/showrooms/nagercoil', '/services', '/factory']
    for (const width of [576, 992, 1200, 1920]) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 } })
      const page = await ctx.newPage()
      for (const route of routes) {
        await page.goto(BASE + route, { waitUntil: 'load', timeout: 60000 })
        await page.waitForTimeout(60)
        await expectNoOverflow(page, `${route} @ ${width}`)
      }
      await ctx.close()
    }
  })

  test('about comparison poster text fits its card and stacks above the chart below 992px', async ({ browser }) => {
    for (const width of [390, 576, 768, 1440]) {
      const ctx = await browser.newContext({ viewport: { width, height: width > 1000 ? 900 : 844 }, reducedMotion: 'reduce' })
      const page = await ctx.newPage()
      await page.goto(`${BASE}/about`, { waitUntil: 'load' })
      await page.waitForTimeout(120)
      const res = await page.evaluate(() => {
        const card = document.querySelector('#FactoryDiscount .overflow-hidden.bg-white') as HTMLElement | null
        if (!card) return null
        const cr = card.getBoundingClientRect()
        const lines = [...card.querySelectorAll('p, span')].filter((el) => el.children.length === 0 && (el.textContent || '').trim().length > 1)
        const overflow = lines
          .map((el) => {
            const range = document.createRange()
            range.selectNodeContents(el)
            return Math.round(Math.max(...[...range.getClientRects()].map((r) => r.right)) - (cr.right - parseFloat(getComputedStyle(card).paddingRight)) + 1)
          })
          .filter((n) => n > 0)
        const chart = document.querySelector('#FactoryDiscount [role="img"]') as HTMLElement | null
        const chartBox = chart?.getBoundingClientRect()
        return {
          overflow,
          stackedOrSideBySide:
            !chartBox || innerWidth < 992 ? (!chartBox || chartBox.top >= cr.bottom - 2) : chartBox.left >= cr.right - 2,
        }
      })
      expect(res, `about @ ${width}`).not.toBeNull()
      expect(res!.overflow, `poster text overflow @ ${width}`).toEqual([])
      expect(res!.stackedOrSideBySide, `about poster/chart layout @ ${width}`).toBe(true)
      await ctx.close()
    }
  })

  test('FAQ heading aligns with the accordion column at 1440px', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto(`${BASE}/faq`, { waitUntil: 'load' })
    const res = await page.evaluate(() => {
      const main = document.querySelector('main')!
      const heading = [...main.querySelectorAll('h2')].find((h) => (h.textContent || '').includes('FAQ'))!
      const first = main.querySelector('details')!
      const hr = heading.getBoundingClientRect()
      const fr = first.getBoundingClientRect()
      return { hx: hr.x, fx: fr.x, hright: hr.right, fright: fr.right }
    })
    expect(Math.abs(res.hx - res.fx)).toBeLessThanOrEqual(2)
    expect(Math.abs(res.hright - res.fright)).toBeLessThanOrEqual(2)
    await ctx.close()
  })

  test('blog index columns align at the top and the offer card hugs the guides list', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto(`${BASE}/blog`, { waitUntil: 'load' })
    const cols = await page.evaluate(() => {
      const grid = document.querySelector('main .grid')!
      const children = [...grid.children] as HTMLElement[]
      const leftKids = [...(children[0]?.children || [])] as HTMLElement[]
      const offer = leftKids[leftKids.length - 1]
      const guides = leftKids[leftKids.length - 2]
      const offerTop = offer ? offer.getBoundingClientRect().top + scrollY : 0
      const guidesBottom = guides ? guides.getBoundingClientRect().bottom + scrollY : 0
      return {
        columns: children.map((c) => {
          const r = c.getBoundingClientRect()
          return { x: Math.round(r.x), w: Math.round(r.width), top: Math.round(r.top + scrollY) }
        }),
        gap: Math.round(offerTop - guidesBottom),
      }
    })
    expect(cols.columns).toHaveLength(2)
    expect(Math.abs(cols.columns[0].top - cols.columns[1].top)).toBeLessThanOrEqual(4)
    expect(cols.gap).toBeGreaterThanOrEqual(0)
    expect(cols.gap).toBeLessThanOrEqual(60)
    await ctx.close()

    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
    const mpage = await mobile.newPage()
    await mpage.goto(`${BASE}/blog`, { waitUntil: 'load' })
    await expect(mpage.locator('#journal-offer')).toBeVisible()
    await mobile.close()
  })

  test('product model CTAs share canonical height and mobile job CTAs are centered in their cards', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto(`${BASE}/products/kitchen-components/kitchen-shutters/pressed-kitchen-shutter`, { waitUntil: 'load' })
    const buttons = await page.locator('.border-t button, .border-t a').filter({ hasText: /Get a Quote|WhatsApp/ }).evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect()
        return { h: Math.round(r.height), y: Math.round(r.y) }
      }),
    )
    expect(buttons).toHaveLength(2)
    const heights = buttons.map((b) => b.h)
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1)
    expect(heights.every((h) => h >= 44 && h <= 46)).toBe(true)
    expect(Math.abs(buttons[0].y - buttons[1].y)).toBeLessThanOrEqual(1)
    await ctx.close()

    const mctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const mpage = await mctx.newPage()
    await mpage.goto(`${BASE}/careers`, { waitUntil: 'load' })
    const cards = await mpage.locator('main article').evaluateAll((els) =>
      els.map((el) => {
        const card = el.getBoundingClientRect()
        const btn = el.querySelector('button')?.getBoundingClientRect()
        return { cardCenter: (card.x + card.right) / 2, btnCenter: btn ? (btn.x + btn.right) / 2 : null }
      }),
    )
    expect(cards.length).toBeGreaterThan(0)
    for (const c of cards) expect(Math.abs(c.cardCenter - (c.btnCenter ?? 0))).toBeLessThanOrEqual(2)
    await mctx.close()
  })
})
