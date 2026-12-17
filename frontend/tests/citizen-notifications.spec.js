import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const SCREENSHOT_DIR = path.resolve('test-results/screenshots')

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
})

test.describe('CivicLens Citizen Notifications Center QA', () => {
  test('1. Protected route rejects unauthenticated & government sessions', async ({
    page,
  }) => {
    await page.goto('/notifications')
    await expect(page).toHaveURL(/\/$/)

    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)

    await page.goto('/notifications')
    await expect(page).toHaveURL(/\/$/)
  })

  test('2. Sidebar & Header sync, All/Unread/Read filters, mark read, delete, reload persistence, click-to-issue & storage isolation', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    // Header initially shows 3 unread notifications
    await expect(
      page.getByRole('button', { name: 'Notifications (3 unread)' })
    ).toBeVisible()

    // Navigate via Header popover "View all notifications"
    await page
      .getByRole('button', { name: 'Notifications (3 unread)' })
      .click()
    await page.getByRole('link', { name: 'View all notifications' }).click()
    await expect(page).toHaveURL(/\/notifications$/)

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'citizen-notifications-light.png'),
      animations: 'disabled',
    })

    // Verify All (5), Unread (3), Read (2) filter counts
    const filterGroup = page.getByRole('group', {
      name: 'Filter notifications by read status',
    })
    await expect(filterGroup.getByRole('button', { name: /^All\b/ })).toContainText('5')
    await expect(filterGroup.getByRole('button', { name: /^Unread\b/ })).toContainText('3')
    await expect(filterGroup.getByRole('button', { name: /^Read\b/ })).toContainText('2')

    // Mark individual notification ("Department Assigned") as read -> Header syncs to 2 unread
    await page
      .getByRole('button', { name: 'Mark "Department Assigned" as read' })
      .click()
    await expect(
      page.getByRole('button', { name: 'Notifications (2 unread)' })
    ).toBeVisible()
    await expect(filterGroup.getByRole('button', { name: /^Unread\b/ })).toContainText('2')
    await expect(filterGroup.getByRole('button', { name: /^Read\b/ })).toContainText('3')

    // Delete individual notification ("Official Review Remark")
    await page
      .getByRole('button', { name: 'Delete "Official Review Remark"' })
      .click()
    await expect(
      page.locator('.notifications-page-list')
    ).not.toContainText('Official Review Remark')
    await expect(filterGroup.getByRole('button', { name: /^All\b/ })).toContainText('4')
    await expect(
      page.getByRole('button', { name: 'Notifications (1 unread)' })
    ).toBeVisible()

    // Verify Unread & Read filter views
    await filterGroup.getByRole('button', { name: /^Unread\b/ }).click()
    await expect(page.locator('.notification-center-item')).toHaveCount(1)
    await expect(page.locator('.notifications-page-list')).toContainText(
      'Status Updated to In Progress'
    )

    await filterGroup.getByRole('button', { name: /^Read\b/ }).click()
    await expect(page.locator('.notification-center-item')).toHaveCount(3)

    // Reload and verify persistence + storage isolation
    await page.reload()
    await expect(
      page.locator('.notifications-page-list')
    ).not.toContainText('Official Review Remark')
    await expect(
      page.getByRole('button', { name: 'Notifications (1 unread)' })
    ).toBeVisible()

    const storageCheck = await page.evaluate(() => ({
      notifications: window.sessionStorage.getItem(
        'civiclens_demo_citizen_notifications_v1'
      ),
      session: window.sessionStorage.getItem('civiclens_session'),
      previewRole: window.sessionStorage.getItem('civiclens_dev_preview_role'),
    }))
    expect(storageCheck.notifications).toContain('CL-2048')
    expect(storageCheck.session).toBeNull()
    expect(storageCheck.previewRole).toBe('citizen')

    // Click notification for CL-2048 -> marks read & navigates to /issues/CL-2048
    await page
      .getByRole('button', { name: /Status Updated to In Progress.*CL-2048/i })
      .click()
    await expect(page).toHaveURL(/\/issues\/CL-2048$/)
    await expect(
      page.getByRole('button', { name: 'Notifications (no unread)' })
    ).toBeVisible()

    // Navigate back via Sidebar Notifications link
    await page.getByRole('link', { name: 'Notifications', exact: true }).click()
    await expect(page).toHaveURL(/\/notifications$/)
    await expect(
      page.getByRole('button', { name: 'Mark all as read' })
    ).toBeDisabled()
  })

  test('3. Mark all as read preserves history, In-app muted setting works, Dark theme & responsive viewports have zero overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await page.goto('/notifications')

    // Mark all as read preserves all 5 items
    await page.getByRole('button', { name: 'Mark all as read' }).click()
    await expect(
      page.getByRole('button', { name: 'Notifications (no unread)' })
    ).toBeVisible()
    await expect(page.locator('.notification-center-item')).toHaveCount(5)

    // Enable Dark Mode and mute In-app notifications in Settings
    await page.goto('/settings')
    await page.getByLabel(/In-app notifications/i).uncheck()
    await page.getByText('Dark Mode', { exact: true }).click()
    await page.getByRole('button', { name: /Save Changes/i }).click()
    await expect(
      page.getByText(/Demo settings saved locally in this session/i)
    ).toBeVisible({ timeout: 5000 })

    await page.goto('/notifications')
    await expect(
      page.getByText(/In-app header alerts are currently muted/i)
    ).toBeVisible()
    await expect(page.locator('.dashboard-shell')).toHaveAttribute(
      'data-citizen-theme',
      'dark'
    )

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'citizen-notifications-dark.png'),
      animations: 'disabled',
    })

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
