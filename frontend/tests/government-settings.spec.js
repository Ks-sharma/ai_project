import { expect, test } from '@playwright/test'

test.describe('CivicLens Government Task 03.3 — Settings Center QA', () => {
  test('1. Unauthenticated & Citizen preview sessions cannot access /government/settings', async ({
    page,
  }) => {
    await page.goto('/government/settings')
    await expect(page).toHaveURL(/\/$/)

    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    await page.goto('/government/settings')
    await expect(page).toHaveURL(/\/$/)
  })

  test('2-15. Sidebar navigation, Language & AI Companion sync, Notifications mute, Theme/A11y persistence, Reset confirmation, Citizen isolation & Profile/Notifications coexist', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)

    // 2. Sidebar navigation to /government/settings
    await page.getByRole('link', { name: 'Settings', exact: true }).click()
    await expect(page).toHaveURL(/\/government\/settings$/)
    await expect(
      page.getByRole('link', { name: 'Settings', exact: true })
    ).toHaveClass(/active/)

    // Verify defaults
    await expect(page.getByLabel('Preferred Language')).toHaveValue('en')
    await expect(page.getByLabel(/Email notifications/i)).toBeChecked()
    await expect(page.getByLabel(/SMS notifications/i)).toBeChecked()
    await expect(page.getByLabel(/In-app notifications/i)).toBeChecked()
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-gov-theme',
      'light'
    )

    // 4, 6-10, 12. Modify preferences & verify Unsaved changes indicator
    await page.getByLabel('Preferred Language').selectOption('te')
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
      page.getByText(/Demo government settings saved locally/i)
    ).toBeVisible({ timeout: 5000 })

    const shell = page.locator('.dashboard-shell')
    await expect(shell).toHaveAttribute('data-gov-theme', 'dark')
    await expect(shell).toHaveAttribute('data-gov-font-size', 'large')
    await expect(shell).toHaveAttribute('data-gov-contrast', 'high')
    await expect(shell).toHaveAttribute('data-gov-motion', 'reduced')

    // 5. AI Companion language synchronized to Telugu ('te')
    await page.getByRole('button', { name: /Open CivicLens Assistant/i }).click()
    await expect(page.getByLabel('Select assistant language')).toHaveValue(
      'te'
    )
    await page
      .getByRole('button', { name: /Close CivicLens Assistant/i })
      .click()

    // 6. Government Header & Notifications Center respect muted in-app notifications
    await expect(
      page.getByRole('button', { name: 'Notifications (no unread)' })
    ).toBeVisible()
    await page.getByRole('link', { name: 'Notifications', exact: true }).click()
    await expect(page).toHaveURL(/\/government\/notifications$/)
    await expect(
      page.getByText(/In-app header alerts are currently muted/i)
    ).toBeVisible()

    // 15. Government Profile remains functional
    await page
      .locator('.dashboard-header')
      .getByRole('link', { name: /Open profile for Priya Nair/i })
      .click()
    await expect(page).toHaveURL(/\/government\/profile$/)
    await expect(
      page.getByRole('heading', { name: 'Officer Profile' })
    ).toBeVisible()

    // 3. Settings persist after reload
    await page.goto('/government/settings')
    await page.reload()
    await expect(page.getByLabel('Preferred Language')).toHaveValue('te')
    await expect(page.getByLabel(/Email notifications/i)).not.toBeChecked()
    await expect(page.getByLabel(/SMS notifications/i)).not.toBeChecked()
    await expect(page.getByLabel(/In-app notifications/i)).not.toBeChecked()
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-gov-theme',
      'dark'
    )

    // 13-14. Citizen settings & Citizen theme remain completely isolated
    const storageCheck = await page.evaluate(() => ({
      govSettings: window.sessionStorage.getItem(
        'civiclens_demo_gov_settings_v1'
      ),
      govAiLang: window.sessionStorage.getItem('civiclens_ai_lang_government'),
      citizenSettings: window.sessionStorage.getItem(
        'civiclens_demo_citizen_settings_v1'
      ),
      citizenAiLang: window.sessionStorage.getItem('civiclens_ai_lang_citizen'),
    }))
    expect(storageCheck.govSettings).toContain('"language":"te"')
    expect(storageCheck.govAiLang).toBe('te')
    expect(storageCheck.citizenSettings).toBeNull()
    expect(storageCheck.citizenAiLang).toBeNull()

    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await page.goto('/settings')
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-citizen-theme',
      'light'
    )
    await expect(page.locator('[data-gov-theme="dark"]')).toHaveCount(0)
    await expect(page.getByLabel('Preferred Language')).toHaveValue('en')

    // 11. Return to Government Settings & Reset to Defaults with confirmation
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await page.goto('/government/settings')

    await page.getByRole('button', { name: /Reset to Defaults/i }).click()
    await expect(
      page.getByRole('region', { name: 'Confirm reset settings' })
    ).toBeVisible()
    await page.getByRole('button', { name: 'Confirm Reset' }).click()

    await expect(
      page.getByText(/Government settings reset to defaults for this session/i)
    ).toBeVisible({ timeout: 5000 })
    await expect(page.getByLabel('Preferred Language')).toHaveValue('en')
    await expect(page.getByLabel(/Email notifications/i)).toBeChecked()
    await expect(page.getByLabel(/SMS notifications/i)).toBeChecked()
    await expect(page.getByLabel(/In-app notifications/i)).toBeChecked()
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-gov-theme',
      'light'
    )
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-gov-font-size',
      'medium'
    )
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-gov-contrast',
      'normal'
    )
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-gov-motion',
      'normal'
    )
  })

  test('Responsive layout has zero horizontal overflow at 1440x900, 768x1024, and 390x844', async ({
    page,
  }) => {
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await page.goto('/government/settings')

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
