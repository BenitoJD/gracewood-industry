import { expect, test } from '@playwright/test'
import { cleanupE2EData, fillFullLeadForm, trackErrors } from '../helpers/e2e'
import { MINIMAL_PDF, TEST_PREFIX, testPayload, uniqueIp, uniquePhone } from '../helpers/test-payload'

// Give each spec its own rate-limit bucket so parallel tests don't throttle each other.
test.use({ extraHTTPHeaders: { 'x-forwarded-for': uniqueIp('172') } })

test.describe('Lead forms & job applications', () => {
  test.afterAll(async () => {
    await cleanupE2EData()
  })

  test('contact form: validates every step, stores attribution & consent, shows a reference', async ({ page }) => {
    const errors = trackErrors(page)
    const phone = uniquePhone()
    const name = `${TEST_PREFIX} Contact`
    await page.goto('/contact?utm_source=e2e&utm_medium=playwright&utm_campaign=qa-suite', { waitUntil: 'networkidle' })
    const form = page.locator('#contact-form')
    await expect(form).toContainText('Send your cut list for a quote')
    await expect(form).toContainText('Step 1 of 3')

    // Step 1: city is required, then pick the job type and batch size chips
    await form.locator('input[name="city"]').fill('')
    await form.getByRole('button', { name: /^Continue/ }).click()
    await expect(form.getByRole('alert')).toContainText('Please enter your city or town')

    await form.locator('input[name="city"]').fill('Nagercoil')
    await form.getByRole('button', { name: 'Complete panel kit', exact: true }).click()
    await form.getByRole('button', { name: '11–25 sheets', exact: true }).click()
    await form.getByRole('button', { name: /^Continue/ }).click()

    // Step 2: order value band, timeline and cut-list notes
    await expect(form).toContainText('Step 2 of 3')
    await form.getByRole('button', { name: '₹50,000–₹1 Lakh', exact: true }).click()
    await form.getByRole('button', { name: '1–3 weeks', exact: true }).click()
    await form.locator('textarea[name="message"]').fill('E2E automated enquiry: please ignore.')
    await form.getByRole('button', { name: /^Continue/ }).click()

    // Step 3: contact validation
    await expect(form).toContainText('Step 3 of 3')
    await form.locator('button[type="submit"]').click()
    await expect(form.getByRole('alert')).toContainText('Please enter your name')

    await form.locator('input[name="name"]').fill(name)
    await form.locator('input[name="phone"]').fill('12345')
    await form.locator('button[type="submit"]').click()
    await expect(form.getByRole('alert')).toContainText('valid 10-digit mobile number')

    await form.locator('input[name="phone"]').fill(phone)
    await form.locator('input[name="email"]').fill('not-an-email')
    await form.locator('button[type="submit"]').click()
    await expect(form.getByRole('alert')).toContainText('valid email address')

    await form.locator('input[name="email"]').fill('qa-contact@example.com')
    await form.locator('button[type="submit"]').click()
    await expect(form.getByRole('alert')).toContainText('privacy consent')

    await form.locator('input[name="consent"]').check()
    await form.locator('button[type="submit"]').click()

    // Success state
    await expect(form.getByText('Thank you, TST-QA!')).toBeVisible({ timeout: 15000 })
    await expect(form).toContainText(/GW-\d{5}/)
    await expect(form.getByRole('link', { name: /Continue on WhatsApp/ })).toHaveAttribute('href', /wa\.me\/916374043346/)

    // Persisted lead + attribution + consent
    const payload = await testPayload()
    const found = await payload.find({ collection: 'leads', where: { phone: { equals: `+91${phone}` } }, limit: 1, depth: 0 })
    expect(found.totalDocs).toBe(1)
    const lead = found.docs[0]
    expect(lead.name).toBe(name)
    expect(lead.email).toBe('qa-contact@example.com')
    expect(lead.city).toBe('Nagercoil')
    expect(lead.projectType).toBe('villa')
    expect(lead.bhk).toBe('3BHK')
    expect(lead.budget).toBe('10-15l')
    expect(lead.timeline).toBe('1-3-months')
    expect(lead.message).toContain('E2E automated enquiry')
    expect(lead.source).toBe('free_estimate')
    expect(lead.stage).toBe('new')
    expect(lead.attribution?.utmSource).toBe('e2e')
    expect(lead.attribution?.utmMedium).toBe('playwright')
    expect(lead.attribution?.utmCampaign).toBe('qa-suite')
    expect(lead.attribution?.pageUrl).toContain('/contact')
    expect(lead.attribution?.consentVersion).toBe('v1')
    expect(lead.attribution?.consentAt).toBeTruthy()

    expect(errors).toEqual([])
  })

  test('callback form on the offers page creates a callback lead', async ({ page }) => {
    const phone = uniquePhone()
    await page.goto('/offers#callback', { waitUntil: 'networkidle' })
    await page.waitForTimeout(1300) // respect the 1.2s anti-bot timing window
    const form = page.locator('#callback form')
    await form.locator('button[type="submit"]').click()
    await expect(form.getByRole('alert')).toContainText('Please enter your name')

    await form.locator('input[name="name"]').fill(`${TEST_PREFIX} Callback`)
    await form.locator('input[name="phone"]').fill(phone)
    await form.locator('input[name="consent"]').check()
    await form.locator('button[type="submit"]').click()
    await expect(page.locator('#callback').getByText('Thank you, TST-QA!')).toBeVisible({ timeout: 15000 })

    const payload = await testPayload()
    const found = await payload.find({ collection: 'leads', where: { phone: { equals: `+91${phone}` } }, limit: 1, depth: 0 })
    expect(found.docs[0]?.source).toBe('callback')
    expect(found.docs[0]?.priority).toBe('normal')
  })

  test('product enquiry modal carries the product name into the lead', async ({ page }) => {
    const phone = uniquePhone()
    await page.goto('/products/kitchen-components/kitchen-shutters/pressed-kitchen-shutter', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: /Get a Quote for This Component/i }).first().click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await page.waitForTimeout(1300)
    const form = dialog.locator('form')
    await form.locator('input[name="name"]').fill(`${TEST_PREFIX} Product`)
    await form.locator('input[name="phone"]').fill(phone)
    await form.locator('input[name="email"]').fill('qa-product@example.com')
    await form.locator('input[name="city"]').fill('Nagercoil')
    await form.locator('input[name="consent"]').check()
    await form.locator('button[type="submit"]').click()
    await expect(dialog.getByText('Thank you, TST-QA!')).toBeVisible({ timeout: 15000 })

    const payload = await testPayload()
    const found = await payload.find({ collection: 'leads', where: { phone: { equals: `+91${phone}` } }, limit: 1, depth: 0 })
    expect(found.docs[0]?.source).toBe('product_enquiry')
    expect(found.docs[0]?.interestLabel).toContain('Pressed Laminate Kitchen Shutter')
  })

  test('/contact?package=complete-panel-kit pre-fills the package context and links the lead to the package', async ({ page }) => {
    const phone = uniquePhone()
    await page.goto('/contact?package=complete-panel-kit', { waitUntil: 'networkidle' })
    const form = page.locator('#contact-form')
    await expect(form).toContainText('Get the Complete Panel Kit job-work quote')
    await expect(form.locator('input[name="city"]')).toHaveValue('Nagercoil')
    await expect(form.getByRole('button', { name: '11–25 sheets', exact: true })).toHaveAttribute('aria-pressed', 'true')

    await page.waitForTimeout(1300) // respect the 1.2s anti-bot timing window
    await fillFullLeadForm(form, { name: `${TEST_PREFIX} Package`, phone })
    await expect(form.getByText('Thank you, TST-QA!')).toBeVisible({ timeout: 15000 })
    await expect(form).toContainText(/GW-\d{5}/)

    const payload = await testPayload()
    const found = await payload.find({ collection: 'leads', where: { phone: { equals: `+91${phone}` } }, limit: 1, depth: 0 })
    const lead = found.docs[0]
    expect(lead.source).toBe('package_enquiry')
    expect(lead.interestLabel).toMatch(/^Complete Panel Kit \(10\+ sheets\)/)
    expect(typeof lead.packageInterest === 'number' || typeof (lead.packageInterest as { id?: number })?.id === 'number').toBe(true)
  })

  test('careers page: application requires consent, accepts a PDF CV and stores it privately', async ({ page }) => {
    await page.goto('/careers/cnc-machine-operator', { waitUntil: 'networkidle' })
    await page.waitForTimeout(1300)
    const form = page.locator('#apply form')
    await form.locator('input[name="name"]').fill(`${TEST_PREFIX} Applicant`)
    await form.locator('input[name="phone"]').fill('9876500077')
    await form.locator('input[name="email"]').fill('qa-applicant@example.com')
    await form.locator('input[name="city"]').fill('Nagercoil')
    await form.locator('textarea[name="note"]').fill('E2E application: please ignore.')
    await form.locator('input[name="resume"]').setInputFiles({ name: 'qa-cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from(MINIMAL_PDF) })

    await form.getByRole('button', { name: 'Submit application' }).click()
    await expect(form.getByRole('alert')).toContainText('Please allow us to store your application')

    await form.locator('input[type="checkbox"]').check()
    await form.getByRole('button', { name: 'Submit application' }).click()
    await expect(page.getByText('Application received')).toBeVisible({ timeout: 15000 })

    const payload = await testPayload()
    const apps = await payload.find({ collection: 'applications', where: { name: { equals: `${TEST_PREFIX} Applicant` } }, limit: 1, depth: 0 })
    expect(apps.totalDocs).toBe(1)
    const app = apps.docs[0]
    expect(app.status).toBe('new')
    expect(app.email).toBe('qa-applicant@example.com')
    expect(app.consent).toBe(true)
    expect(app.resume).toBeTruthy()
    const resumeId = typeof app.resume === 'number' ? app.resume : (app.resume as { id: number }).id
    const file = await payload.findByID({ collection: 'private-files', id: resumeId, depth: 0 })
    expect(file.filename).toMatch(/\.pdf$/)
    expect(file.label).toContain('CV: TST-QA Applicant')
  })
})
