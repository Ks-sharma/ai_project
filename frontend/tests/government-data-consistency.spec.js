import { expect, test } from '@playwright/test'

test.describe('CivicLens Government Portal — Data Consistency & Sync QA', () => {
  test('1-3 & 7. Rejecting critical CL-3104 removes it from Attention, excludes it from active Department Workload, matches Departments directory & updates Dashboard Activity/Trend', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)

    // Initially CL-3104 (Critical, awaiting_review) is in Issues Requiring Attention
    const attentionRegion = page.getByRole('region', {
      name: 'Issues Requiring Attention',
    })
    await expect(attentionRegion).toContainText('CL-3104')

    // Record Water and Drainage active count before rejection
    const deptOverview = page.getByRole('region', {
      name: 'Department Overview',
    })
    const waterCard = deptOverview.locator('.dept-card', {
      hasText: 'Water and Drainage',
    })
    const initialWaterText = await waterCard.innerText()
    const initialActiveMatch = initialWaterText.match(/(\d+)\s*active/i)
    expect(initialActiveMatch).not.toBeNull()
    const initialActive = Number(initialActiveMatch[1])

    // Reject CL-3104 via Government Issue Details triage
    await page.goto('/government/issues/CL-3104')
    await page.locator('#triage-status').selectOption('rejected')
    const rejectRemark = 'Duplicate water main ticket consolidated into CL-3108.'
    await page.locator('#triage-remarks').fill(rejectRemark)
    await page.getByRole('button', { name: /Save Triage Changes/i }).click()
    await expect(
      page.getByRole('region', { name: 'Official Activity Timeline' })
    ).toContainText(rejectRemark, { timeout: 5000 })

    // Reload Government Dashboard and verify:
    await page.goto('/government/dashboard')
    await page.reload()

    // 1. Rejected critical issue CL-3104 no longer appears in Issues Requiring Attention
    await expect(attentionRegion).not.toContainText('CL-3104')

    // 2. Rejected issue is excluded from active department workload
    const updatedWaterText = await waterCard.innerText()
    const updatedActiveMatch = updatedWaterText.match(/(\d+)\s*active/i)
    expect(updatedActiveMatch).not.toBeNull()
    expect(Number(updatedActiveMatch[1])).toBe(initialActive - 1)

    // 7. Recent Official Activity & Issue Trend reflect actual demo data
    const activityRegion = page.getByRole('region', {
      name: 'Recent Official Activity',
    })
    await expect(activityRegion).toContainText('CL-3104')
    await expect(activityRegion).toContainText(rejectRemark)

    const trendRegion = page.getByRole('region', { name: 'Issue Trend' })
    await expect(trendRegion.locator('.recharts-responsive-container')).toBeVisible()

    // 3. Department workload agrees with /government/departments directory statistics
    await page.goto('/government/departments')
    const dirWaterCard = page.locator('.dept-dir-card', {
      hasText: 'Water and Drainage',
    })
    await expect(
      dirWaterCard.locator('.dept-dir-stat', { hasText: 'Active' }).locator('strong')
    ).toHaveText(String(initialActive - 1))
    await expect(
      dirWaterCard.locator('.dept-dir-stat', { hasText: 'Rejected' }).locator('strong')
    ).toHaveText('1')
  })

  test('4-6. GovernmentIssues status filters (Awaiting Review, In Progress, Resolved, Rejected) match KPI groupings', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)

    // Transition CL-3104 to under_review and CL-3101 (or another awaiting_review) check assigned
    await page.goto('/government/issues/CL-3104')
    await page.locator('#triage-status').selectOption('under_review')
    await page.getByRole('button', { name: /Save Triage Changes/i }).click()
    await expect(
      page.getByRole('region', { name: 'Official Activity Timeline' })
    ).toContainText('Under Review', { timeout: 5000 })

    // Also submit a citizen issue and triage it to 'assigned'
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await page.goto('/report')
    await page.getByLabel(/Issue Title/i).fill('Blocked culvert on 8th Cross')
    await page.getByLabel(/Category/i).selectOption('Drainage & Water')
    await page
      .getByLabel(/Detailed Description/i)
      .fill('Stormwater culvert is blocked with construction debris.')
    await page.getByLabel(/Street Address/i).fill('8th Cross, Malleswaram')
    await page.getByLabel(/Area \/ Locality/i).fill('Malleswaram')
    await page.getByLabel(/City/i).fill('Bengaluru')
    await page.getByLabel(/PIN Code/i).fill('560003')
    await page.getByRole('button', { name: /Review Report/i }).click()
    await page.getByRole('button', { name: /Submit Issue/i }).click()
    const conf = page.getByRole('region', {
      name: /Report Ready — Confirmation/i,
    })
    await expect(conf).toBeVisible({ timeout: 5000 })
    const assignedId = (await conf.innerText()).match(/DEMO-CL-\d+/)[0]

    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await page.goto(`/government/issues/${assignedId}`)
    await page.locator('#triage-status').selectOption('assigned')
    await page.getByRole('button', { name: /Save Triage Changes/i }).click()
    await expect(
      page.getByRole('region', { name: 'Official Activity Timeline' })
    ).toContainText('Assigned', { timeout: 5000 })

    // Verify Government All Issues grouped status filters match KPI cards
    await page.goto('/government/issues')
    const kpiRegion = page.getByRole('region', {
      name: 'Municipal issue summary statistics',
    })
    const awaitingCount = await kpiRegion
      .locator('article', { hasText: 'Awaiting Review' })
      .locator('strong')
      .innerText()
    const inProgressCount = await kpiRegion
      .locator('article', { hasText: 'In Progress' })
      .locator('strong')
      .innerText()
    const resolvedCount = await kpiRegion
      .locator('article', { hasText: 'Resolved' })
      .locator('strong')
      .innerText()

    // Set page size to 20 so all matching rows are visible
    await page.getByLabel('Rows per page').selectOption('20')

    // 4. Awaiting Review includes awaiting_review, reported & under_review (CL-3104)
    await page.getByLabel('Status').selectOption('awaiting_review')
    await expect(
      page.getByText(new RegExp(`of ${awaitingCount} matching issues`))
    ).toBeVisible()
    await expect(page.locator('table').first()).toContainText('CL-3104')

    // 5. In Progress includes in_progress & assigned (assignedId)
    await page.getByLabel('Status').selectOption('in_progress')
    await expect(
      page.getByText(new RegExp(`of ${inProgressCount} matching issues`))
    ).toBeVisible()
    await expect(page.locator('table').first()).toContainText(assignedId)

    // 6. Resolved & Rejected filters work accurately
    await page.getByLabel('Status').selectOption('resolved')
    await expect(
      page.getByText(new RegExp(`of ${resolvedCount} matching issues`))
    ).toBeVisible()

    // Reject CL-3104 and verify Rejected filter returns CL-3104
    await page.goto('/government/issues/CL-3104')
    await page.locator('#triage-status').selectOption('rejected')
    await page.locator('#triage-remarks').fill('Closed as duplicate report.')
    await page.getByRole('button', { name: /Save Triage Changes/i }).click()
    await expect(
      page.getByRole('region', { name: 'Official Activity Timeline' })
    ).toContainText('Closed as duplicate report.', { timeout: 5000 })

    await page.goto('/government/issues')
    await page.getByLabel('Status').selectOption('rejected')
    await expect(page.locator('table').first()).toContainText('CL-3104')
    await expect(page.locator('table').first()).toContainText('Rejected')
  })
})
