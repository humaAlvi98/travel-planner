import { test, expect } from '@playwright/test'

// Quick checks that the app is alive and key pages load

test.describe('smoke — public pages load', () => {

  test('home page loads', async ({ page }) => {
    const res = await page.goto('/')
    expect(res?.status()).toBeLessThan(400)
    await expect(page).toHaveURL('/')
  })

  test('explore page loads', async ({ page }) => {
    const res = await page.goto('/explore')
    expect(res?.status()).toBeLessThan(400)
  })

  test('login page loads', async ({ page }) => {
    const res = await page.goto('/login')
    expect(res?.status()).toBeLessThan(400)
    await expect(page.locator('form')).toBeVisible()
  })

  test('register page loads', async ({ page }) => {
    const res = await page.goto('/register')
    expect(res?.status()).toBeLessThan(400)
    await expect(page.locator('form')).toBeVisible()
  })

  test('about page loads', async ({ page }) => {
    const res = await page.goto('/about')
    expect(res?.status()).toBeLessThan(400)
  })

  test('help page loads', async ({ page }) => {
    const res = await page.goto('/help')
    expect(res?.status()).toBeLessThan(400)
  })

  test('contact page loads', async ({ page }) => {
    const res = await page.goto('/contact')
    expect(res?.status()).toBeLessThan(400)
  })

  test('privacy page loads', async ({ page }) => {
    const res = await page.goto('/privacy')
    expect(res?.status()).toBeLessThan(400)
  })

  test('terms page loads', async ({ page }) => {
    const res = await page.goto('/terms')
    expect(res?.status()).toBeLessThan(400)
  })

  test('blog page loads', async ({ page }) => {
    const res = await page.goto('/blog')
    expect(res?.status()).toBeLessThan(400)
  })

})

test.describe('smoke — API health', () => {

  test('backend /health returns healthy', async ({ request }) => {
    const res = await request.get('http://localhost:2102/health')
    expect(res.status()).toBe(200)
    const body = await res.json()
    expect(body.data?.status).toBe('healthy')
  })

})

test.describe('smoke — cookie consent visibility', () => {

  test('cookie banner appears on fresh visit after delay', async ({ page }) => {
    // Fresh context: no localStorage entry
    await page.goto('/')
    // Banner appears after 600ms delay
    await expect(page.locator('[data-testid="cookie-banner"]')).toBeVisible({ timeout: 3000 })
  })

})
