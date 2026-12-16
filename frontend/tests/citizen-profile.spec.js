import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const SCREENSHOT_DIR = path.resolve('test-results/screenshots')

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
})

test.describe('CivicLens Citizen Profile Page QA', () => {
  test('1. Protected route rejects unauthenticated & government sessions', async ({
    page,
  }) => {
    await page.goto('/profile')
    await expect(page).toHaveURL(/\/$/)

    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)

    await page.goto('/profile')
    await expect(page).toHaveURL(/\/$/)
  })

  test('2. Navigation via Sidebar & Header, View/Edit validation, Cancel, Save persistence & Dashboard/Header sync', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    // Verify default Alex Rivera & Downtown District
    await expect(
      page.getByRole('heading', { name: /Good morning, Alex Rivera/i })
    ).toBeVisible()

    // Navigate via Sidebar Profile link
    await page.getByRole('link', { name: 'Profile', exact: true }).click()
    await expect(page).toHaveURL(/\/profile$/)
    await expect(
      page.getByRole('heading', { name: 'My Profile' })
    ).toBeVisible()
    await expect(page.locator('.profile-overview-card')).toContainText(
      'Alex Rivera'
    )
    await expect(page.locator('.profile-overview-card')).toContainText(
      'Downtown District'
    )

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'citizen-profile-view.png'),
      animations: 'disabled',
    })

    // Navigate back to Dashboard and test clicking Header profile link
    await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
    await expect(page).toHaveURL(/\/dashboard$/)
    await page
      .getByRole('link', { name: /Open profile for Alex Rivera/i })
      .click()
    await expect(page).toHaveURL(/\/profile$/)

    // Enter Edit mode and test validation
    await page.getByRole('button', { name: /Edit Profile/i }).click()
    await page.getByLabel('Email Address').fill('invalid-email')
    await page.getByLabel('Phone Number').fill('123')
    await page.getByLabel('PIN Code').fill('56')
    await page.getByRole('button', { name: /Save Changes/i }).click()

    await expect(
      page.getByText('Please enter a valid email address.')
    ).toBeVisible()
    await expect(
      page.getByText('Please enter a valid 10-digit phone number.')
    ).toBeVisible()
    await expect(
      page.getByText('Please enter a valid 6-digit PIN code.')
    ).toBeVisible()

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'citizen-profile-edit.png'),
      animations: 'disabled',
    })

    // Cancel discards edits & errors
    await page.getByRole('button', { name: /Cancel/i }).click()
    await expect(page.locator('.profile-overview-card')).toContainText(
      'Alex Rivera'
    )

    // Edit valid values and Save Changes
    await page.getByRole('button', { name: /Edit Profile/i }).click()
    await page.getByLabel('Full Name').fill('Maya Lin')
    await page.getByLabel('Email Address').fill('maya.lin@civiclens.demo')
    await page.getByLabel('Phone Number').fill('9123456789')
    await page.getByLabel('Street Address').fill('88 Residency Road, Unit 4A')
    await page.getByLabel('Area / Neighborhood').fill('Indiranagar')
    await page.getByLabel('City').fill('Bengaluru')
    await page.getByLabel('PIN Code').fill('560038')
    await page.getByRole('button', { name: /Save Changes/i }).click()

    await expect(
      page.getByText(/Demo profile changes saved locally in this session/i)
    ).toBeVisible({ timeout: 5000 })

    // Verify dedicated sessionStorage key & untouched auth/dev-preview keys
    const storageCheck = await page.evaluate(() => ({
      profile: window.sessionStorage.getItem(
        'civiclens_demo_citizen_profile_v1'
      ),
      session: window.sessionStorage.getItem('civiclens_session'),
      previewRole: window.sessionStorage.getItem('civiclens_dev_preview_role'),
    }))
    expect(storageCheck.profile).toContain('Maya Lin')
    expect(storageCheck.session).toBeNull()
    expect(storageCheck.previewRole).toBe('citizen')

    // Reload and verify persistence + Header & Dashboard greeting sync
    await page.reload()
    await expect(page.locator('.profile-overview-card')).toContainText(
      'Maya Lin'
    )
    await expect(page.locator('.dashboard-header')).toContainText('Maya Lin')
    await expect(page.locator('.dashboard-header')).toContainText('Indiranagar')
    await expect(page.locator('.header-avatar')).toHaveText('ML')

    await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
    await expect(page).toHaveURL(/\/dashboard$/)
    await expect(
      page.getByRole('heading', { name: /Good morning, Maya Lin/i })
    ).toBeVisible()
  })

  test('3. Responsive layout has zero horizontal overflow on desktop, tablet, and mobile', async ({
    page,
  }) => {
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await page.goto('/profile')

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
