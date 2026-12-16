import { expect, test } from '@playwright/test'

test.describe('CivicLens Government Task 03.2 — Officer Profile QA', () => {
  test('1. Unauthenticated & Citizen preview sessions cannot access /government/profile', async ({
    page,
  }) => {
    await page.goto('/government/profile')
    await expect(page).toHaveURL(/\/$/)

    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    await page.goto('/government/profile')
    await expect(page).toHaveURL(/\/$/)
  })

  test('2-13 & 15. Header/Sidebar navigation, Edit/Validation/Cancel/Save, Header & Dashboard greeting sync, read-only governance fields, storage isolation & Notifications still work', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)
    await expect(
      page.getByRole('heading', { name: /Good morning, Priya Nair/i })
    ).toBeVisible()

    // 3. Header profile link navigates to /government/profile
    await page
      .locator('.dashboard-header')
      .getByRole('link', { name: /Open profile for Priya Nair/i })
      .click()
    await expect(page).toHaveURL(/\/government\/profile$/)
    await expect(
      page.getByRole('heading', { name: 'Officer Profile' })
    ).toBeVisible()

    // 5 & 12. Loads MOCK_GOVERNMENT_OFFICIAL & read-only governance info
    const officialInfoCard = page.getByRole('region', {
      name: 'Official Information',
    })
    await expect(officialInfoCard).toContainText('Government Official')
    await expect(officialInfoCard).toContainText('Municipal Operations Director')
    await expect(officialInfoCard).toContainText('Civic Administration')
    await expect(officialInfoCard).toContainText('Metro Central Municipality')
    await expect(officialInfoCard).toContainText('muni-metro-central')

    // 4. Navigate to Dashboard and verify Sidebar profile link navigates back
    await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)
    await page
      .locator('.gov-sidebar')
      .getByRole('link', { name: /Open profile for Priya Nair/i })
      .click()
    await expect(page).toHaveURL(/\/government\/profile$/)

    // 6-7. Edit mode & invalid input rejected
    await page.getByRole('button', { name: /Edit Profile/i }).click()
    // Read-only governance card still has zero editable inputs
    await expect(officialInfoCard.locator('input, select, textarea')).toHaveCount(0)

    await page.getByLabel('Officer Name').fill('')
    await page.getByLabel(/Official Email/i).fill('bad-email')
    await page.getByLabel(/Phone Number/i).fill('12')
    await page.getByRole('button', { name: /Save Changes/i }).click()

    await expect(page.getByText('Officer name is required.')).toBeVisible()
    await expect(
      page.getByText('Please enter a valid email address.')
    ).toBeVisible()
    await expect(
      page.getByText('Please enter a valid phone number (7–15 digits).')
    ).toBeVisible()

    // 8. Cancel restores original values
    await page.getByRole('button', { name: /Cancel/i }).click()
    await expect(page.locator('.profile-overview-card')).toContainText(
      'Priya Nair'
    )

    // 9-11. Save valid values -> Header, Sidebar & Dashboard greeting sync without reload + survive reload
    await page.getByRole('button', { name: /Edit Profile/i }).click()
    await page.getByLabel('Officer Name').fill('Arjun Mehta')
    await page.getByLabel(/Official Email/i).fill('arjun.mehta@metro.gov')
    await page.getByLabel(/Phone Number/i).fill('9876543210')
    await page.getByLabel(/Office Location/i).fill('Room 302, Civic Annex')
    await page.getByRole('button', { name: /Save Changes/i }).click()

    await expect(
      page.getByText(/Demo officer profile changes saved locally/i)
    ).toBeVisible({ timeout: 5000 })

    // Header & Sidebar update immediately without reload
    await expect(page.locator('.dashboard-header')).toContainText('Arjun Mehta')
    await expect(page.locator('.dashboard-header .header-avatar')).toHaveText(
      'AM'
    )
    await expect(page.locator('.gov-sidebar-avatar')).toHaveText('AM')

    // 13. Government storage isolated from Citizen profile storage
    const storageCheck = await page.evaluate(() => ({
      govProfile: window.sessionStorage.getItem('civiclens_demo_gov_profile_v1'),
      citizenProfile: window.sessionStorage.getItem(
        'civiclens_demo_citizen_profile_v1'
      ),
    }))
    expect(storageCheck.govProfile).toContain('Arjun Mehta')
    expect(storageCheck.citizenProfile).toBeNull()

    // Survives reload & Dashboard greeting updates
    await page.reload()
    await expect(page.locator('.profile-overview-card')).toContainText(
      'Arjun Mehta'
    )
    await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)
    await expect(
      page.getByRole('heading', { name: /Good morning, Arjun Mehta/i })
    ).toBeVisible()

    // 15. Existing Government Notifications Center remains functional
    await page
      .getByRole('button', { name: 'Notifications (3 unread)' })
      .click()
    await page.getByRole('link', { name: 'View all notifications' }).click()
    await expect(page).toHaveURL(/\/government\/notifications$/)
    await expect(
      page.getByRole('heading', { name: 'Notifications', exact: true })
    ).toBeVisible()
  })

  test('14. Responsive layout works at 1440px, 768px and 390px without horizontal overflow', async ({
    page,
  }) => {
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await page.goto('/government/profile')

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
