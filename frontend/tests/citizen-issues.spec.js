import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const SCREENSHOT_DIR = path.resolve('test-results/screenshots')

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
})

test.describe('CivicLens Citizen Issue Lifecycle & Demo Persistence QA', () => {
  test('1-9. Report issue -> My Issues -> Dashboard stats -> Issue Details comments, evidence, refresh persistence & withdrawal', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    // Initial Total Reports count is 9
    const totalCard = page.locator('.stat-card', { hasText: 'Total Reports' })
    await expect(totalCard.locator('.stat-value')).toHaveText('9')

    // 1. Submit a new citizen issue on /report
    await page.getByRole('link', { name: /Report a New Issue/i }).click()
    await expect(page).toHaveURL(/\/report$/)

    const uniqueTitle = 'Overflowing storm drain on MG Road'
    await page.getByLabel(/Issue Title/i).fill(uniqueTitle)
    await page.getByLabel(/Category/i).selectOption('Drainage & Water')
    await page
      .getByLabel(/Detailed Description/i)
      .fill('Storm drain near the junction is clogged with debris and flooding the sidewalk.')
    await page.getByLabel(/Street Address/i).fill('14 MG Road, Near Metro Gate')
    await page.getByLabel(/Area \/ Locality/i).fill('MG Road')
    await page.getByLabel(/City/i).fill('Bengaluru')
    await page.getByLabel(/PIN Code/i).fill('560001')

    await page.getByRole('button', { name: /Review Report/i }).click()
    await page.getByRole('button', { name: /Submit Issue/i }).click()
    await expect(
      page.getByRole('link', { name: /View My Issues/i })
    ).toBeVisible({
      timeout: 5000,
    })

    // 2. Verify it appears in My Issues immediately
    await page.getByRole('link', { name: /View My Issues/i }).click()
    await expect(page).toHaveURL(/\/issues$/)
    await expect(page.locator('.dashboard-content')).toContainText(uniqueTitle)
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'citizen-my-issues-updated.png'),
      animations: 'disabled',
    })

    // 3. Verify Dashboard statistics updated (9 -> 10)
    await page.goto('/dashboard')
    await expect(
      page.locator('.stat-card', { hasText: 'Total Reports' }).locator('.stat-value')
    ).toHaveText('10')

    // 4. Open the new issue's Issue Details
    await page.goto('/issues')
    const newRow = page.locator('tr', { hasText: uniqueTitle }).first()
    await newRow.getByRole('link', { name: /View Details/i }).click()
    await expect(page).toHaveURL(/\/issues\/DEMO-CL-\d+/)

    // 5. Follow-up comment: validate empty -> post valid comment
    await page.getByRole('button', { name: /Post Comment/i }).click()
    await expect(page.locator('.citizen-inline-error')).toContainText(
      'Please enter a follow-up comment'
    )

    const commentText = 'Water level rose after evening rain; urgent clearing needed.'
    await page.getByLabel('Add a follow-up note').fill(commentText)
    await page.getByRole('button', { name: /Post Comment/i }).click()
    await expect(page.locator('.citizen-comments-list')).toContainText(
      commentText
    )

    // 6. Attach additional evidence: reject invalid & >10MB, add 2 images, remove 1, submit 1
    const fileInput = page.getByLabel('Choose additional evidence photos')
    const pngBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    )

    await fileInput.setInputFiles([
      { name: 'bad.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') },
      {
        name: 'oversized.jpg',
        mimeType: 'image/jpeg',
        buffer: Buffer.alloc(10 * 1024 * 1024 + 512),
      },
    ])
    await expect(page.locator('.citizen-inline-error')).toContainText('bad.pdf')
    await expect(page.locator('.citizen-inline-error')).toContainText(
      '10 MB size limit'
    )

    await fileInput.setInputFiles([
      { name: 'drain-1.png', mimeType: 'image/png', buffer: pngBuffer },
      { name: 'drain-2.png', mimeType: 'image/png', buffer: pngBuffer },
    ])
    await expect(
      page.locator('.citizen-pending-evidence-list')
    ).toContainText('drain-1.png')
    await page.getByRole('button', { name: 'Remove drain-2.png' }).click()
    await expect(
      page.locator('.citizen-pending-evidence-list')
    ).not.toContainText('drain-2.png')

    await page
      .getByRole('button', { name: /Attach Additional Evidence/i })
      .click()
    await expect(page.locator('.citizen-submitted-evidence')).toContainText(
      'drain-1.png'
    )

    // 7. Request withdrawal with confirmation & reason
    await page.getByRole('button', { name: 'Request Withdrawal' }).click()
    await page.getByRole('button', { name: 'Confirm Request' }).click()
    await expect(page.locator('.citizen-withdrawal-card')).toContainText(
      'Please provide a reason'
    )

    await page
      .getByLabel('Reason for withdrawal')
      .fill('Municipal crew already cleared the drain this morning.')
    await page.getByRole('button', { name: 'Confirm Request' }).click()
    await expect(page.locator('.citizen-withdrawal-pending')).toContainText(
      'Withdrawal Request Pending (Demo)'
    )

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'citizen-issue-details-followup.png'),
      animations: 'disabled',
    })

    // 8. Refresh page and verify persistence of issue, comment, evidence metadata & withdrawal request
    await page.reload()
    await expect(page.locator('.citizen-comments-list')).toContainText(
      commentText
    )
    await expect(page.locator('.citizen-submitted-evidence')).toContainText(
      'drain-1.png'
    )
    await expect(page.locator('.citizen-withdrawal-pending')).toContainText(
      'Withdrawal Request Pending (Demo)'
    )
  })

  test('10-11. Resolved/rejected issues cannot be withdrawn & Government Portal stays unaffected', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()

    // Resolved issue CL-2035
    await page.goto('/issues/CL-2035')
    await expect(page.locator('.citizen-withdrawal-locked')).toContainText(
      'Withdrawal is not available for resolved reports.'
    )
    await expect(
      page.getByRole('button', { name: 'Request Withdrawal' })
    ).toHaveCount(0)

    // Rejected issue CL-1998
    await page.goto('/issues/CL-1998')
    await expect(page.locator('.citizen-withdrawal-locked')).toContainText(
      'Withdrawal is not available for rejected reports.'
    )

    // Government Portal remains unaffected
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)
    await expect(
      page.getByRole('heading', { name: /Good morning, Priya Nair/i })
    ).toBeVisible()
  })

  test('12. Cross-portal sync: Citizen submission appears in Government All Issues & Government triage updates reflect in Citizen Portal', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    // Submit a new citizen issue
    await page.getByRole('link', { name: /Report a New Issue/i }).click()
    await expect(page).toHaveURL(/\/report$/)

    const syncTitle = 'Broken water main near Indiranagar 100ft Road'
    await page.getByLabel(/Issue Title/i).fill(syncTitle)
    await page.getByLabel(/Category/i).selectOption('Drainage & Water')
    await page
      .getByLabel(/Detailed Description/i)
      .fill('Pressurized water leak flooding the eastbound lane near the metro pillar.')
    await page.getByLabel(/Street Address/i).fill('100 Feet Road, Indiranagar')
    await page.getByLabel(/Area \/ Locality/i).fill('Indiranagar')
    await page.getByLabel(/City/i).fill('Bengaluru')
    await page.getByLabel(/PIN Code/i).fill('560038')

    await page.getByRole('button', { name: /Review Report/i }).click()
    await page.getByRole('button', { name: /Submit Issue/i }).click()
    const confirmationRegion = page.getByRole('region', {
      name: /Report Ready — Confirmation/i,
    })
    await expect(confirmationRegion).toBeVisible({ timeout: 5000 })

    const trackingText = await confirmationRegion.innerText()
    const trackingMatch = trackingText.match(/DEMO-CL-\d+/)
    expect(trackingMatch).not.toBeNull()
    const trackingId = trackingMatch[0]

    // Verify canonical demo storage is populated with normalized schema
    const canonicalStored = await page.evaluate(() =>
      window.sessionStorage.getItem('civiclens_demo_canonical_issues_v1')
    )
    expect(canonicalStored).toContain(trackingId)
    const parsedStored = JSON.parse(canonicalStored)
    const createdRecord = parsedStored.find((i) => i.id === trackingId)
    expect(createdRecord.priority).toBe('medium')
    expect(createdRecord.assignedOfficial).toBe('')
    expect(createdRecord.municipalityName).toBe('Metro Central Municipality')

    // Add citizen comment & extraEvidence before government review
    await page.goto(`/issues/${trackingId}`)
    const citizenComment = 'Leak is expanding toward the bus stop.'
    await page.getByLabel('Add a follow-up note').fill(citizenComment)
    await page.getByRole('button', { name: /Post Comment/i }).click()
    await expect(page.locator('.citizen-comments-list')).toContainText(
      citizenComment
    )

    const pngBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    )
    await page
      .getByLabel('Choose additional evidence photos')
      .setInputFiles([
        { name: 'drain-extra.png', mimeType: 'image/png', buffer: pngBuffer },
      ])
    await page
      .getByRole('button', { name: /Attach Additional Evidence/i })
      .click()
    await expect(page.locator('.citizen-submitted-evidence')).toContainText(
      'drain-extra.png'
    )

    // Switch to Government Portal and verify Dashboard stats increased (12 -> 13)
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)
    await expect(
      page
        .getByRole('region', { name: 'Municipality KPI statistics' })
        .locator('article', { hasText: 'Total Issues' })
        .locator('strong')
    ).toHaveText('13')

    // Go to Government All Issues: verify no duplicate Medium priority, priority filter & sorting work
    await page.goto('/government/issues')
    await expect(page).toHaveURL(/\/government\/issues$/)

    const prioritySelect = page.getByLabel('Priority')
    const mediumOptionCount = await prioritySelect
      .locator('option', { hasText: 'Medium' })
      .count()
    expect(mediumOptionCount).toBe(1)

    await prioritySelect.selectOption('medium')
    await page.getByLabel('Sort by').selectOption('highest_priority')
    const govSearch = page.getByLabel(/Search by issue title, tracking ID/i)
    await govSearch.fill(trackingId)
    const govTable = page.locator('table').first()
    await expect(govTable).toContainText(trackingId)
    await expect(govTable).toContainText(syncTitle)

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'gov-synced-citizen-issue.png'),
      animations: 'disabled',
    })

    // Open Government Issue Details for the citizen-submitted issue
    await govTable
      .locator('tr', { hasText: trackingId })
      .getByRole('link', { name: /View/i })
      .click()
    await expect(page).toHaveURL(new RegExp(`/government/issues/${trackingId}$`))
    await expect(page.getByRole('heading', { name: syncTitle })).toBeVisible()
    await expect(page.getByRole('main')).toContainText(
      'Metro Central Municipality'
    )
    await expect(page.locator('#triage-priority')).toHaveValue('medium')
    await expect(page.locator('#triage-official')).toHaveValue('')

    // Verify additional citizen evidence metadata & preview-unavailable state after full navigation
    const govEvidence = page.getByRole('region', {
      name: 'Evidence & Attachments',
    })
    await expect(govEvidence).toContainText('drain-extra.png')
    await expect(govEvidence).toContainText('Preview unavailable after refresh')

    // Triage the issue: change status to Assigned, Priority to High, assign official & add remark
    await page.locator('#triage-status').selectOption('assigned')
    await page.locator('#triage-priority').selectOption('high')
    await page.locator('#triage-department').selectOption('Water and Drainage')
    await page.locator('#triage-official').selectOption('M. Rao')
    const officialRemark =
      'Dispatched emergency valve shutoff crew to Indiranagar 100ft Road.'
    await page.locator('#triage-remarks').fill(officialRemark)
    await page.getByRole('button', { name: /Save Triage Changes/i }).click()

    const govTimeline = page.getByRole('region', {
      name: 'Official Activity Timeline',
    })
    await expect(govTimeline).toContainText(officialRemark, { timeout: 5000 })

    // Verify chronological ordering: Issue submitted -> Citizen comment -> Government update
    const govTimelineText = await govTimeline.innerText()
    const idxSubmit = govTimelineText.indexOf('Issue submitted (Demo)')
    const idxComment = govTimelineText.indexOf(citizenComment)
    const idxOfficial = govTimelineText.indexOf(officialRemark)
    expect(idxSubmit).toBeGreaterThan(-1)
    expect(idxComment).toBeGreaterThan(idxSubmit)
    expect(idxOfficial).toBeGreaterThan(idxComment)

    // Verify existing government mock issue CL-3104 remains intact
    await page.goto('/government/issues/CL-3104')
    await expect(page.getByRole('main')).toContainText('CL-3104')

    // Return to Citizen Portal and verify government updates are reflected
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    // Citizen My Issues: Assigned issue appears under In Progress filter & Rejected pill works
    await page.goto('/issues')
    await page.getByRole('button', { name: /In Progress/i }).click()
    const citizenRow = page.locator('tr', { hasText: trackingId }).first()
    await expect(citizenRow).toContainText('Assigned')

    await page.getByRole('button', { name: /Rejected/i }).click()
    await expect(page.locator('table').first()).toContainText('CL-1998')

    await page.getByRole('button', { name: /All/i }).first().click()
    await page
      .locator('tr', { hasText: trackingId })
      .first()
      .getByRole('link', { name: /View Details/i })
      .click()
    await expect(page).toHaveURL(new RegExp(`/issues/${trackingId}$`))

    await expect(page.getByRole('main')).toContainText('Assigned')
    await expect(page.getByRole('main')).toContainText('Water and Drainage')
    await expect(page.getByRole('main')).toContainText(officialRemark)
    // Citizens must NOT see government triage controls
    await expect(page.locator('#triage-status')).toHaveCount(0)

    await page.waitForTimeout(300)
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'citizen-gov-synced-details.png'),
      animations: 'disabled',
    })

    // Reload and verify persistence across refresh (including evidence metadata fallback)
    await page.reload()
    await expect(page.getByRole('main')).toContainText('Assigned')
    await expect(page.getByRole('main')).toContainText(officialRemark)
    await expect(page.locator('.citizen-submitted-evidence')).toContainText(
      'drain-extra.png'
    )
  })

  test('13. Government rejection reflects in Citizen Issue Details, Rejected filter & locks withdrawal', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()

    await page.goto('/report')
    const rejectTitle = 'Duplicate park bench request at Cubbon Gate'
    await page.getByLabel(/Issue Title/i).fill(rejectTitle)
    await page.getByLabel(/Category/i).selectOption('Parks & Public Spaces')
    await page
      .getByLabel(/Detailed Description/i)
      .fill('Bench near north gate needs repainting.')
    await page.getByLabel(/Street Address/i).fill('Cubbon Park North Gate')
    await page.getByLabel(/Area \/ Locality/i).fill('Shivajinagar')
    await page.getByLabel(/City/i).fill('Bengaluru')
    await page.getByLabel(/PIN Code/i).fill('560001')

    await page.getByRole('button', { name: /Review Report/i }).click()
    await page.getByRole('button', { name: /Submit Issue/i }).click()
    const confirmationRegion = page.getByRole('region', {
      name: /Report Ready — Confirmation/i,
    })
    await expect(confirmationRegion).toBeVisible({ timeout: 5000 })
    const trackingId = (await confirmationRegion.innerText()).match(
      /DEMO-CL-\d+/
    )[0]

    // Reject in Government Portal
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await page.goto(`/government/issues/${trackingId}`)
    await page.locator('#triage-status').selectOption('rejected')
    const rejectReason = 'Duplicate of an already scheduled maintenance order.'
    await page.locator('#triage-remarks').fill(rejectReason)
    await page.getByRole('button', { name: /Save Triage Changes/i }).click()
    await expect(
      page.getByRole('region', { name: 'Official Activity Timeline' })
    ).toContainText(rejectReason, { timeout: 5000 })

    // Verify in Citizen Portal Rejected filter & Issue Details
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await page.goto('/issues')
    await page.getByRole('button', { name: /Rejected/i }).click()
    const rejectedRow = page.locator('tr', { hasText: trackingId }).first()
    await expect(rejectedRow).toContainText('Rejected')
    await rejectedRow.getByRole('link', { name: /View Details/i }).click()

    await expect(page.getByRole('main')).toContainText('Rejected')
    await expect(page.getByRole('main')).toContainText(rejectReason)
    await expect(page.locator('.citizen-withdrawal-locked')).toContainText(
      'Withdrawal is not available for rejected reports.'
    )
    await expect(
      page.getByRole('button', { name: 'Request Withdrawal' })
    ).toHaveCount(0)
  })
})
