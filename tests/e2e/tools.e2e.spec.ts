import { expect, test } from '@playwright/test'
import { cleanupE2EData, fillFullLeadForm, trackErrors } from '../helpers/e2e'
import { TEST_PREFIX, testPayload, uniqueIp, uniquePhone } from '../helpers/test-payload'

test.use({ extraHTTPHeaders: { 'x-forwarded-for': uniqueIp('173') } })

test.describe('Conversion tools: estimator, style quiz, gallery, filters, search & guides', () => {
  test.afterAll(async () => {
    await cleanupE2EData()
  })

  test('estimator: deep link restores state, live customisation updates totals, share link & quote lead work', async ({ page }) => {
    test.setTimeout(90000)
    const errors = trackErrors(page)
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])

    // Deep link: Signature × 3BHK × Nagercoil → 11,40,000 × 1.35 = 15,39,000
    await page.goto('/estimate?pkg=signature&bhk=1&city=0', { waitUntil: 'networkidle' })
    const aside = page.locator('main aside')
    await expect(aside).toContainText('Signature · 3BHK')
    await expect(aside).toContainText('₹15,39,000')
    await expect(aside).toContainText(/EMI from ₹[\d,]+/)
    await expect(aside).toContainText('You save ₹')

    // Remove first removable item: Foyer shoe rack (16,000 × 1.35 = 21,600)
    await page.getByRole('button', { name: /^Remove/ }).first().click()
    await expect(aside).toContainText('₹15,17,400')

    // Add the first optional add-on: Foyer round mirror & wall ledge (9,000 × 1.35 = 12,150)
    await page.getByRole('button', { name: /^Add \+/ }).first().click()
    await expect(aside).toContainText('₹15,29,550')

    // Copy share link → encodes package, size, city, removed and added items
    await aside.getByRole('button', { name: /Copy estimate link/ }).click()
    await expect(aside.getByRole('button', { name: /Link copied!/ })).toBeVisible()
    const clip = await page.evaluate(() => navigator.clipboard.readText())
    expect(clip).toContain('/estimate?')
    expect(clip).toContain('pkg=signature')
    expect(clip).toContain('bhk=1')
    expect(clip).toContain('city=0')
    expect(decodeURIComponent(clip)).toContain('removed=0:0')
    expect(decodeURIComponent(clip)).toContain('added=0:1')

    // WhatsApp message carries the live total
    const waHref = await aside.getByRole('link', { name: /Share on WhatsApp/ }).getAttribute('href')
    expect(decodeURIComponent(waHref || '')).toContain('₹15,29,550')

    // Opening the shared link restores the exact customised state
    const path = clip.replace(/^https?:\/\/[^/]+/, '')
    await page.goto(path, { waitUntil: 'networkidle' })
    const aside2 = page.locator('main aside')
    await expect(aside2).toContainText('₹15,29,550')
    await expect(page.getByText('Add back (₹21,600)')).toBeVisible()

    // Request an exact quote → lead form → DB record with estimate snapshot
    const phone = uniquePhone()
    await aside2.getByRole('button', { name: 'Get my exact quote' }).click()
    const form = page.locator('#estimate-lead-form form')
    await expect(form).toBeVisible()
    await expect(form.locator('input[name="city"]')).toHaveValue('Nagercoil')
    await page.waitForTimeout(1300) // respect the 1.2s anti-bot timing window (form mounts on click)
    await fillFullLeadForm(form, { name: `${TEST_PREFIX} Estimate`, phone })
    await expect(page.locator('#estimate-lead-form').getByText('Thank you, TST-QA!')).toBeVisible({ timeout: 15000 })

    const payload = await testPayload()
    const leads = await payload.find({ collection: 'leads', where: { phone: { equals: `+91${phone}` } }, limit: 1, depth: 0 })
    const lead = leads.docs[0]
    expect(lead.source).toBe('estimate')
    expect(lead.priority).toBe('high')
    expect(lead.interestLabel).toContain('Estimate: Signature')
    expect(lead.interestLabel).toContain('₹15,29,550')
    expect((lead.estimateSnapshot as { total?: number })?.total).toBe(1529550)
    expect((lead.estimateSnapshot as { bhk?: string })?.bhk).toBe('3BHK')

    expect(errors).toEqual([])
  })

  test('estimator: fresh flow computes Craft × 2BHK × Tirunelveli with city factor', async ({ page }) => {
    await page.goto('/estimate', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'Which package fits your home?' })).toBeVisible()
    await page.locator('[role="radiogroup"] button[role="radio"]').first().click()
    await page.getByRole('button', { name: /^Continue/ }).click()
    await expect(page.getByRole('heading', { name: 'Tell us about your home' })).toBeVisible()
    await page.getByRole('button', { name: '2BHK', exact: true }).click()
    await page.getByRole('button', { name: 'Tirunelveli', exact: true }).click()
    await page.getByRole('button', { name: /^Continue/ }).click()
    const aside = page.locator('main aside')
    // 5,65,000 × 1.0 (2BHK) × 1.05 (Tirunelveli) = 5,93,250
    await expect(aside).toContainText('₹5,93,250')
    await expect(aside).toContainText('Craft · 2BHK')
    // Back navigation returns to step 2 with selections intact
    await page.getByRole('button', { name: /^Back/ }).click()
    await expect(page.getByRole('heading', { name: 'Tell us about your home' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Tirunelveli', exact: true })).toHaveAttribute('aria-pressed', 'true')
  })

  test('style quiz: Coastal answers produce the Coastal style, result CTA creates a quiz lead, retake resets', async ({ page }) => {
    test.setTimeout(90000)
    await page.goto('/style-quiz', { waitUntil: 'networkidle' })
    const coastal = [
      'Daylight, pale floors and easy breezy lounging',
      'Sea-glass blue, white and driftwood',
      'White cabinetry with cane details',
      'Shutter-and-cane wardrobe',
      'Cane, rattan & whitewashed wood',
      'Feet up on a relaxed sofa',
    ]
    for (const [i, label] of coastal.entries()) {
      await expect(page.getByText(`Question ${i + 1} of 6`)).toBeVisible()
      await page.getByRole('button', { name: new RegExp(label) }).click()
    }
    await expect(page.getByText('Your style match')).toBeVisible()
    await expect(page.locator('h2', { hasText: 'Coastal' })).toBeVisible()
    await expect(page.locator('main')).toContainText('Retake quiz')

    // Lookbook CTA reveals the compact lead form
    await page.getByRole('button', { name: /Get this look: free estimate/ }).click()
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
    expect(leads.docs[0]?.interestLabel).toBe('Style quiz: Coastal')
    expect((leads.docs[0]?.estimateSnapshot as { style?: string })?.style).toBe('Coastal')

    // Retake resets to question 1
    await page.getByRole('button', { name: /Retake quiz/ }).click()
    await expect(page.getByText('Question 1 of 6')).toBeVisible()
  })

  test('gallery: filters narrow results, stay URL-synced, lightbox supports keyboard navigation', async ({ page }) => {
    await page.goto('/gallery', { waitUntil: 'networkidle' })
    const count = page.locator('main p[aria-live="polite"]')
    await expect(count).toContainText('Showing 16 of 21 photos')

    // Room filter
    await page.getByRole('button', { name: 'Kitchen', exact: true }).click()
    await expect(count).toContainText('Showing 8 of 8 photos (filtered)')
    await expect(page).toHaveURL(/room=Kitchen/)

    // Combine with style filter
    await page.getByRole('button', { name: 'Contemporary', exact: true }).click()
    await expect(count).toContainText('(filtered)')

    // Lightbox
    await page.locator('main ul li button').first().click()
    const dialog = page.getByRole('dialog', { name: 'Photo viewer' })
    await expect(dialog).toBeVisible()
    // Lightbox controls must sit above the fixed desktop rail (regression: rail intercepted clicks at right edge).
    await expect(dialog).toContainText('1 / 21')
    await dialog.getByRole('button', { name: 'Next photo' }).click()
    await expect(dialog).toContainText('2 / 21')
    await dialog.getByRole('button', { name: 'Previous photo' }).click()
    await expect(dialog).toContainText('1 / 21')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()

    // Reset all filters through the "All" chips (Room row)
    await page.getByRole('button', { name: 'All', exact: true }).first().click()
    await page.getByRole('button', { name: 'Contemporary', exact: true }).click() // toggle style off
    await expect(count).toContainText('Showing 16 of 21 photos')
    await expect(page).not.toHaveURL(/room=|style=/)

    // Keyboard navigation inside the lightbox
    await page.locator('main ul li button').first().click()
    await expect(dialog).toContainText('1 / 21')
    await page.keyboard.press('ArrowRight')
    await expect(dialog).toContainText('2 / 21')
    await page.keyboard.press('ArrowLeft')
    await expect(dialog).toContainText('1 / 21')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('projects: style & city filters combine, empty state offers a reset', async ({ page }) => {
    await page.goto('/projects', { waitUntil: 'networkidle' })
    await expect(page.locator('main')).toContainText('Kanyakumari Coastal Retreat')
    await expect(page.locator('main')).toContainText('Palayamkottai Warm Minimal Flat')
    await page.locator('main').getByRole('link', { name: 'Coastal', exact: true }).click()
    await expect(page.locator('main')).toContainText('Kanyakumari Coastal Retreat')
    await expect(page.locator('main')).not.toContainText('Palayamkottai Warm Minimal Flat')
    await page.locator('main').getByRole('link', { name: 'Tirunelveli', exact: true }).click()
    await expect(page.getByText('No projects match those filters yet.')).toBeVisible()
    await page.getByRole('link', { name: 'Clear filters' }).click()
    await expect(page.locator('main')).toContainText('Palayamkottai Warm Minimal Flat')
  })

  test('search: results → destination, empty state, suggestions & browse cards', async ({ page }) => {
    await page.goto('/search', { waitUntil: 'networkidle' })
    await expect(page).toHaveURL(/\/search/)
    await expect(page.getByRole('heading', { name: 'What are you looking for?' })).toBeVisible()

    await page.locator('#site-search').fill('kitchen')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    await expect(page).toHaveURL(/\/search\?q=kitchen/)
    await expect(page.locator('main')).toContainText(/results? for “kitchen”/)
    await expect(page.getByRole('heading', { name: 'Packages' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible()
    await page.locator('main a[href="/offers/signature"]').first().click()
    await expect(page).toHaveURL(/\/offers\/signature$/)

    // No-result state with recovery suggestions
    await page.goto('/search?q=zzqqxx', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'No matches for “zzqqxx”' })).toBeVisible()
    await page.getByRole('link', { name: 'Modular kitchen' }).first().click()
    await expect(page.locator('main')).toContainText(/results? for “Modular kitchen”/)
  })

  test('blog: category filtering, quick-answer GEO blocks and FAQ accordion', async ({ page }) => {
    await page.goto('/blog', { waitUntil: 'networkidle' })
    await page.getByRole('link', { name: 'Kitchen Ideas', exact: true }).click()
    await expect(page).toHaveURL(/\/blog\/category\/kitchen-ideas$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Kitchen Ideas')
    await page.getByRole('link', { name: /Modular Kitchen Layouts Explained/ }).first().click()
    await expect(page).toHaveURL(/\/blog\/modular-kitchen-layouts-explained$/)
    await expect(page.getByText('Quick answer', { exact: true })).toBeVisible()
    await expect(page.getByText('Key takeaways', { exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Frequently asked questions' })).toBeVisible()

    // FAQ accordion expands
    const faq = page.locator('details', { hasText: 'How long does a project take?' })
    await faq.locator('summary').click()
    await expect(faq.locator('p')).toBeVisible()
    await expect(faq.locator('p')).toContainText('40–45 working days')
  })
})
