import { test, expect } from '@playwright/test'

const CONSENT_KEY = 'vp_cookie_consent'

test.describe('cookie consent — banner lifecycle', () => {

  test('banner does NOT appear if consent already set in localStorage', async ({ page }) => {
    // Set localStorage BEFORE page load to avoid race with 600ms banner delay
    await page.addInitScript((key) => localStorage.setItem(key, 'accepted'), CONSENT_KEY)
    await page.goto('/')
    await page.waitForTimeout(1200)
    await expect(page.locator('[data-testid="cookie-banner"]')).not.toBeVisible()
  })

  test('banner appears after delay on fresh visit', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('[data-testid="cookie-banner"]')).toBeVisible({ timeout: 3000 })
  })

  test('clicking Accept all hides the banner and sets localStorage to accepted', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('[data-testid="cookie-banner"]')).toBeVisible({ timeout: 3000 })
    await page.click('[data-testid="cookie-accept"]')
    await expect(page.locator('[data-testid="cookie-banner"]')).not.toBeVisible()
    const stored = await page.evaluate((key) => localStorage.getItem(key), CONSENT_KEY)
    expect(stored).toBe('accepted')
  })

  test('clicking Essential only hides the banner and sets localStorage to declined', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('[data-testid="cookie-banner"]')).toBeVisible({ timeout: 3000 })
    await page.click('[data-testid="cookie-decline"]')
    await expect(page.locator('[data-testid="cookie-banner"]')).not.toBeVisible()
    const stored = await page.evaluate((key) => localStorage.getItem(key), CONSENT_KEY)
    expect(stored).toBe('declined')
  })

  test('privacy policy link in banner points to /privacy', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('[data-testid="cookie-banner"]')).toBeVisible({ timeout: 3000 })
    const link = page.locator('[data-testid="cookie-banner"] a[href="/privacy"]')
    await expect(link).toBeVisible()
  })

})
