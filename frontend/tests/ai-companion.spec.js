import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const SCREENSHOT_DIR = path.resolve('test-results/screenshots')

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
})

test.describe('CivicLens Hybrid 3D AI Companion QA', () => {
  test('1. Hidden on public, login, registration, terms, and privacy routes', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    for (const route of ['/', '/login', '/register', '/terms', '/privacy']) {
      await page.goto(route)
      await expect(page.locator('.ai-companion-root')).toHaveCount(0)
    }
  })

  test('2. Citizen portal: closed idle_float, wake_up -> greeting, responding, thinking, error/retry, sleep, and close', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    const companion = page.locator('.ai-companion-root')
    await expect(companion).toBeVisible()
    await expect(companion).toHaveAttribute('data-ai-companion-role', 'citizen')
    await expect(companion).toHaveAttribute('data-companion-state', 'idle_float')

    // Single persistent stage in closed peeking launcher
    await expect(companion.locator('.ai-companion-stage')).toHaveCount(1)
    await expect(companion.locator('.ai-companion-stage')).toHaveClass(
      /is-in-launcher/
    )

    const launcherBtn = page.getByRole('button', {
      name: /Open CivicLens Assistant/i,
    })
    await expect(launcherBtn).toBeVisible()
    await expect(
      companion.locator('[data-renderer="three-glb"]')
    ).toBeVisible({ timeout: 10000 })
    await expect(
      companion.locator('[data-renderer="three-glb"]')
    ).toHaveAttribute('data-active-clip', 'IDLE_FLOAT')
    await expect(companion.locator('.ai-companion-three-host canvas')).toBeVisible()

    // Closed launcher must be 100% inside viewport (no bottom or right clipping)
    const closedStageBox = await companion
      .locator('.ai-companion-stage')
      .boundingBox()
    expect(closedStageBox).not.toBeNull()
    expect(closedStageBox.y).toBeGreaterThanOrEqual(0)
    expect(closedStageBox.y + closedStageBox.height).toBeLessThanOrEqual(900)
    expect(closedStageBox.x + closedStageBox.width).toBeLessThanOrEqual(1440)

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'ai-citizen-launcher.png'),
      animations: 'disabled',
    })

    // Click launcher -> wake_up transition -> greeting mid-animation screenshot
    await launcherBtn.click()
    await expect(companion).toHaveAttribute('data-companion-state', 'wake_up')
    await expect(companion.locator('.ai-companion-stage')).toHaveClass(
      /is-behind-chat/
    )
    await expect(
      companion.locator('[data-renderer="three-glb"]')
    ).toHaveAttribute('data-active-clip', 'GREETING_WAVE')
    // Check multiple animation frames during GREETING_WAVE remain inside viewport
    for (const ms of [120, 260]) {
      await page.waitForTimeout(ms)
      const frameStageBox = await companion
        .locator('.ai-companion-stage')
        .boundingBox()
      expect(frameStageBox).not.toBeNull()
      expect(frameStageBox.y).toBeGreaterThanOrEqual(0)
      expect(frameStageBox.x + frameStageBox.width).toBeLessThanOrEqual(1440)
    }
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'ai-citizen-greeting-live.png'),
      animations: 'disabled',
    })
    await expect(companion).toHaveAttribute(
      'data-companion-state',
      'greeting',
      { timeout: 1500 }
    )

    const dialog = page.getByRole('dialog', { name: /CivicLens Assistant/i })
    await expect(dialog).toBeVisible()

    // Verify robot stage is behind dialog, right of midpoint, inside viewport, and not overlapping title/close
    const stageBox = await companion.locator('.ai-companion-stage').boundingBox()
    const dialogBox = await dialog.boundingBox()
    const titleBox = await dialog.locator('#ai-companion-dialog-title').boundingBox()
    const closeBox = await dialog
      .getByRole('button', { name: /Close CivicLens Assistant/i })
      .boundingBox()
    expect(stageBox).not.toBeNull()
    expect(dialogBox).not.toBeNull()
    expect(titleBox).not.toBeNull()
    expect(closeBox).not.toBeNull()
    expect(stageBox.y).toBeGreaterThanOrEqual(0)
    expect(stageBox.y).toBeLessThan(dialogBox.y)
    expect(stageBox.x + stageBox.width / 2).toBeGreaterThan(
      dialogBox.x + dialogBox.width / 2
    )
    expect(stageBox.x + stageBox.width).toBeLessThanOrEqual(1440)
    // Title sits strictly to the left of the robot stage, and close button sits below robot's visible top
    expect(titleBox.x + titleBox.width).toBeLessThan(stageBox.x)
    expect(closeBox.y).toBeGreaterThan(stageBox.y)
    await expect(dialog).toContainText('Citizen Assistant')
    await expect(dialog).toContainText(
      "Hi! I'm your CivicLens Assistant. How can I help improve your community today?"
    )

    // Citizen prompts visible; government prompts absent
    await expect(
      dialog.getByRole('button', { name: 'How do I report an issue?' })
    ).toBeVisible()
    await expect(
      dialog.getByRole('button', { name: 'Summarize the current issue workload.' })
    ).toHaveCount(0)

    // Typing triggers responding state; Enter submits -> thinking -> error + Retry
    const input = dialog.getByLabel('Message CivicLens Assistant')
    await input.fill('How do I report')
    await expect(companion).toHaveAttribute('data-companion-state', 'responding')
    await input.press('Shift+Enter')
    await input.type('a streetlight outage?')
    await input.press('Enter')

    await expect(companion).toHaveAttribute('data-companion-state', 'thinking')
    await expect(
      dialog.getByRole('status', { name: /CivicLens Assistant is thinking/i })
    ).toBeVisible()
    await expect(dialog.getByRole('alert')).toContainText('Assistant Unavailable')
    await expect(companion).toHaveAttribute('data-companion-state', 'error')
    await expect(dialog.getByRole('button', { name: /Retry/i })).toBeVisible()

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'ai-citizen-chat.png'),
      animations: 'disabled',
    })

    // Minimize -> restore -> Escape closes & returns robot to launcher
    await dialog
      .getByRole('button', { name: /Minimize CivicLens Assistant/i })
      .click()
    await expect(dialog).toHaveCount(0)
    await expect(companion.locator('.ai-companion-stage')).toHaveClass(
      /is-in-launcher/
    )

    await page
      .getByRole('button', { name: /Restore CivicLens Assistant/i })
      .click()
    await expect(dialog).toBeVisible()
    await expect(companion.locator('.ai-companion-stage')).toHaveClass(
      /is-behind-chat/
    )

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(companion.locator('.ai-companion-stage')).toHaveClass(
      /is-in-launcher/
    )
    await expect(
      page.getByRole('button', { name: /Open CivicLens Assistant/i })
    ).toBeFocused()

    // Also verify live 3D GLB on Citizen Issue Details (/issues/CL-2035)
    await page.goto('/issues/CL-2035')
    await expect(
      page.locator('.ai-companion-root [data-renderer="three-glb"]')
    ).toBeVisible({ timeout: 10000 })
  })

  test('3. Government portal: role-aware prompts, portal navigation, and screenshots', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=government')
    await page
      .getByRole('button', { name: /Preview Government Dashboard/i })
      .click()
    await expect(page).toHaveURL(/\/government\/dashboard$/)

    const companion = page.locator('.ai-companion-root')
    await expect(companion).toBeVisible()
    await expect(companion).toHaveAttribute(
      'data-ai-companion-role',
      'government'
    )
    await expect(
      companion.locator('[data-renderer="three-glb"]')
    ).toBeVisible({ timeout: 10000 })

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'ai-gov-launcher.png'),
      animations: 'disabled',
    })

    await page.getByRole('button', { name: /Open CivicLens Assistant/i }).click()
    const dialog = page.getByRole('dialog', { name: /CivicLens Assistant/i })
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('Municipal AI Companion')
    await expect(dialog).toContainText(
      "Welcome! I'm your CivicLens Assistant. I can help you understand issue workflows and municipal operations."
    )

    await expect(
      dialog.getByRole('button', { name: 'Summarize the current issue workload.' })
    ).toBeVisible()
    await expect(
      dialog.getByRole('button', { name: 'How do I report an issue?' })
    ).toHaveCount(0)

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'ai-gov-chat.png'),
      animations: 'disabled',
    })

    await dialog.getByRole('button', { name: /Close CivicLens Assistant/i }).click()
    await page.goto('/government/analytics')
    await expect(page.locator('.ai-companion-root')).toHaveCount(1)
  })

  test('4. Responsive viewports (1440, 1280, 768, 390) & mobile fallback renderer', async ({
    page,
  }) => {
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    for (const vp of [
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
      { width: 1024, height: 768 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
      { width: 360, height: 800 },
    ]) {
      await page.setViewportSize(vp)
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      )
      expect(overflow).toBe(false)
    }

    await page.setViewportSize({ width: 390, height: 844 })
    await expect(
      page.locator('.ai-companion-root [data-renderer="fallback"]')
    ).toHaveAttribute('data-fallback-reason', 'fallback-mobile')

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'ai-mobile-launcher.png'),
      animations: 'disabled',
    })

    await page.getByRole('button', { name: /Open CivicLens Assistant/i }).click()
    const dialog = page.getByRole('dialog', { name: /CivicLens Assistant/i })
    await expect(dialog).toBeVisible()
    const box = await dialog.boundingBox()
    expect(box).not.toBeNull()
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(390)

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'ai-mobile-chat.png'),
      animations: 'disabled',
    })
  })

  test('5. Reduced-motion uses simplified fallback renderer', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      reducedMotion: 'reduce',
      viewport: { width: 1440, height: 900 },
    })
    const page = await context.newPage()
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    await expect(
      page.locator('.ai-companion-root [data-renderer="fallback"]')
    ).toHaveAttribute('data-fallback-reason', 'fallback-reduced-motion')

    await context.close()
  })

  test('6. GLB model load failure automatically triggers fallback renderer', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=citizen')
    await page.evaluate(() => {
      sessionStorage.setItem(
        'civiclens_test_glb_url',
        '/models/nonexistent-robot.glb'
      )
    })
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    await expect(
      page.locator('.ai-companion-root [data-renderer="fallback"]')
    ).toHaveAttribute('data-fallback-reason', 'fallback-error', {
      timeout: 10000,
    })

    // Chat remains fully functional when 3D scene fails
    await page.getByRole('button', { name: /Open CivicLens Assistant/i }).click()
    await expect(
      page.getByRole('dialog', { name: /CivicLens Assistant/i })
    ).toBeVisible()
  })

  test('7. Attachments: image preview, PDF card, invalid type, >10 MB rejection, remove, and send', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await page.getByRole('button', { name: /Open CivicLens Assistant/i }).click()

    const dialog = page.getByRole('dialog', { name: /CivicLens Assistant/i })
    const fileInput = dialog.getByLabel('Choose images or PDF documents')

    // 1x1 valid PNG bytes
    const pngBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    )
    const pdfBuffer = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n')

    // Upload invalid type & oversized file -> expect validation warnings
    await fileInput.setInputFiles([
      { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('bad') },
      {
        name: 'huge.jpg',
        mimeType: 'image/jpeg',
        buffer: Buffer.alloc(10 * 1024 * 1024 + 1024),
      },
    ])
    await expect(dialog.locator('.ai-composer-alert')).toContainText(
      'notes.txt'
    )
    await expect(dialog.locator('.ai-composer-alert')).toContainText(
      '10 MB limit'
    )

    // Upload valid PNG + PDF
    await fileInput.setInputFiles([
      { name: 'pothole.png', mimeType: 'image/png', buffer: pngBuffer },
      { name: 'complaint.pdf', mimeType: 'application/pdf', buffer: pdfBuffer },
    ])
    await expect(dialog.locator('.ai-attachment-thumb')).toBeVisible()
    await expect(dialog.locator('.ai-attachment-preview-strip')).toContainText(
      'pothole.png'
    )
    await expect(dialog.locator('.ai-attachment-preview-strip')).toContainText(
      'complaint.pdf'
    )

    // Remove PDF before sending
    await dialog.getByRole('button', { name: 'Remove complaint.pdf' }).click()
    await expect(dialog.locator('.ai-attachment-preview-strip')).not.toContainText(
      'complaint.pdf'
    )

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'ai-citizen-attachments.png'),
      animations: 'disabled',
    })

    // Send with image attachment
    await dialog.getByLabel('Message CivicLens Assistant').fill('Check this photo')
    await dialog.getByRole('button', { name: 'Send message' }).click()
    await expect(dialog.locator('.ai-sent-image-thumb')).toBeVisible()
    await expect(dialog.locator('.ai-sent-attachments')).toContainText(
      'pothole.png'
    )
  })

  test('8. Language switching, sessionStorage persistence on refresh, and Clear Conversation', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await page.getByRole('button', { name: /Open CivicLens Assistant/i }).click()

    const dialog = page.getByRole('dialog', { name: /CivicLens Assistant/i })
    const langSelect = dialog.getByLabel('Select assistant language')
    await expect(langSelect).toHaveValue('en')

    await langSelect.selectOption('hi')
    await expect(langSelect).toHaveValue('hi')

    // Send message so history persists across reload
    await dialog.getByLabel('Message CivicLens Assistant').fill('Track my issue')
    await dialog.getByRole('button', { name: 'Send message' }).click()
    await expect(dialog.getByRole('alert')).toContainText('Assistant Unavailable')

    // Reload page and reopen assistant -> language & message restored
    await page.reload()
    await page.getByRole('button', { name: /Open CivicLens Assistant/i }).click()
    const reloadedDialog = page.getByRole('dialog', {
      name: /CivicLens Assistant/i,
    })
    await expect(reloadedDialog.getByLabel('Select assistant language')).toHaveValue(
      'hi'
    )
    await expect(reloadedDialog.locator('.ai-message-user')).toContainText(
      'Track my issue'
    )

    // Clear conversation with confirmation
    await reloadedDialog.getByRole('button', { name: 'New conversation' }).click()
    await expect(
      reloadedDialog.getByRole('region', { name: 'Confirm new conversation' })
    ).toBeVisible()
    await reloadedDialog.getByRole('button', { name: 'Clear' }).click()
    await expect(reloadedDialog.locator('.ai-message-user')).toHaveCount(0)
  })

  test('9. Voice input: unsupported browser fallback and SpeechRecognition transcription', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })

    // 1) Unsupported browser fallback
    await page.addInitScript(() => {
      delete window.SpeechRecognition
      delete window.webkitSpeechRecognition
    })
    await page.goto('/login?role=citizen')
    await page.getByRole('button', { name: /Preview Citizen Dashboard/i }).click()
    await page.getByRole('button', { name: /Open CivicLens Assistant/i }).click()

    const dialog = page.getByRole('dialog', { name: /CivicLens Assistant/i })
    await dialog.getByRole('button', { name: 'Start voice input' }).click()
    await expect(dialog.locator('.ai-composer-alert')).toContainText(
      'not supported in this browser'
    )

    // 2) Supported SpeechRecognition mock
    await page.addInitScript(() => {
      window.SpeechRecognition = class MockSpeechRecognition {
        start() {
          if (this.onstart) this.onstart()
          setTimeout(() => {
            if (this.onresult) {
              this.onresult({
                results: [[{ transcript: 'Streetlight broken near park' }]],
              })
            }
            if (this.onend) this.onend()
          }, 80)
        }
        stop() {
          if (this.onend) this.onend()
        }
        abort() {}
      }
    })
    await page.reload()
    await page.getByRole('button', { name: /Open CivicLens Assistant/i }).click()
    const dialog2 = page.getByRole('dialog', { name: /CivicLens Assistant/i })
    await dialog2.getByRole('button', { name: 'Start voice input' }).click()
    await expect(dialog2.getByLabel('Message CivicLens Assistant')).toHaveValue(
      'Streetlight broken near park'
    )
  })
})
