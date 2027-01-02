import { test, expect, type Page } from '@playwright/test'

/**
 * Mobile-viewport coverage (375x667, touch enabled): the same core flows as
 * the desktop suite, exercised the way a phone user experiences them.
 *
 * The "App Not Optimized for Mobile" dialog was removed as part of the
 * responsive work, so these tests assert the app itself is fully usable at
 * this viewport instead of asserting the warning appears.
 */
test.use({
  viewport: { width: 375, height: 667 },
  hasTouch: true,
  isMobile: true,
})

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('hzc-has-seen-welcome-dialog', 'true')
    localStorage.setItem('hzc-has-seen-first-time-toast', 'true')
  })
  await page.goto('/')
})

/** Real touch drag via CDP: generates touch pointer events, not mouse events. */
async function touchDrag(page: Page, fromX: number, fromY: number, toX: number, toY: number) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: fromX, y: fromY, id: 1 }],
  })
  const steps = 8
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: fromX + ((toX - fromX) * i) / steps, y: fromY + ((toY - fromY) * i) / steps, id: 1 }],
    })
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

test.describe('mobile core flows', () => {
  test('enters a number via the mobile-friendly input and generates cards', async ({ page }) => {
    const input = page.getByPlaceholder('Type a number')

    // Mobile keyboard hints: numeric keypad with a Done key. The 1..1B
    // range and comma formatting behavior are unchanged.
    await expect(input).toHaveAttribute('inputmode', 'numeric')
    await expect(input).toHaveAttribute('pattern', '[0-9]*')
    await expect(input).toHaveAttribute('enterkeyhint', 'done')

    await input.fill('1023')
    await expect(input).toHaveValue('1,023')

    const cards = page.getByRole('application', { name: 'Draggable place value cards' })
    await expect(cards.getByText('1,000', { exact: true })).toBeVisible()
    await expect(cards.getByText('000', { exact: true })).toBeVisible()
    await expect(cards.getByText('20', { exact: true })).toBeVisible()
    await expect(cards.getByText('3', { exact: true })).toBeVisible()
    await expect(cards.locator(':scope > div')).toHaveCount(4)
  })

  test('drags a card with touch without scrolling the page', async ({ page }) => {
    await page.getByPlaceholder('Type a number').fill('1234')

    const cards = page.getByRole('application', { name: 'Draggable place value cards' })
    // Cards sit side by side in a strip, so the last card's center is
    // never covered and the touch reliably hits it.
    const lastCard = cards.locator(':scope > div').last()
    await expect(lastCard).toBeVisible()

    const box = await lastCard.boundingBox()
    expect(box).not.toBeNull()
    const startX = box!.x + box!.width / 2
    const startY = box!.y + box!.height / 2
    const initialTransform = await lastCard.evaluate((el) => (el as HTMLElement).style.transform)

    await touchDrag(page, startX, startY, startX + 60, startY + 40)

    // The card followed the finger (touch-action: none lets the pointer
    // events through instead of scrolling).
    await expect.poll(() => lastCard.evaluate((el) => (el as HTMLElement).style.transform)).not.toBe(initialTransform)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test('hides and shows zero cards', async ({ page }) => {
    await page.getByPlaceholder('Type a number').fill('1023')

    const cards = page.getByRole('application', { name: 'Draggable place value cards' })
    await expect(cards.locator(':scope > div')).toHaveCount(4)

    // Hiding blanks the zero card in place (visibility:hidden keeps its
    // position and size); the card is never removed, so the count stays 4.
    await page.getByTitle('Hide zeros', { exact: true }).click()
    await expect(cards.getByText('000', { exact: true })).toBeHidden()
    await expect(cards.locator(':scope > div')).toHaveCount(4)

    await page.getByTitle('Show zeros', { exact: true }).click()
    await expect(cards.getByText('000', { exact: true })).toBeVisible()
    await expect(cards.locator(':scope > div')).toHaveCount(4)
  })

  test('rolls a random number and shows its cards', async ({ page }) => {
    const input = page.getByPlaceholder('Type a number')
    await page.getByRole('button', { name: 'Roll, random number' }).click()

    await expect(input).not.toHaveValue('')
    const cards = page.getByRole('application', { name: 'Draggable place value cards' })
    await expect(cards.locator(':scope > div').first()).toBeVisible()
  })

  test('sets the random range from the More menu', async ({ page }) => {
    const input = page.getByPlaceholder('Type a number')
    const rollButton = page.getByRole('button', { name: 'Roll, random number' })

    // Range settings live in the More sheet on mobile now.
    await page.getByRole('button', { name: 'More actions' }).click()
    const sheet = page.getByRole('dialog', { name: 'More actions' })
    await expect(sheet).toBeVisible()

    await sheet.getByTitle(/change random number range/).click()
    await expect(sheet.getByRole('radio', { name: 'Up to 100', exact: true })).toBeVisible()
    await sheet.getByRole('radio', { name: 'Up to 100', exact: true }).click()
    // Selecting a range collapses the inline mobile list.
    await expect(sheet.getByRole('radio', { name: 'Up to 100', exact: true })).toBeHidden()
    await sheet.getByRole('button', { name: 'Close' }).click()
    await expect(sheet).toBeHidden()

    await rollButton.click()
    // Wait for the dice-roll animation to finish.
    await expect(rollButton).toBeEnabled({ timeout: 5000 })

    const value = Number((await input.inputValue()).replace(/[^\d]/g, ''))
    expect(value).toBeGreaterThanOrEqual(1)
    expect(value).toBeLessThanOrEqual(100)
  })

  test('mixes and resets card positions', async ({ page }) => {
    await page.getByPlaceholder('Type a number').fill('1234')

    const cards = page.getByRole('application', { name: 'Draggable place value cards' })
    const cardDivs = cards.locator(':scope > div')
    await expect(cardDivs).toHaveCount(4)
    const initialTransforms = await cardDivs.evaluateAll((els) => els.map((el) => (el as HTMLElement).style.transform))

    const resetButton = page.getByTitle('Reset, return cards to the fan', { exact: true })
    await expect(resetButton).toBeDisabled()

    await page.getByTitle('Mix, scatter the cards', { exact: true }).click()
    await expect(resetButton).toBeEnabled()

    await expect
      .poll(async () => {
        const t = await cardDivs.evaluateAll((els) => els.map((el) => (el as HTMLElement).style.transform))
        return t.some((x, i) => x !== initialTransforms[i])
      })
      .toBe(true)

    await resetButton.click()
    await expect
      .poll(async () => {
        const t = await cardDivs.evaluateAll((els) => els.map((el) => (el as HTMLElement).style.transform))
        return t.every((x, i) => x === initialTransforms[i])
      })
      .toBe(true)
    await expect(resetButton).toBeDisabled()
  })

  test('clears the input and the cards', async ({ page }) => {
    await page.getByPlaceholder('Type a number').fill('1234')
    await page.getByTitle('Clear, remove the number', { exact: true }).click()

    await expect(page.getByPlaceholder('Type a number')).toHaveValue('')
    await expect(page.getByText('Type a number or tap Roll')).toBeVisible()
  })

  test('opens number forms showing all forms as stacked sections', async ({ page }) => {
    await page.getByPlaceholder('Type a number').fill('1234')
    await page.getByRole('button', { name: 'Forms, ways to write the number' }).click()

    const dialog = page.getByRole('dialog', { name: /Ways to write it/ })
    await expect(dialog).toBeVisible()

    // Mobile shows stacked sections, not tabs.
    await expect(dialog.getByRole('tablist')).toHaveCount(0)
    for (const name of ['Word form', 'Unit form', 'Expanded form', 'Standard form']) {
      await expect(dialog.getByRole('heading', { name })).toBeVisible()
    }

    await expect(dialog.getByText('one thousand two hundred thirty-four')).toBeVisible()
    await expect(dialog.getByText('1,000 + 200 + 30 + 4')).toBeVisible()
    await expect(dialog.getByText('1,234', { exact: true })).toBeVisible()
  })

  test("opens the teacher's guide from the More menu with all sections stacked", async ({ page }) => {
    await page.getByRole('button', { name: 'More actions' }).click()
    const sheet = page.getByRole('dialog', { name: 'More actions' })
    await sheet.getByRole('button', { name: "Teacher's guide", exact: true }).click()

    const dialog = page.getByRole('dialog', { name: "Hide Zero Cards: Teacher's guide" })
    await expect(dialog).toBeVisible()

    // Mobile renders every section as a stacked, vertically-scrolling block —
    // no tab row, no doubled headings: each section is a labeled region whose
    // visible heading is the content's own title.
    await expect(dialog.getByRole('tablist')).toHaveCount(0)
    for (const label of ['Quick start', 'Controls', 'Activities']) {
      await expect(dialog.getByRole('region', { name: label })).toBeVisible()
    }
  })
})

test.describe('mobile layout', () => {
  test('shows no mobile warning dialog; the app is directly usable', async ({ page }) => {
    await expect(page.getByRole('alertdialog')).toHaveCount(0)
    await expect(page.getByPlaceholder('Type a number')).toBeEnabled()
  })

  test('has no horizontal overflow with the widest supported number', async ({ page }) => {
    await page.getByPlaceholder('Type a number').fill('1000000000')
    const cards = page.getByRole('application', { name: 'Draggable place value cards' })
    await expect(cards.locator(':scope > div')).toHaveCount(10)

    // The page itself never scrolls sideways. Wait for the dynamic sizing
    // to settle (fonts load, viewport stabilizes), then assert.
    await page.waitForTimeout(1500)
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }))
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth)
  })

  test('bottom bar buttons meet the 44px touch target on coarse pointers', async ({ page }) => {
    expect(await page.evaluate(() => window.matchMedia('(pointer: coarse)').matches)).toBe(true)

    // The seven bottom-bar actions: icon + text label, each 60px tall.
    const bar = page.getByRole('navigation', { name: 'Quick actions' })
    const buttons = [
      bar.getByRole('button', { name: 'Roll, random number' }),
      bar.getByRole('button', { name: 'Hide zeros' }),
      bar.getByRole('button', { name: 'Mix, scatter the cards' }),
      bar.getByRole('button', { name: 'Reset, return cards to the fan' }),
      bar.getByRole('button', { name: 'Clear, remove the number' }),
      bar.getByRole('button', { name: 'Forms, ways to write the number' }),
      bar.getByRole('button', { name: 'More actions' }),
    ]
    for (const button of buttons) {
      const box = await button.boundingBox()
      const name = await button.evaluate((el) => el.getAttribute('aria-label'))
      expect(box, `button "${name}" should have a bounding box`).not.toBeNull()
      expect(box!.width, `button "${name}" width`).toBeGreaterThanOrEqual(44)
      expect(box!.height, `button "${name}" height`).toBeGreaterThanOrEqual(44)
    }

    // The More sheet rows (guide, theme) reuse the desktop triggers, and the
    // range row uses the mobile inline control; all carry the coarse-pointer
    // 44px minimum.
    await bar.getByRole('button', { name: 'More actions' }).click()
    const sheet = page.getByRole('dialog', { name: 'More actions' })
    await expect(sheet).toBeVisible()
    // Let the bottom-sheet slide-in animation finish so measurements are steady.
    await (await sheet.elementHandle())?.waitForElementState('stable')
    const sheetButtons = [
      sheet.getByTitle(/change random number range/),
      sheet.getByRole('button', { name: "Teacher's guide", exact: true }),
      sheet.getByTitle('Theme, switch light or dark', { exact: true }),
    ]
    for (const button of sheetButtons) {
      const box = await button.boundingBox()
      const title = await button.evaluate((el) => el.getAttribute('title'))
      expect(box, `button "${title}" should have a bounding box`).not.toBeNull()
      expect(box!.width, `button "${title}" width`).toBeGreaterThanOrEqual(44)
      expect(box!.height, `button "${title}" height`).toBeGreaterThanOrEqual(44)
    }
  })

  test('bottom action bar replaces the top toolbar: labeled actions, single instance of each control', async ({
    page,
  }) => {
    const bar = page.getByRole('navigation', { name: 'Quick actions' })
    await expect(bar).toBeVisible()

    // Every action carries a visible text label (no hover tooltips on touch).
    // Note: the zero button label names the next action ("Hide zeros"
    // while zeros are shown); there is no visible state readout.
    for (const label of ['Roll', 'Hide zeros', 'Mix', 'Reset', 'Clear', 'Forms', 'More']) {
      await expect(bar.getByText(label, { exact: true })).toBeVisible()
    }

    // The desktop toolbar is unmounted on mobile, so each control exists once.
    await expect(page.getByRole('button', { name: 'Roll, random number' })).toHaveCount(1)
    await expect(page.getByTitle('Hide zeros', { exact: true })).toHaveCount(1)
    await expect(page.getByText('Zeros shown', { exact: true })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Hide zeros' })).toHaveAttribute('aria-pressed', 'false')
  })

  test('cards are the hero: 54px font on mobile, stepping down at 8+ digits, vertically centered', async ({ page }) => {
    const input = page.getByPlaceholder('Type a number')
    const cards = page.getByRole('application', { name: 'Draggable place value cards' })

    await input.fill('123')
    const fewDigitFont = await cards
      .locator(':scope > div')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize))

    await input.fill('1000000000')
    const manyDigitFont = await cards
      .locator(':scope > div')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize))

    // Owner 2026-10-08: no shrink-to-fit at ordinary sizes. Mobile font is
    // 54px (desktop 60px); at 10 digits it steps down so the billion fan
    // fits the viewport instead of clipping (30px at this 375px viewport).
    expect(fewDigitFont).toBe(54)
    expect(manyDigitFont).toBe(30)

    // The fan sits in the vertical middle of the workspace, not the top.
    await input.fill('1234')
    const workspaceBox = await page.getByRole('main', { name: 'Place value cards workspace' }).boundingBox()
    expect(workspaceBox).not.toBeNull()
    const cardBoxes = await cards.locator(':scope > div').evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect()
        return { top: r.top, bottom: r.bottom }
      })
    )
    const fanCenter = (Math.min(...cardBoxes.map((b) => b.top)) + Math.max(...cardBoxes.map((b) => b.bottom))) / 2
    const workspaceCenter = workspaceBox!.y + workspaceBox!.height / 2
    expect(Math.abs(fanCenter - workspaceCenter)).toBeLessThan(60)
  })

  test('More menu holds secondary actions and links to the version page', async ({ page }) => {
    await page.getByRole('button', { name: 'More actions' }).click()
    const sheet = page.getByRole('dialog', { name: 'More actions' })
    await expect(sheet).toBeVisible()

    await expect(sheet.getByText('Random number range')).toBeVisible()
    await expect(sheet.getByText("Teacher's guide")).toBeVisible()
    await expect(sheet.getByText('Theme', { exact: true })).toBeVisible()
    await expect(sheet.getByText('App version')).toBeVisible()
    await expect(sheet.getByRole('link', { name: 'About, how it works' })).toBeVisible()

    // Escape closes the sheet (focus management comes from Radix Dialog).
    await page.keyboard.press('Escape')
    await expect(sheet).toBeHidden()

    // The version page is one tap away: nobody scrolls to footers on phones.
    // (The version page's own rendering is covered by e2e/a11y.spec.ts.)
    await page.getByRole('button', { name: 'More actions' }).click()
    await sheet.getByTitle('App version and release history').click()
    await expect(page).toHaveURL(/\/version$/)
  })
})
