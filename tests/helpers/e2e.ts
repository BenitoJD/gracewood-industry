import { expect, type Locator, type Page } from '@playwright/test'
import { cleanupTestApplications, cleanupTestLeads, testPayload } from './test-payload'

/** Collects uncaught page errors and console errors for a page. */
export function trackErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
  })
  return errors
}

/** Browser-side overflow audit: no document-level horizontal scroll and no unclipped element outside the viewport. */
export function overflowSnapshot() {
  const vw = window.innerWidth
  const clipped = (el: Element) => {
    let p = el.parentElement
    while (p && p !== document.body) {
      const cs = getComputedStyle(p)
      if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) return true
      p = p.parentElement
    }
    return false
  }
  const offenders: { tag: string; cls: string; text: string; left: number; right: number }[] = []
  for (const el of Array.from(document.querySelectorAll('body *'))) {
    const cs = getComputedStyle(el)
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) continue
    const right = r.right + window.scrollX
    const left = r.left + window.scrollX
    if (right > vw + 1.5 || left < -1.5) {
      if (clipped(el) || r.width <= 2 || r.height <= 2 || el.closest('.sr-only')) continue
      offenders.push({
        tag: el.tagName.toLowerCase(),
        cls: String((el as HTMLElement).className || '').slice(0, 60),
        text: (el.textContent || '').trim().slice(0, 40),
        left: Math.round(left),
        right: Math.round(right),
      })
    }
  }
  return { scrollW: document.documentElement.scrollWidth, vw, offenders: offenders.slice(0, 6) }
}

/** Asserts that a page does not scroll horizontally and has no element spilling past the viewport. */
export async function expectNoOverflow(page: Page, label = '') {
  const res = await page.evaluate(overflowSnapshot)
  expect(res.scrollW, `${label}: horizontal scroll ${res.scrollW}px > viewport ${res.vw}px · ${JSON.stringify(res.offenders)}`).toBeLessThanOrEqual(res.vw + 1)
  expect(res.offenders, `${label}: elements overflowing the viewport`).toEqual([])
  return res
}

/** Removes QA leads & applications created by E2E runs. */
export async function cleanupE2EData() {
  const payload = await testPayload()
  await cleanupTestLeads(payload)
  await cleanupTestApplications(payload)
}

/** Drives the 3-step LeadForm (full variant). Caller asserts the success state afterwards. */
export async function fillFullLeadForm(
  form: Locator,
  opts: { name: string; phone: string; email?: string; city?: string; bhk?: string; budget?: string; timeline?: string; message?: string },
) {
  const cityInput = form.locator('input[name="city"]')
  if (opts.city !== undefined) await cityInput.fill(opts.city)
  if (opts.bhk) await form.getByRole('button', { name: opts.bhk, exact: true }).click()
  await form.getByRole('button', { name: /^Continue/ }).click()

  if (opts.budget) await form.getByRole('button', { name: opts.budget, exact: true }).click()
  if (opts.timeline) await form.getByRole('button', { name: opts.timeline, exact: true }).click()
  if (opts.message) await form.locator('textarea[name="message"]').fill(opts.message)
  await form.getByRole('button', { name: /^Continue/ }).click()

  await form.locator('input[name="name"]').fill(opts.name)
  await form.locator('input[name="phone"]').fill(opts.phone)
  if (opts.email) await form.locator('input[name="email"]').fill(opts.email)
  await form.locator('input[name="consent"]').check()
  await form.locator('button[type="submit"]').click()
}
