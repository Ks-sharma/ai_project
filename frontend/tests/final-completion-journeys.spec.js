import { expect, test } from '@playwright/test'

async function enterCitizenPreview(page) {
  await page.goto('/login?role=citizen')
  await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
  await page.waitForURL('**/dashboard')
}

async function enterGovernmentPreview(page) {
  await page.goto('/login?role=government')
  await page
    .getByRole('button', { name: /Preview Government Dashboard/i })
    .click()
  await page.waitForURL('**/government/dashboard')
}

test.describe('CivicLens Final Completion E2E Journeys', () => {
  test('Government KPI cards and Department cards navigate with URL filter sync', async ({
    page,
  }) => {
    await enterGovernmentPreview(page)

    const inProgressCard = page.getByRole('link', {
      name: /In Progress:.*View matching issues/i,
    })
    await expect(inProgressCard).toBeVisible()
    await inProgressCard.click()

    await page.waitForURL('**/government/issues?status=in_progress')
    await expect(page.locator('#gov-filter-status')).toHaveValue('in_progress')

    await page.getByRole('button', { name: /Clear all filters/i }).click()
    await expect(page).toHaveURL(/\/government\/issues$/)
    await expect(page.locator('#gov-filter-status')).toHaveValue('all')

    await page.goto('/government/dashboard')
    await page
      .locator('.dept-card-link', { hasText: 'Roads and Infrastructure' })
      .click()
    await page.waitForURL('**/government/departments/roads-infrastructure')
    await expect(
      page.getByRole('heading', { name: 'Roads and Infrastructure' })
    ).toBeVisible()
  })

  test('Department directory and details show roster officers with search and empty state', async ({
    page,
  }) => {
    await enterGovernmentPreview(page)

    await page.goto('/government/departments')
    const roadsCard = page.locator('.dept-dir-card', {
      hasText: 'Roads and Infrastructure',
    })
    await expect(roadsCard).toContainText('K. Deshmukh')

    await page.goto('/government/departments/roads-infrastructure')
    const officersHeading = page.getByRole('heading', {
      name: 'Assigned Officers',
    })
    await expect(officersHeading).toBeVisible()
    await expect(page.locator('.gov-officer-card', { hasText: 'K. Deshmukh' })).toBeVisible()

    const searchInput = page.getByLabel('Search department officers')
    await searchInput.fill('zzz-no-officer')
    await expect(page.getByText(/No officers match/i)).toBeVisible()

    await page.getByRole('button', { name: 'Clear officer search' }).click()
    await expect(page.locator('.gov-officer-card', { hasText: 'K. Deshmukh' })).toBeVisible()
  })

  test('Cross-portal citizen report syncs to government triage with department-scoped roster and persists on reload', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await enterCitizenPreview(page)
    await page.goto('/report')

    await page
      .getByLabel(/Issue Title/i)
      .fill('Broken storm drain grate near Civic Square')
    await page.getByLabel(/Category/i).selectOption('Roads & Potholes')
    await page
      .getByLabel(/Detailed Description/i)
      .fill(
        'Metal storm drain grate is cracked and poses a pedestrian hazard near the crosswalk.'
      )
    await page.getByLabel(/Street Address/i).fill('210 Civic Square West')
    await page.getByLabel(/Area \/ Locality/i).fill('Downtown District')
    await page.getByLabel(/City/i).fill('Metro City')
    await page.getByLabel(/PIN Code/i).fill('560001')

    await page.getByRole('button', { name: /Review Report/i }).click()
    await page.getByRole('button', { name: /Submit Issue/i }).click()
    await expect(
      page.getByRole('link', { name: /View My Issues/i })
    ).toBeVisible()

    await page.goto('/issues')
    await expect(
      page.getByText('Broken storm drain grate near Civic Square').first()
    ).toBeVisible()

    await enterGovernmentPreview(page)
    await page.goto('/government/issues')
    await page
      .locator('#gov-issue-search')
      .fill('Broken storm drain grate near Civic Square')
    await page
      .locator('.issues-table tbody tr')
      .first()
      .getByRole('link', { name: /View/i })
      .click()

    await page.waitForURL('**/government/issues/*')
    await expect(
      page.locator('#triage-official optgroup[label*="Roster"]')
    ).toBeAttached()

    await page.selectOption('#triage-status', 'assigned')
    await page.selectOption('#triage-official', 'K. Deshmukh')
    await page.fill(
      '#triage-remarks',
      'Assigned civil crew to inspect and replace the damaged grate.'
    )
    await page.getByRole('button', { name: /Save Triage Changes/i }).click()
    await expect(page.locator('.triage-success-banner')).toBeVisible()

    await page.reload()
    await expect(page.locator('#triage-status')).toHaveValue('assigned')
    await expect(page.locator('#triage-official')).toHaveValue('K. Deshmukh')
  })

  test('Key portals render cleanly without console errors or horizontal overflow across target viewports', async ({
    page,
  }) => {
    const viewports = [
      { width: 1920, height: 1080 },
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
      { width: 1024, height: 768 },
      { width: 768, height: 1024 },
      { width: 430, height: 932 },
      { width: 390, height: 844 },
      { width: 360, height: 800 },
    ]

    const pageErrors = []
    page.on('pageerror', (err) => pageErrors.push(err.message))

    await enterGovernmentPreview(page)
    for (const vp of viewports) {
      await page.setViewportSize(vp)
      await page.goto('/government/dashboard')
      await expect(
        page.getByRole('heading', { name: /Good morning/i })
      ).toBeVisible()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      )
      expect(overflow).toBeLessThanOrEqual(2)
    }

    expect(pageErrors).toEqual([])
  })
})

