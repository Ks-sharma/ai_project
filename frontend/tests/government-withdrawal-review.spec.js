import { expect, test } from '@playwright/test'

async function submitCitizenIssue(page, { title, category, description, address, locality, city, pin }) {
  await page.goto('/login?role=citizen')
  await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
  await page.goto('/report')

  await page.getByLabel(/Issue Title/i).fill(title)
  await page.getByLabel(/Category/i).selectOption(category)
  await page.getByLabel(/Detailed Description/i).fill(description)
  await page.getByLabel(/Street Address/i).fill(address)
  await page.getByLabel(/Area \/ Locality/i).fill(locality)
  await page.getByLabel(/City/i).fill(city)
  await page.getByLabel(/PIN Code/i).fill(pin)

  await page.getByRole('button', { name: /Review Report/i }).click()
  await page.getByRole('button', { name: /Submit Issue/i }).click()
  const conf = page.getByRole('region', { name: /Report Ready — Confirmation/i })
  await expect(conf).toBeVisible({ timeout: 5000 })
  return (await conf.innerText()).match(/DEMO-CL-\d+/)[0]
}

test.describe('CivicLens Government Task 02 — Withdrawal Review QA', () => {
  test('1-4 & 6-8, 11. Reject withdrawal requires remarks, persists across reload, prevents duplicate review & syncs to Citizen Portal', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    const trackingId = await submitCitizenIssue(page, {
      title: 'Loose manhole cover near Church Street',
      category: 'Drainage & Water',
      description: 'Cast iron cover is rattling loudly whenever vehicles pass.',
      address: '22 Church Street',
      locality: 'Shanthala Nagar',
      city: 'Bengaluru',
      pin: '560001',
    })

    // 1. Citizen submits withdrawal request
    await page.goto(`/issues/${trackingId}`)
    const citizenReason = 'Thought it was fixed, but only temporary cones were placed.'
    await page.getByRole('button', { name: 'Request Withdrawal' }).click()
    await page.getByLabel('Reason for withdrawal').fill(citizenReason)
    await page.getByRole('button', { name: 'Confirm Request' }).click()
    await expect(page.locator('.citizen-withdrawal-pending')).toContainText(
      'Withdrawal Request Pending (Demo)'
    )

    // 2. Government sees pending request and citizen reason
    await page.goto('/login?role=government')
    await page.getByRole('button', { name: /Preview Government Dashboard/i }).click()
    await page.goto(`/government/issues/${trackingId}`)

    const govWithdrawalCard = page.getByRole('region', {
      name: 'Withdrawal Request Review',
    })
    await expect(govWithdrawalCard).toContainText('Pending Review')
    await expect(govWithdrawalCard).toContainText(citizenReason)

    // 3. Rejecting without remarks is blocked
    await govWithdrawalCard.getByRole('button', { name: 'Reject Withdrawal' }).click()
    await expect(govWithdrawalCard).toContainText(
      'Please provide a reason when rejecting a withdrawal request.'
    )

    // 4. Rejecting with remarks works & preserves original status + history
    const declineRemarks = 'Field inspection still required for safety sign-off.'
    await govWithdrawalCard.getByLabel(/Review Remarks/i).fill(declineRemarks)
    await govWithdrawalCard.getByRole('button', { name: 'Reject Withdrawal' }).click()

    await expect(govWithdrawalCard).toContainText('Rejected', { timeout: 5000 })
    await expect(govWithdrawalCard).toContainText('Priya Nair')
    await expect(govWithdrawalCard).toContainText(declineRemarks)
    // Duplicate review prevented: no actionable buttons remain
    await expect(
      govWithdrawalCard.getByRole('button', { name: /Approve Withdrawal|Reject Withdrawal/i })
    ).toHaveCount(0)

    // Original issue status remains Awaiting Review & previous activity preserved
    await expect(page.locator('.details-hero-card')).toContainText('Awaiting Review')
    const timeline = page.getByRole('region', { name: 'Official Activity Timeline' })
    await expect(timeline).toContainText('Issue submitted (Demo)')
    await expect(timeline).toContainText('Withdrawal requested (Demo)')
    await expect(timeline).toContainText('Withdrawal request declined (Demo)')

    // 7. Survives reload
    await page.reload()
    await expect(govWithdrawalCard).toContainText(declineRemarks)
    await expect(
      govWithdrawalCard.getByRole('button', { name: /Approve Withdrawal|Reject Withdrawal/i })
    ).toHaveCount(0)

    // 6. Syncs to Citizen Issue Details (declined, read-only, original status preserved)
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await page.goto(`/issues/${trackingId}`)

    await expect(page.locator('.details-hero-card')).toContainText('Awaiting Review')
    await expect(page.locator('.citizen-withdrawal-declined')).toContainText(
      'Withdrawal Request Declined'
    )
    await expect(page.locator('.citizen-withdrawal-declined')).toContainText(declineRemarks)
    await expect(page.getByRole('button', { name: 'Request Withdrawal' })).toHaveCount(0)
  })

  test('5-12. Approve withdrawal transitions to withdrawn, excludes from active/rejected/resolved & preserves normal triage', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    const trackingId = await submitCitizenIssue(page, {
      title: 'Fallen tree branch on Residency Road',
      category: 'Parks & Public Spaces',
      description: 'Large branch blocking half of the pedestrian walkway.',
      address: '55 Residency Road',
      locality: 'Ashok Nagar',
      city: 'Bengaluru',
      pin: '560025',
    })

    await page.goto(`/issues/${trackingId}`)
    await page.getByRole('button', { name: 'Request Withdrawal' }).click()
    await page.getByLabel('Reason for withdrawal').fill('Resident welfare team already cleared it.')
    await page.getByRole('button', { name: 'Confirm Request' }).click()
    await expect(page.locator('.citizen-withdrawal-pending')).toBeVisible()

    // Government checks initial workload & KPIs before approving
    await page.goto('/login?role=government')
    await page.getByRole('button', { name: /Preview Government Dashboard/i }).click()

    const kpiRegion = page.getByRole('region', { name: 'Municipality KPI statistics' })
    const initialResolved = Number(
      await kpiRegion
        .locator('article')
        .filter({ has: page.locator('.stat-label', { hasText: /^Resolved$/ }) })
        .locator('strong')
        .innerText()
    )

    const parksCard = page
      .getByRole('region', { name: 'Department Overview' })
      .locator('.dept-card', { hasText: 'Parks and Public Spaces' })
    const initialParksActive = Number(
      (await parksCard.innerText()).match(/(\d+)\s*active/i)[1]
    )

    // Approve withdrawal with confirmation
    await page.goto(`/government/issues/${trackingId}`)
    const govWithdrawalCard = page.getByRole('region', {
      name: 'Withdrawal Request Review',
    })
    await govWithdrawalCard.getByLabel(/Review Remarks/i).fill('Verified cleared; closing.')
    await govWithdrawalCard.getByRole('button', { name: 'Approve Withdrawal' }).click()
    await govWithdrawalCard.getByRole('button', { name: 'Confirm Approval' }).click()

    await expect(govWithdrawalCard).toContainText('Approved', { timeout: 5000 })
    await expect(page.locator('.details-hero-card')).toContainText('Withdrawn')
    // Triage panel locks terminal withdrawn status
    await expect(page.locator('#triage-status')).toBeDisabled()
    await expect(
      govWithdrawalCard.getByRole('button', { name: /Approve Withdrawal|Reject Withdrawal/i })
    ).toHaveCount(0)

    // Previous activity history preserved
    const govTimeline = page.getByRole('region', { name: 'Official Activity Timeline' })
    await expect(govTimeline).toContainText('Issue submitted (Demo)')
    await expect(govTimeline).toContainText('Withdrawal requested (Demo)')
    await expect(govTimeline).toContainText('Withdrawal approved (Demo)')

    // 9-10. Excluded from active workload, NOT counted as rejected or resolved
    await page.goto('/government/dashboard')
    const updatedParksActive = Number(
      (await parksCard.innerText()).match(/(\d+)\s*active/i)[1]
    )
    expect(updatedParksActive).toBe(initialParksActive - 1)
    await expect(
      kpiRegion
        .locator('article')
        .filter({ has: page.locator('.stat-label', { hasText: /^Resolved$/ }) })
        .locator('strong')
    ).toHaveText(String(initialResolved))
    await expect(
      kpiRegion
        .locator('article')
        .filter({ has: page.locator('.stat-label', { hasText: /^Withdrawn$/ }) })
        .locator('strong')
    ).toHaveText('1')
    await expect(
      kpiRegion
        .locator('article')
        .filter({ has: page.locator('.stat-label', { hasText: /^Rejected$/ }) })
    ).toHaveCount(0)

    // 12. Normal issue triage on CL-3104 remains unaffected
    await page.goto('/government/issues/CL-3104')
    await page.locator('#triage-status').selectOption('under_review')
    await page.getByRole('button', { name: /Save Triage Changes/i }).click()
    await expect(
      page.getByRole('region', { name: 'Official Activity Timeline' })
    ).toContainText('Under Review', { timeout: 5000 })

    // 6. Citizen Portal shows Withdrawn status & Withdrawal Approved (not generic lock)
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await page.goto(`/issues/${trackingId}`)

    await expect(page.locator('.details-hero-card')).toContainText('Withdrawn')
    await expect(page.locator('.citizen-withdrawal-approved')).toContainText('Withdrawal Approved')
    await expect(page.locator('.citizen-withdrawal-approved')).toContainText('Priya Nair')
    await expect(page.locator('.citizen-withdrawal-locked')).toHaveCount(0)
  })
})
