import { expect, test } from '@playwright/test'
import { trackErrors } from '../helpers/e2e'

test.describe('Desktop navigation & footer', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('mega menu dropdowns (Products / Locations / Company) navigate correctly', async ({ page }) => {
    test.setTimeout(60_000)
    const errors = trackErrors(page)
    await page.goto('/', { waitUntil: 'networkidle' })

    await page.getByRole('button', { name: /^Products/ }).hover()
    await page.locator('header a[href="/products/kitchen"]').click()
    await expect(page).toHaveURL(/\/products\/kitchen$/, { timeout: 15000 })
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Kitchen')

    await page.goto('/', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: /^Locations/ }).hover()
    await page.locator('header a[href="/locations/nagercoil"]').click()
    await expect(page).toHaveURL(/\/locations\/nagercoil$/, { timeout: 15000 })

    await page.goto('/', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: /^Company/ }).hover()
    await page.locator('header nav[aria-label="Primary"] a[href="/design-and-build"]:visible').first().click()
    await expect(page).toHaveURL(/\/design-and-build$/, { timeout: 15000 })
    await expect(page.getByRole('heading', { level: 1 })).toContainText('One team from first sketch')

    await page.goto('/', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: /^What We Do/ }).hover()
    await page.locator('header nav[aria-label="Primary"] a[href="/factory"]:visible').first().click()
    await expect(page).toHaveURL(/\/factory$/, { timeout: 15000 })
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

    // Products trigger shows active state on inner product pages
    await page.goto('/products/bedroom', { waitUntil: 'networkidle' })
    await expect(nav.getByRole('button', { name: /^Products/ }).locator('span.dl-nav-underline[data-active="true"]')).toHaveCount(1)
  })

  test('footer links, contact details and legal pages resolve', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const footer = page.locator('footer')
    await expect(footer).toContainText('+91 63740 43346')
    await expect(footer).toContainText('Rajjakamangalam Road')
    await expect(footer).toContainText('Company Direct Showrooms')
    await expect(footer.locator('a[href^="tel:"]').first()).toHaveAttribute('href', 'tel:+916374043346')

    await footer.getByRole('link', { name: 'Privacy Policy' }).click()
    await expect(page).toHaveURL(/\/privacy-policy$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Privacy Policy')

    await page.goto('/', { waitUntil: 'networkidle' })
    await footer.locator('a[href="/videos"]').click()
    await expect(page).toHaveURL(/\/videos$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('in motion')

    await page.goto('/', { waitUntil: 'networkidle' })
    await footer.getByRole('link', { name: 'Interior Designers in Tirunelveli' }).click()
    await expect(page).toHaveURL(/\/locations\/tirunelveli$/)
  })

  test('desktop hamburger opens the side menu drawer', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.locator('header nav[aria-label="Primary"]').getByRole('button', { name: 'Open menu' }).click()
    const drawer = page.getByRole('dialog', { name: 'Menu' })
    await expect(drawer).toBeVisible()
    await expect(drawer.getByRole('link', { name: /Search packages, products, guides/ })).toBeVisible()
    await drawer.getByRole('button', { name: 'Close menu' }).click()
    await expect(drawer).toBeHidden()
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
    await page.getByRole('button', { name: 'Open menu' }).click()
    const drawer = page.getByRole('dialog', { name: 'Menu' })
    await expect(drawer).toBeVisible()
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden')

    await expect(drawer.locator('a[href^="tel:"]').last()).toHaveAttribute('href', 'tel:+916374043346')
    await expect(drawer.locator('a[href^="https://wa.me/916374043346"]').last()).toBeVisible()
    await expect(drawer).toContainText('Search packages, products, guides')

    await drawer.getByRole('button', { name: 'Close menu' }).click()
    await expect(drawer).toBeHidden()
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')
  })

  test('drawer search, Offers accordion and Company links navigate and auto-close', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Open menu' }).click()
    let drawer = page.getByRole('dialog', { name: 'Menu' })
    await drawer.getByRole('link', { name: /Search packages, products, guides/ }).click()
    await expect(page).toHaveURL(/\/search$/)
    await expect(drawer).toBeHidden()

    await page.getByRole('button', { name: 'Open menu' }).click()
    drawer = page.getByRole('dialog', { name: 'Menu' })
    await drawer.locator('summary', { hasText: 'Offers' }).click()
    await drawer.locator('a[href="/offers/signature"]').click()
    await expect(page).toHaveURL(/\/offers\/signature$/)
    await expect(drawer).toBeHidden()

    await page.getByRole('button', { name: 'Open menu' }).click()
    drawer = page.getByRole('dialog', { name: 'Menu' })
    await drawer.locator('summary', { hasText: 'Company' }).click()
    await drawer.getByRole('link', { name: 'Design ’N’ Build', exact: true }).click()
    await expect(page).toHaveURL(/\/design-and-build$/, { timeout: 15000 })
    await expect(drawer).toBeHidden()
  })
})
