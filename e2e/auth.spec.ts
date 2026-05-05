import { test, expect } from '@playwright/test'

test.describe('auth — redirect guards', () => {

  test('unauthenticated visit to /saved redirects to /login', async ({ page }) => {
    await page.goto('/saved')
    // Wait for potential redirect
    await page.waitForURL(/\/login/, { timeout: 5000 })
    expect(page.url()).toContain('/login')
  })

  test('unauthenticated visit to /trip/abc redirects to /login', async ({ page }) => {
    await page.goto('/trip/abc')
    await page.waitForURL(/\/login/, { timeout: 5000 })
    expect(page.url()).toContain('/login')
  })

  test('unauthenticated visit to /settings redirects to /login', async ({ page }) => {
    await page.goto('/settings')
    await page.waitForURL(/\/login/, { timeout: 5000 })
    expect(page.url()).toContain('/login')
  })

})

test.describe('auth — login form', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('login page has email and password fields and submit button', async ({ page }) => {
    await expect(page.locator('input[type="email"], input#email')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toBeVisible()
  })

  test('login with invalid credentials shows error message', async ({ page }) => {
    await page.fill('input[type="email"], input#email', 'notareal@example.com')
    await page.fill('input[type="password"]', 'wrongpassword123')
    await page.click('button[type="submit"]')
    // The error div appears after the API responds (or fails to connect)
    // Matches: "Invalid credentials", "not found", "failed", "Unable to connect", "Server error"
    await expect(
      page.locator('.bg-red-50\\/80, [class*="bg-red"]').first()
    ).toBeVisible({ timeout: 10000 })
  })

})

test.describe('auth — register form', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/register')
  })

  test('register page has name, email, and password fields', async ({ page }) => {
    await expect(page.locator('input#name, input[placeholder*="name" i]')).toBeVisible()
    await expect(page.locator('input[type="email"], input#email')).toBeVisible()
    await expect(page.locator('input[type="password"]').first()).toBeVisible()
  })

  test('register with mismatched passwords shows validation error', async ({ page }) => {
    await page.fill('input#name, input[placeholder*="name" i]', 'Test User')
    await page.fill('input[type="email"], input#email', 'test@example.com')
    // Fill password fields — first is password, second is confirm
    const passwordFields = page.locator('input[type="password"]')
    await passwordFields.nth(0).fill('password123')
    await passwordFields.nth(1).fill('differentpassword')
    await page.click('button[type="submit"]')
    // The error div has class bg-red-50/80 — target it directly
    await expect(
      page.locator('.bg-red-50\\/80, [class*="bg-red"]').first()
    ).toBeVisible({ timeout: 3000 })
    // Confirm it contains the mismatch message
    await expect(
      page.locator('[class*="bg-red"]').first()
    ).toContainText('Passwords do not match')
  })

})

test.describe('auth — forgot password', () => {

  test('forgot password page loads and has email field', async ({ page }) => {
    await page.goto('/forgot-password')
    await expect(page.locator('input[type="email"], input#email')).toBeVisible()
    await expect(page.locator('form')).toBeVisible()
  })

})
