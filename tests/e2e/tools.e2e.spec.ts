import { expect, test } from '@playwright/test'
import { cleanupE2EData, fillFullLeadForm, trackErrors } from '../helpers/e2e'
import { TEST_PREFIX, testPayload, uniqueIp, uniquePhone } from '../helpers/test-payload'

test.use({ extraHTTPHeaders: { 'x-forwarded-for': uniqueIp('173') } })

test.describe('Conversion tools: estimator, finish finder, gallery, filters, search & guides', () => {
  test.afterAll(async () => {
    await cleanupE2EData()
  })

  test('estimator: deep link restores state, live customisation updates totals, share link & quote lead work', async ({ page }) => {
    test.setTimeout(90000)
    const errors = trackErrors(page)
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])

    // Deep link: Complete Panel Kit × 11–25 sheets (20×) × Tirunelveli (1.06×) → 1250 × 20 × 1.06 = ₹26,500
    await page.goto('/estimate?pkg=complete-panel-kit&bhk=2&city=2', { waitUntil: 'networkidle' })
    const aside = page.locator('main aside')
    await expect(aside).toContainText('Complete Panel Kit · 11–25 sheets')
    await expect(aside).toContainText('₹26,500')
    await expect(aside).toContainText('Tirunelveli')

    // Remove first removable stage: CNC nesting & panel cutting (450 × 20 × 1.06 = 9,540) → ₹16,960
    await page.getByRole('button', { name: /^Remove/ }).first().click()
    await expect(aside).toContainText('₹16,960')

    // Add first optional add-on: second-face balancing lamination (350 × 20 × 1.06 = 7,420) → ₹24,380
    await page.getByRole('button', { name: /^Add \+/ }).first().click()
    await expect(aside).toContainText('₹24,380')

    // Copy share link → encodes package, sheet band, city, removed and added keys
    await aside.getByRole('button', { name: /Copy estimate link/ }).click()
    await expect(aside.getByRole('button', { name: /Link copied!/ })).toBeVisible()
    const clip = await page.evaluate(() => navigator.clipboard.readText())
    const share = new URL(clip)
    expect(share.pathname).toBe('/estimate')
    expect(share.searchParams.get('pkg')).toBe('complete-panel-kit')
    expect(share.searchParams.get('bhk')).toBe('2')
    expect(share.searchParams.get('city')).toBe('2')
    expect(share.searchParams.get('removed')).toBe('0:0')
    expect(share.searchParams.get('added')).toBe('1:1')

    // WhatsApp message carries the live total
    const waHref = await aside.getByRole('link', { name: /WhatsApp this estimate/ }).getAttribute('href')
    expect(decodeURIComponent(waHref || '')).toContain('₹24,380')

    // Opening the shared link restores the exact customised state
    await page.goto(`${share.pathname}${share.search}`, { waitUntil: 'networkidle' })
    const aside2 = page.locator('main aside')
    await expect(aside2).toContainText('₹24,380')
    await expect(page.getByRole('button', { name: /Add back/ }).first()).toContainText('₹9,540')

    // Request an exact quote → lead form → DB record with estimate snapshot
    const phone = uniquePhone()
    await aside2.getByRole('button', { name: 'Get my exact quote' }).click()
    const form = page.locator('#estimate-lead-form form')
    await expect(form).toBeVisible()
    await expect(form.locator('input[name="city"]')).toHaveValue('Tirunelveli')
    await page.waitForTimeout(1300) // respect the 1.2s anti-bot timing window (form mounts on click)
    await fillFullLeadForm(form, { name: `${TEST_PREFIX} Estimate`, phone })
    await expect(page.locator('#estimate-lead-form').getByText('Thank you, TST-QA!')).toBeVisible({ timeout: 15000 })

    const payload = await testPayload()
    const leads = await payload.find({ collection: 'leads', where: { phone: { equals: `+91${phone}` } }, limit: 1, depth: 0 })
    const lead = leads.docs[0]
    expect(lead.source).toBe('estimate')
    expect(lead.priority).toBe('high')
    expect(lead.interestLabel).toContain('Estimate: Complete Panel Kit')
    expect(lead.interestLabel).toContain('₹24,380')
    expect((lead.estimateSnapshot as { total?: number })?.total).toBe(24380)
    expect((lead.estimateSnapshot as { packageSlug?: string })?.packageSlug).toBe('complete-panel-kit')
    expect((lead.estimateSnapshot as { bhk?: string })?.bhk).toBe('11–25 sheets')
    expect((lead.estimateSnapshot as { city?: string })?.city).toBe('Tirunelveli')

    expect(errors).toEqual([])
  })

  test('estimator: fresh flow computes Cut & Nest × 11–25 sheets × Tirunelveli with zone factor', async ({ page }) => {
    await page.goto('/estimate', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'Which job-work workflow fits your job?' })).toBeVisible()
    await page.getByRole('button', { name: /^Continue/ }).click()
    await expect(page.getByRole('heading', { name: 'Tell us about the job' })).toBeVisible()
    await page.getByRole('button', { name: '11–25 sheets', exact: true }).click()
    await page.getByRole('button', { name: 'Tirunelveli', exact: true }).click()
    await page.getByRole('button', { name: /^Continue/ }).click()
    await expect(page.getByRole('heading', { name: 'Fine-tune the scope' })).toBeVisible()

    const aside = page.locator('main aside')
    // 450 × 20 sheets × 1.06 (Tirunelveli zone factor) = ₹9,540
    await expect(aside).toContainText('₹9,540')
    await expect(aside).toContainText('Cut & Nest · 11–25 sheets')

    // Back navigation returns to step 2 with selections intact
    await page.getByRole('button', { name: /^Back/ }).click()
    await expect(page.getByRole('heading', { name: 'Tell us about the job' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Tirunelveli', exact: true })).toHaveAttribute('aria-pressed', 'true')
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

    await page.locator('#site-search').fill('kitchen')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    await expect(page).toHaveURL(/\/search\?q=kitchen/)
    await expect(page.locator('main')).toContainText(/results? for/i)
    await expect(page.getByRole('heading', { name: 'Job-work packages' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Components' })).toBeVisible()
    await page.locator('main a[href="/offers/complete-panel-kit"]').first().click()
    await expect(page).toHaveURL(/\/offers\/complete-panel-kit$/)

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
    await expect(faq.locator('p')).toContainText('₹450 per 8×4 sheet')
  })
})
