import { expect, test } from '@playwright/test'

test.describe('CivicLens Government Task 03.1 — Notifications Center QA', () => {
  test('1. Unauthenticated & Citizen preview sessions cannot access /government/notifications', async ({
    page,
  }) => {
    await page.goto('/government/notifications')
    await expect(page).toHaveURL(/\/$/)

    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    await page.goto('/government/notifications')
    await expect(page).toHaveURL(/\/$/)
  })

  test('2-11. Sidebar & Header sync, All/Unread/Read filters, mark read, delete, reload persistence, click-to-issue & storage isolation', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)

    // Initial unread count is 3
    await expect(
      page.getByRole('button', { name: 'Notifications (3 unread)' })
    ).toBeVisible()

    // Navigate via Header popover "View all notifications"
    await page
      .getByRole('button', { name: 'Notifications (3 unread)' })
      .click()
    await page.getByRole('link', { name: 'View all notifications' }).click()
    await expect(page).toHaveURL(/\/government\/notifications$/)
    await expect(
      page.getByRole('link', { name: 'Notifications', exact: true })
    ).toHaveClass(/active/)

    // Verify All (5), Unread (3), Read (2) filters & counts
    const filterGroup = page.getByRole('group', {
      name: 'Filter municipal notifications by read status',
    })
    await expect(
      filterGroup.getByRole('button', { name: /^All\b/ })
    ).toContainText('5')
    await expect(
      filterGroup.getByRole('button', { name: /^Unread\b/ })
    ).toContainText('3')
    await expect(
      filterGroup.getByRole('button', { name: /^Read\b/ })
    ).toContainText('2')

    // Mark one notification (gn-2) as read -> Header syncs to 2 unread
    await page
      .getByRole('button', { name: 'Mark notification gn-2 as read' })
      .click()
    await expect(
      page.getByRole('button', { name: 'Notifications (2 unread)' })
    ).toBeVisible()
    await expect(
      filterGroup.getByRole('button', { name: /^Unread\b/ })
    ).toContainText('2')
    await expect(
      filterGroup.getByRole('button', { name: /^Read\b/ })
    ).toContainText('3')

    // Delete notification gn-3
    await page.getByRole('button', { name: 'Delete notification gn-3' }).click()
    await expect(page.locator('.notifications-page-list')).not.toContainText(
      'CL-3091'
    )
    await expect(
      page.getByRole('button', { name: 'Notifications (1 unread)' })
    ).toBeVisible()

    // Filter Unread & Read
    await filterGroup.getByRole('button', { name: /^Unread\b/ }).click()
    await expect(page.locator('.notification-center-item')).toHaveCount(1)
    await filterGroup.getByRole('button', { name: /^Read\b/ }).click()
    await expect(page.locator('.notification-center-item')).toHaveCount(3)

    // Reload and verify persistence + storage separation from Citizen storage
    await page.reload()
    await expect(
      page.getByRole('button', { name: 'Notifications (1 unread)' })
    ).toBeVisible()
    await expect(page.locator('.notifications-page-list')).not.toContainText(
      'CL-3091'
    )

    const storageCheck = await page.evaluate(() => ({
      gov: window.sessionStorage.getItem(
        'civiclens_demo_gov_notifications_v1'
      ),
      citizen: window.sessionStorage.getItem(
        'civiclens_demo_citizen_notifications_v1'
      ),
    }))
    expect(storageCheck.gov).toContain('CL-3104')
    expect(storageCheck.citizen).toBeNull()

    // Notification without issueId (gn-4) does NOT navigate
    await page.getByText('Weekly municipal SLA summary is ready for review.').click()
    await expect(page).toHaveURL(/\/government\/notifications$/)

    // Clicking valid notification (CL-3104) marks it read & opens /government/issues/CL-3104
    await page
      .getByRole('button', { name: /CL-3104/i })
      .click()
    await expect(page).toHaveURL(/\/government\/issues\/CL-3104$/)
    await expect(
      page.getByRole('button', { name: 'Notifications (no unread)' })
    ).toBeVisible()
  })

  test('6, 12 & 13. Mark all read, empty states & responsive layout at 1440px, 768px and 390px', async ({
    page,
  }) => {
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await page.getByRole('link', { name: 'Notifications', exact: true }).click()
    await expect(page).toHaveURL(/\/government\/notifications$/)

    // Mark all notifications as read -> Unread filter shows empty state
    await page.getByRole('button', { name: 'Mark all as read' }).click()
    await expect(
      page.getByRole('button', { name: 'Notifications (no unread)' })
    ).toBeVisible()

    const filterGroup = page.getByRole('group', {
      name: 'Filter municipal notifications by read status',
    })
    await filterGroup.getByRole('button', { name: /^Unread\b/ }).click()
    await expect(page.getByText('No unread notifications')).toBeVisible()
    await page.getByRole('button', { name: 'Show all notifications' }).click()
    await expect(page.locator('.notification-center-item')).toHaveCount(5)

    // Delete all notifications -> All empty state
    for (const id of ['gn-1', 'gn-2', 'gn-3', 'gn-4', 'gn-5']) {
      await page.getByRole('button', { name: `Delete notification ${id}` }).click()
    }
    await expect(page.getByText('No municipal notifications')).toBeVisible()

    // Responsive overflow check at 1440, 768, 390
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
