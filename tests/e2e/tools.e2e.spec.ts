import { expect, test } from '@playwright/test'
import { cleanupE2EData, fillFullLeadForm, trackErrors } from '../helpers/e2e'
import { TEST_PREFIX, testPayload, uniqueIp, uniquePhone } from '../helpers/test-payload'

test.use({ extraHTTPHeaders: { 'x-forwarded-for': uniqueIp('173') } })

test.describe('Conversion tools: estimator, finish finder, gallery, filters, search & guides', () => {
  test.afterAll(async () => {
    await cleanupE2EData()
  })

  test('price calculator: quantities update the indicative total, WhatsApp text and reset', async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto('/estimate', { waitUntil: 'networkidle' })
    const aside = page.locator('main aside')
    await expect(aside).toContainText('₹0')

    await page.getByLabel('Double Side Laminate', { exact: true }).fill('2') // 2 × 340 = 680
    await page.getByLabel('Cutting Charge', { exact: true }).fill('1') // + 350 = 1030
    await page.getByLabel('2MM Edgeband Lipping', { exact: true }).fill('10') // + 90 = 1120
    await expect(aside).toContainText('₹1,120')
    await expect(aside).toContainText('Double Side Laminate × 2')

    const waHref = await aside.getByRole('link', { name: /Send estimate on WhatsApp/ }).getAttribute('href')
    expect(decodeURIComponent(waHref || '')).toContain('₹1,120')

    await aside.getByRole('button', { name: /Reset quantities/ }).click()
    await expect(aside).toContainText('₹0')
    expect(errors).toEqual([])
  })

  test('price calculator: per-Sq.ft assembly and laminate rates compute correctly', async ({ page }) => {
    await page.goto('/estimate', { waitUntil: 'networkidle' })
    const aside = page.locator('main aside')
    await page.getByLabel('Single Side Laminate', { exact: true }).fill('3') // 510
    await page.getByLabel('Factory Assembling', { exact: true }).fill('100') // 15,000
    await expect(aside).toContainText('₹15,510')
    await expect(aside).toContainText('Single Side Laminate × 3')
    await expect(aside).toContainText('Factory Assembling × 100')
  })

  test('finish finder: moisture-safe answers produce Coastal, result CTA creates a quiz lead, retake resets', async ({ page }) => {
    test.setTimeout(90000)
    await page.goto('/style-quiz', { waitUntil: 'networkidle' })
    const coastal = [
      'Wash-area, utility and humid rooms',
      'BWP marine ply, WPC or PVC foam board',
      'Moisture-resistant PVC or ABS on all sealed edges',
      'Sealed edges that hold up to humidity',
      'Sealed, moisture-safe boring for humid rooms',
      'Medium batches of moisture-resistant shutters and backs',
    ]
    for (const [i, label] of coastal.entries()) {
      await expect(page.getByText(`Question ${i + 1} of 6`)).toBeVisible()
      await page.getByRole('button', { name: new RegExp(label) }).click()
    }
    await expect(page.getByText('Your material profile')).toBeVisible()
    await expect(page.locator('h2', { hasText: 'Coastal' }).first()).toBeVisible()
    await expect(page.locator('main')).toContainText('Retake finish finder')

    // Result CTA reveals the compact quote form
    await page.getByRole('button', { name: /Send my cut list for a quote/ }).first().click()
    const form = page.locator('#quiz-lead-form form')
    await expect(form).toBeVisible()
    await page.waitForTimeout(1300) // respect the 1.2s anti-bot timing window
    const phone = uniquePhone()
    await form.locator('input[name="name"]').fill(`${TEST_PREFIX} Quiz`)
    await form.locator('input[name="phone"]').fill(phone)
    await form.locator('input[name="consent"]').check()
    await form.locator('button[type="submit"]').click()
    await expect(page.locator('#quiz-lead-form').getByText('Thank you, TST-QA!')).toBeVisible({ timeout: 15000 })

    const payload = await testPayload()
    const leads = await payload.find({ collection: 'leads', where: { phone: { equals: `+91${phone}` } }, limit: 1, depth: 0 })
    expect(leads.docs[0]?.source).toBe('style_quiz')
    expect(leads.docs[0]?.interestLabel).toBe('Finish finder: Coastal')
    expect((leads.docs[0]?.estimateSnapshot as { style?: string })?.style).toBe('Coastal')

    // Retake resets to question 1
    await page.getByRole('button', { name: /Retake finish finder/ }).click()
    await expect(page.getByText('Question 1 of 6')).toBeVisible()
  })

  test('gallery: filters narrow results, stay URL-synced, lightbox supports keyboard navigation', async ({ page }) => {
    await page.goto('/gallery', { waitUntil: 'networkidle' })
    const count = page.locator('main p[aria-live="polite"]')
    await expect(count).toContainText('Showing 16 of 27 photos')

    // Process filter: Edge Banding
    await page.getByRole('button', { name: 'Edge Banding', exact: true }).click()
    await expect(count).toContainText('Showing 4 of 4 photos (filtered)')
    await expect(page).toHaveURL(/room=Edge\+Banding/)

    // Lightbox arrows
    await page.locator('main ul li button').first().click()
    const dialog = page.getByRole('dialog', { name: 'Photo viewer' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('1 / 4')
    await dialog.getByRole('button', { name: 'Next photo' }).click()
    await expect(dialog).toContainText('2 / 4')
    await dialog.getByRole('button', { name: 'Previous photo' }).click()
    await expect(dialog).toContainText('1 / 4')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()

    // Combine with finish filter
    await page.getByRole('button', { name: 'Production', exact: true }).click()
    await expect(count).toContainText('Showing 1 of 1 photos (filtered)')
    await expect(page).toHaveURL(/style=Production/)

    // Reset all filters through the "All" chips (Process row first, then toggle Finish off)
    await page.getByRole('button', { name: 'All', exact: true }).first().click()
    await page.getByRole('button', { name: 'Production', exact: true }).click()
    await expect(count).toContainText('Showing 16 of 27 photos')
    await expect(page).not.toHaveURL(/room=|style=/)

    // Keyboard navigation inside the lightbox
    await page.locator('main ul li button').first().click()
    await expect(dialog).toContainText('1 / 27')
    await page.keyboard.press('ArrowRight')
    await expect(dialog).toContainText('2 / 27')
    await page.keyboard.press('ArrowLeft')
    await expect(dialog).toContainText('1 / 27')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('projects: finish & city filters combine, empty state offers a reset', async ({ page }) => {
    await page.goto('/projects', { waitUntil: 'networkidle' })
    await expect(page.locator('main')).toContainText('Kitchen Panel Batch for a Nagercoil Studio')
    await expect(page.locator('main')).toContainText('Wardrobe Carcass Batch for a Kanyakumari Builder')
    await page.locator('main').getByRole('link', { name: 'Warm Minimal', exact: true }).click()
    await expect(page).toHaveURL(/style=Warm\+Minimal/)
    await expect(page.locator('main')).toContainText('Wardrobe Carcass Batch for a Kanyakumari Builder')
    await expect(page.locator('main')).not.toContainText('Kitchen Panel Batch for a Nagercoil Studio')
    await page.locator('main').getByRole('link', { name: 'Tirunelveli', exact: true }).click()
    await expect(page).toHaveURL(/city=Tirunelveli/)
    await expect(page.getByText('No case studies match those filters yet.')).toBeVisible()
    await page.getByRole('link', { name: 'Clear filters' }).click()
    await expect(page).toHaveURL(/\/projects$/)
    await expect(page.locator('main')).toContainText('Kitchen Panel Batch for a Nagercoil Studio')
  })

  test('search: results → destination, empty state, suggestions & browse cards', async ({ page }) => {
    await page.goto('/search', { waitUntil: 'networkidle' })
    await expect(page).toHaveURL(/\/search/)
    await expect(page.getByRole('heading', { name: 'What do you need machined?' })).toBeVisible()

    await page.locator('#site-search').fill('laminate')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    await expect(page).toHaveURL(/\/search\?q=laminate/)
    await expect(page.locator('main')).toContainText(/results? for/i)
    await expect(page.getByRole('heading', { name: 'Price list' })).toBeVisible()
    await expect(page.getByText('Double Side Laminate', { exact: true }).first()).toBeVisible()
    await page.locator('main a[href="/offers#double-side-laminate"]').first().click()
    await expect(page).toHaveURL(/\/offers#double-side-laminate$/)

    // No-result state with recovery suggestions
    await page.goto('/search?q=zzqqxx', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'No matches for “zzqqxx”' })).toBeVisible()
    await page.getByRole('link', { name: 'Cut list', exact: true }).first().click()
    await expect(page.locator('main')).toContainText(/results? for “Cut list”/i)
  })

  test('blog: category filtering, quick-answer GEO blocks and FAQ accordion', async ({ page }) => {
    await page.goto('/blog', { waitUntil: 'networkidle' })
    await page.getByRole('link', { name: 'Rates & Quotes', exact: true }).first().click()
    await expect(page).toHaveURL(/\/blog\/category\/rates-quotes$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Rates & Quotes')
    await page.getByRole('link', { name: /CNC Job Work Rates in Nagercoil/ }).first().click()
    await expect(page).toHaveURL(/\/blog\/cnc-job-work-rates-nagercoil-2026$/)
    await expect(page.getByText('Quick answer', { exact: true })).toBeVisible()
    await expect(page.getByText('Key takeaways', { exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Frequently asked questions' })).toBeVisible()

    // FAQ accordion expands
    const faq = page.locator('details', { hasText: 'How do your CNC job-work rates work?' }).first()
    await faq.locator('summary').click()
    await expect(faq.locator('p')).toBeVisible()
    await expect(faq.locator('p')).toContainText('Double Side Laminate ₹340')
  })
})
