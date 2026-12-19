import { expect, test } from '@playwright/test'
import { trackErrors } from '../helpers/e2e'

test.describe('Desktop navigation & footer', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('mega menu dropdowns (Products / Locations / What We Do) and Company link navigate correctly, then dismiss', async ({ page }) => {
    test.setTimeout(60_000)
    const errors = trackErrors(page)
    const nav = page.locator('header nav[aria-label="Primary"]')
    await page.goto('/', { waitUntil: 'networkidle' })

    const productsBtn = nav.getByRole('button', { name: /^Products/ })
    await productsBtn.hover()
    await expect(productsBtn).toHaveAttribute('aria-expanded', 'true')
    const productLabels = await page.locator('#desk-menu-products a').allTextContents()
    expect(productLabels.map((t) => t.trim())).toEqual([
      'Kitchen',
      'Bedroom',
      'Dining Room',
      'Living Room',
      'Decorative Units',
      'Kids Room',
    ])
    await page.locator('header a[href="/products/kitchen"]').click()
    await expect(page).toHaveURL(/\/products\/kitchen$/, { timeout: 15000 })
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Kitchen')
    await expect(page.locator('#desk-menu-products')).toBeHidden()

    await page.goto('/', { waitUntil: 'networkidle' })
    const locationsBtn = nav.getByRole('button', { name: /^Locations/ })
    await locationsBtn.hover()
    await expect(locationsBtn).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('#desk-menu-locations a')).toHaveCount(4)
    await page.locator('header a[href="/locations/nagercoil"]').click()
    await expect(page).toHaveURL(/\/locations\/nagercoil$/, { timeout: 15000 })

    await page.goto('/', { waitUntil: 'networkidle' })
    await nav.getByRole('link', { name: 'Company', exact: true }).click()
    await expect(page).toHaveURL(/\/about$/, { timeout: 15000 })

    await page.goto('/', { waitUntil: 'networkidle' })
    const wwdBtn = nav.getByRole('button', { name: /^What We Do/ })
    await wwdBtn.hover()
    await expect(page.locator('#desk-menu-wwd a')).toHaveCount(2)
    await page.locator('#desk-menu-wwd a[href="/design-and-build"]').click()
    await expect(page).toHaveURL(/\/design-and-build$/, { timeout: 15000 })
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Design ’N’ Build')
    await expect(page.locator('#desk-menu-wwd')).toBeHidden()
    expect(errors).toEqual([])
  })

  test('primary nav links work and mark the active page', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const nav = page.locator('header nav[aria-label="Primary"]')
    await nav.getByRole('link', { name: 'Offers', exact: true }).click()
    await expect(page).toHaveURL(/\/offers$/)
    await expect(nav.getByRole('link', { name: 'Offers', exact: true })).toHaveAttribute('aria-current', 'page')

    await nav.getByRole('link', { name: 'Gallery', exact: true }).click()
    await expect(page).toHaveURL(/\/gallery$/)
    await expect(nav.getByRole('link', { name: 'Gallery', exact: true })).toHaveAttribute('aria-current', 'page')

    await nav.getByRole('link', { name: 'Blogs', exact: true }).click()
    await expect(page).toHaveURL(/\/blog$/)

    // Products trigger exposes the current section state on inner product pages (no persistent underline)
    await page.goto('/products/bedroom', { waitUntil: 'networkidle' })
    const productsBtn = nav.getByRole('button', { name: /^Products/ })
    await expect(productsBtn).toHaveAttribute('aria-current', 'true')
    await expect(productsBtn.locator('span.dl-nav-underline')).toHaveCSS('opacity', '0')
  })

  test('footer links, contact details and legal pages resolve', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const footer = page.locator('footer')
    await expect(footer).toContainText('+91 63740 43346')
    await expect(footer).toContainText('Rajjakamangalam Road, Chettikulam')
    await expect(footer).toContainText('Company Direct Showrooms')
    await expect(footer.locator('a[href^="tel:"]').first()).toHaveAttribute('href', 'tel:+916374043346')

    await footer.getByRole('link', { name: 'Privacy Policy' }).click()
    await expect(page).toHaveURL(/\/privacy-policy$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Privacy Policy')

    await page.goto('/', { waitUntil: 'networkidle' })
    await footer.locator('a[href="/videos"]').click()
    await expect(page).toHaveURL(/\/videos$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('VIDEO GALLERY')

    await page.goto('/', { waitUntil: 'networkidle' })
    await footer.getByRole('link', { name: 'Interior Designers in Tirunelveli' }).click()
    await expect(page).toHaveURL(/\/locations\/tirunelveli$/)
  })

  test('desktop hamburger opens the D’LIFE-style 225px utility dropdown with real Gracewood links (not the mobile drawer)', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const nav = page.locator('header nav[aria-label="Primary"]')
    const burger = nav.locator('button[aria-controls="desk-utility-panel"]')
    await burger.click()
    const panel = page.locator('#desk-utility-panel')
    await expect(panel).toBeVisible()
    await expect(burger).toHaveAttribute('aria-expanded', 'true')

    const expected = [
      ['Instant Estimate', '/estimate'],
      ['Style Quiz', '/style-quiz'],
      ['Referral Programme', '/referrals'],
      ['Testimonials', '/testimonials'],
      ["FAQ's", '/faq'],
      ['Careers', '/careers'],
    ] as const
    await expect(panel.locator('a')).toHaveCount(expected.length)
    for (const [label, href] of expected) {
      await expect(panel.locator(`a[href="${href}"]`)).toContainText(label)
    }
    await expect(panel).not.toContainText(/Platinum Membership|Silver Envoy|CSR|Annual Returns/i)
    const box = await panel.boundingBox()
    expect(Math.round(box!.width)).toBe(225)
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden()

    // Second click closes the pinned panel (no stale focus-within state)
    await burger.click()
    await expect(panel).toBeHidden()
    await expect(burger).toHaveAttribute('aria-expanded', 'false')

    // Escape closes it and clears the expanded state
    await burger.click()
    await expect(panel).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
  })

  test('keyboard users can reach the skip link first', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.keyboard.press('Tab')
    const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim())
    expect(focusedText).toBe('Skip to content')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
  })
})

