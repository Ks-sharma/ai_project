import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const SCREENSHOT_DIR = path.resolve('test-results/screenshots')

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
})

test.describe('CivicLens Citizen Settings Page QA', () => {
  test('1. Protected route rejects unauthenticated & government sessions', async ({
    page,
  }) => {
    await page.goto('/settings')
    await expect(page).toHaveURL(/\/$/)

    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)

    await page.goto('/settings')
    await expect(page).toHaveURL(/\/$/)
  })

  test('2. Sidebar navigation, Language sync with AI Companion, Notifications, Theme & Accessibility persistence, Reset & Storage isolation', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    // Navigate via Sidebar Settings link
    await page.getByRole('link', { name: 'Settings', exact: true }).click()
    await expect(page).toHaveURL(/\/settings$/)
    await expect(
      page.getByRole('heading', { name: 'Settings', exact: true })
    ).toBeVisible()

    // Verify initial defaults
    await expect(page.getByLabel('Preferred Language')).toHaveValue('en')
    await expect(page.getByLabel(/Email notifications/i)).toBeChecked()
    await expect(page.getByLabel(/SMS notifications/i)).toBeChecked()
    await expect(page.getByLabel(/In-app notifications/i)).toBeChecked()
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-citizen-theme',
      'light'
    )

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'citizen-settings-light.png'),
      animations: 'disabled',
    })

    // Modify Language, Notifications, Accessibility & Appearance
    await page.getByLabel('Preferred Language').selectOption('hi')
    await expect(page.getByText('Unsaved changes')).toBeVisible()

    await page.getByLabel(/Email notifications/i).uncheck()
    await page.getByLabel(/SMS notifications/i).uncheck()
    await page.getByLabel(/In-app notifications/i).uncheck()

    await page.getByText('Large', { exact: true }).click()
    await page.getByLabel(/Reduced motion/i).check()
    await page.getByLabel(/High contrast/i).check()
    await page.getByText('Dark Mode', { exact: true }).click()

    await page.getByRole('button', { name: /Save Changes/i }).click()
    await expect(
      page.getByText(/Demo settings saved locally in this session/i)
    ).toBeVisible({ timeout: 5000 })

    // Verify scoped Citizen Portal attributes on .dashboard-shell
    const shell = page.locator('.dashboard-shell')
    await expect(shell).toHaveAttribute('data-citizen-theme', 'dark')
    await expect(shell).toHaveAttribute('data-citizen-font-size', 'large')
    await expect(shell).toHaveAttribute('data-citizen-contrast', 'high')
    await expect(shell).toHaveAttribute('data-citizen-motion', 'reduced')

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'citizen-settings-dark.png'),
      animations: 'disabled',
    })

    // Verify AI Companion language synchronized to Hindi ('hi')
    await page.getByRole('button', { name: /Open CivicLens Assistant/i }).click()
    await expect(
      page.getByLabel('Select assistant language')
    ).toHaveValue('hi')
    await page
      .getByRole('button', { name: /Close CivicLens Assistant/i })
      .click()

    // Verify Header respects muted in-app notifications
    await page.getByRole('button', { name: /Notifications \(no unread\)/i }).click()
    await expect(
      page.getByText(/In-app notifications are muted/i)
    ).toBeVisible()

    // Verify storage isolation
    const storageCheck = await page.evaluate(() => ({
      settings: window.sessionStorage.getItem(
        'civiclens_demo_citizen_settings_v1'
      ),
      aiLang: window.sessionStorage.getItem('civiclens_ai_lang_citizen'),
      session: window.sessionStorage.getItem('civiclens_session'),
      previewRole: window.sessionStorage.getItem('civiclens_dev_preview_role'),
    }))
    expect(storageCheck.settings).toContain('"language":"hi"')
    expect(storageCheck.aiLang).toBe('hi')
    expect(storageCheck.session).toBeNull()
    expect(storageCheck.previewRole).toBe('citizen')

    // Reload and verify persistence
    await page.reload()
    await expect(page.getByLabel('Preferred Language')).toHaveValue('hi')
    await expect(page.getByLabel(/Email notifications/i)).not.toBeChecked()
    await expect(page.getByLabel(/SMS notifications/i)).not.toBeChecked()
    await expect(page.getByLabel(/In-app notifications/i)).not.toBeChecked()
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-citizen-theme',
      'dark'
    )

    // Verify NO leakage into Login or Government Portal
    await page.goto('/login')
    await expect(page.locator('[data-citizen-theme="dark"]')).toHaveCount(0)

    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)
    await expect(page.locator('[data-citizen-theme="dark"]')).toHaveCount(0)

    // Return to Citizen Settings and Reset to Defaults
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await page.goto('/settings')

    await page.getByRole('button', { name: /Reset to Defaults/i }).click()
    await expect(
      page.getByText(/Settings reset to defaults for this session/i)
    ).toBeVisible({ timeout: 5000 })

    await expect(page.getByLabel('Preferred Language')).toHaveValue('en')
    await expect(page.getByLabel(/Email notifications/i)).toBeChecked()
    await expect(page.getByLabel(/SMS notifications/i)).toBeChecked()
    await expect(page.getByLabel(/In-app notifications/i)).toBeChecked()
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-citizen-theme',
      'light'
    )
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-citizen-font-size',
      'medium'
    )
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-citizen-contrast',
      'normal'
    )
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-citizen-motion',
      'normal'
    )
  })

  test('3. Responsive layout has zero horizontal overflow at 1440x900, 768x1024, and 390x844', async ({
    page,
  }) => {
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await page.goto('/settings')

    for (const vp of [
      { width: 1440, height: 900 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp)
      const hasOverflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      )
      expect(hasOverflow).toBe(false)
    }
  })
})
