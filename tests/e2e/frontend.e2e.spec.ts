import { test, expect } from '@playwright/test'

test.describe('Frontend', () => {
  test('homepage renders with brand title and hero', async ({ page }) => {
    await page.goto('http://localhost:3000')

    await expect(page).toHaveTitle(/Gracewood Industry/)

    const heading = page.locator('h1').first()
    await expect(heading).toContainText('Factory-made interiors')
  })

  test('offers page lists packages', async ({ page }) => {
    await page.goto('http://localhost:3000/offers')
    await expect(page.locator('body')).toContainText('Signature')
  })

  test('estimate page renders the estimator', async ({ page }) => {
    await page.goto('http://localhost:3000/estimate')
    await expect(page.locator('body')).toContainText('Which package fits your home')
  })
})