test.describe('Mobile navigation drawer', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } as never)

  test('drawer opens, locks scroll, exposes pinned contact links and closes cleanly', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const menuBtn = page.getByRole('button', { name: 'Open menu' })
    await menuBtn.click()
    const drawer = page.getByRole('dialog', { name: 'Menu' })
    await expect(drawer).toBeVisible()
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden')
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden')
    // Initial focus lands inside the dialog, not on the background
    await expect(drawer.getByRole('button', { name: 'Close menu' })).toBeFocused()
    // Panel width is calc(100vw - 60px): 330px at 390px
    const drawerBox = await drawer.boundingBox()
    expect(Math.round(drawerBox!.width)).toBe(330)

    await expect(drawer).toContainText('Offers')
    await expect(drawer).toContainText('Products')
    await expect(drawer).toContainText('Gallery')
    await expect(drawer).toContainText('Testimonials')
    await expect(drawer).toContainText('Locations')
    await expect(drawer).toContainText('More')
    await expect(drawer).toContainText('Contact')
    await expect(drawer.locator('a[href="/search"]')).toBeVisible()

    // Wheel while open must not scroll the page behind the drawer
    await page.mouse.wheel(0, 500)
    await page.waitForTimeout(150)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)

    await drawer.getByRole('button', { name: 'Close menu' }).click()
    await expect(drawer).toBeHidden()
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden')
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
  })

  test('drawer offers plain Offers link, More group and accordion links navigate and auto-close', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Open menu' }).click()
    let drawer = page.getByRole('dialog', { name: 'Menu' })
    await drawer.getByRole('link', { name: 'Offers', exact: true }).click()
    await expect(page).toHaveURL(/\/offers$/)
    await expect(drawer).toBeHidden()

    await page.goto('/', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Open menu' }).click()
    drawer = page.getByRole('dialog', { name: 'Menu' })
    await drawer.locator('summary', { hasText: 'What We Do' }).click()
    await drawer.getByRole('link', { name: 'Design and Build', exact: true }).click()
    await expect(page).toHaveURL(/\/design-and-build$/, { timeout: 15000 })
    await expect(drawer).toBeHidden()

    await page.goto('/', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Open menu' }).click()
    drawer = page.getByRole('dialog', { name: 'Menu' })
    await drawer.locator('summary', { hasText: 'More' }).click()
    await drawer.getByRole('link', { name: 'Style Quiz', exact: true }).click()
    await expect(page).toHaveURL(/\/style-quiz$/, { timeout: 15000 })
    await expect(drawer).toBeHidden()
  })
})
