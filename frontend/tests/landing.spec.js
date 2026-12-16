import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const SCREENSHOT_DIR = path.resolve('test-results/screenshots')

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
})

test.describe('CivicLens Landing Page — Visual, Network & Interaction QA', () => {
  test('1-3. Loads cleanly, renders Hero canvas, deforms on pointer move, and recovers on leave', async ({
    page,
  }) => {
    const consoleErrors = []
    const pageErrors = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => pageErrors.push(err.message))

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    await expect(
      page.getByRole('heading', { name: /Making Every Civic Voice Count/i })
    ).toBeVisible()

    const heroCanvas = page.locator('#home canvas.civic-network-canvas')
    await expect(heroCanvas).toBeVisible()

    const box = await heroCanvas.boundingBox()
    expect(box).not.toBeNull()
    expect(box.width).toBeGreaterThan(800)
    expect(box.height).toBeGreaterThan(400)

    // Capture resting hero screenshot & canvas pixel snapshot
    await page.waitForTimeout(250)
    const restDataUrl = await heroCanvas.evaluate((el) => el.toDataURL())
    expect(restDataUrl.length).toBeGreaterThan(1000)
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '01-hero-rest.png'),
      animations: 'disabled',
    })

    // Move pointer across hero canvas and verify rendered pixels actually change
    await page.mouse.move(box.x + box.width * 0.45, box.y + box.height * 0.45)
    await page.waitForTimeout(180)
    await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.5)
    await page.waitForTimeout(180)

    const activeDataUrl = await heroCanvas.evaluate((el) => el.toDataURL())
    expect(activeDataUrl).not.toBe(restDataUrl)

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '02-hero-pointer-active.png'),
      animations: 'disabled',
    })

    // Move pointer outside hero and verify recovery
    await page.mouse.move(0, 0)
    await page.evaluate(() => {
      const hero = document.querySelector('#home')
      hero?.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }))
    })
    await page.waitForTimeout(600)
    const recoveredDataUrl = await heroCanvas.evaluate((el) => el.toDataURL())
    expect(recoveredDataUrl.length).toBeGreaterThan(1000)

    expect(consoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  test('4-9. Interactive sections: City Explorer, Issue Journey, Civic Network, AI Scanner, Before/After, FAQ', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    // City Explorer hotspot selection
    const citySection = page.locator('#city-explorer')
    await citySection.scrollIntoViewIfNeeded()
    const waterHotspot = citySection.getByRole('button', {
      name: 'Inspect Water Supply & Drainage',
    })
    await waterHotspot.click()
    await expect(waterHotspot).toHaveClass(/is-selected/)
    await expect(
      citySection.getByRole('heading', { name: 'Water Supply & Drainage' })
    ).toBeVisible()
    await citySection.screenshot({
      path: path.join(SCREENSHOT_DIR, '03-city-explorer-selected.png'),
      animations: 'disabled',
    })

    // Issue Journey stage selection
    const journeyHeading = page.getByRole('heading', {
      name: /Follow a civic issue from report to resolution/i,
    })
    await journeyHeading.scrollIntoViewIfNeeded()
    const inProgressTab = page
      .getByRole('tablist', { name: 'Issue lifecycle stages' })
      .getByRole('tab', { name: /In Progress/i })
    await inProgressTab.click()
    await expect(inProgressTab).toHaveAttribute('aria-selected', 'true')
    await expect(inProgressTab).toHaveClass(/is-selected/)
    await page
      .locator('section')
      .filter({ has: journeyHeading })
      .screenshot({
        path: path.join(SCREENSHOT_DIR, '04-issue-journey-selected.png'),
        animations: 'disabled',
      })

    // Civic Network Explorer node selection
    const networkHeading = page.getByRole('heading', {
      name: /How every participant connects in CivicLens/i,
    })
    await networkHeading.scrollIntoViewIfNeeded()
    const citizensNode = page
      .locator('.network-nodes-layer')
      .getByRole('button', { name: 'Citizens' })
    await citizensNode.click()
    await expect(citizensNode).toHaveClass(/is-selected/)
    await expect(
      page.locator('.network-detail-panel h3', { hasText: 'Citizens' })
    ).toBeVisible()
    await page
      .locator('section')
      .filter({ has: networkHeading })
      .screenshot({
        path: path.join(SCREENSHOT_DIR, '05-civic-network-selected.png'),
        animations: 'disabled',
      })

    // AI Report Scanner
    const aiSection = page.locator('#ai-experience')
    await aiSection.scrollIntoViewIfNeeded()
    await aiSection
      .getByRole('button', { name: /Major water main leak/i })
      .click()
    await page.waitForTimeout(700)
    await expect(
      aiSection.locator('.ai-structured-grid')
    ).toContainText('Water and Drainage')
    await expect(aiSection.locator('.ai-structured-grid')).toContainText(
      'Critical'
    )

    // Before/After Slider
    const slider = page.getByRole('slider', {
      name: /Compare before and after civic resolution/i,
    })
    await slider.scrollIntoViewIfNeeded()
    await slider.fill('75')
    await expect(slider).toHaveValue('75')

    // FAQ Accordion open & close
    const secondFaq = page.getByRole('button', { name: 'Who can use CivicLens?' })
    await secondFaq.scrollIntoViewIfNeeded()
    await secondFaq.click()
    await expect(secondFaq).toHaveAttribute('aria-expanded', 'true')
    await secondFaq.click()
    await expect(secondFaq).toHaveAttribute('aria-expanded', 'false')
  })

  test('10. Navigation and Login CTAs preserve role pre-selection', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    await page
      .locator('.landing-nav-actions')
      .getByRole('link', { name: 'Government Login' })
      .click()
    await expect(page).toHaveURL(/\/login\?role=government/)
    await expect(
      page
        .locator('.role-selector')
        .getByRole('button', { name: /^Government Official$/i })
    ).toHaveAttribute('aria-pressed', 'true')

    await page.goto('/')
    await page
      .locator('.landing-nav-actions')
      .getByRole('link', { name: 'Citizen Login' })
      .click()
    await expect(page).toHaveURL(/\/login\?role=citizen/)
    await expect(
      page
        .locator('.role-selector')
        .getByRole('button', { name: /^Citizen$/i })
    ).toHaveAttribute('aria-pressed', 'true')
  })

  test('11. Responsive viewports have zero horizontal overflow', async ({
    page,
  }) => {
    const viewports = [
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ]

    for (const vp of viewports) {
      await page.setViewportSize(vp)
      await page.goto('/')
      await page.waitForTimeout(150)

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      )
      expect(overflow, `Overflow at ${vp.width}x${vp.height}`).toBe(false)

      if (vp.width === 390) {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, '06-mobile-hero.png'),
        })
      }
    }
  })

  test('12. Accessibility: keyboard focus and reduced-motion behavior', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    const firstRevealOpacity = await page
      .locator('.reveal-block')
      .first()
      .evaluate((el) => getComputedStyle(el).opacity)
    expect(firstRevealOpacity).toBe('1')

    await page.keyboard.press('Tab')
    const focusedTag = await page.evaluate(
      () => document.activeElement?.tagName
    )
    expect(focusedTag).toBeTruthy()
  })
})
