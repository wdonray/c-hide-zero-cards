import { test, expect } from '@playwright/test'

test.describe('number input and cards', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('renders one card per digit with place values', async ({ page }) => {
    const input = page.getByPlaceholder('Type a number')
    await input.fill('1023')

    const cards = page.getByRole('application', { name: 'Draggable place value cards' })
    await expect(cards.getByText('1,000', { exact: true })).toBeVisible()
    await expect(cards.getByText('000', { exact: true })).toBeVisible()
    await expect(cards.getByText('20', { exact: true })).toBeVisible()
    await expect(cards.getByText('3', { exact: true })).toBeVisible()
    await expect(cards.locator(':scope > div')).toHaveCount(4)
  })

  test('seeds 2,609 on first load (no empty state)', async ({ page }) => {
    // First load seeds 2,609: the tens zero card makes Hide zeros obvious,
    // and the fan is present without a roll delay.
    await expect(page.getByPlaceholder('Type a number')).toHaveValue('2,609')
    const cards = page.getByRole('application', { name: 'Draggable place value cards' })
    await expect(cards.locator(':scope > div')).toHaveCount(4)
    await expect(page.getByText('Type a number or tap Roll')).toHaveCount(0)
    // The hint line under the input states the range.
    await expect(page.getByText('Numbers from 1 to 1,000,000,000')).toBeVisible()
  })

  test('hides and shows zero cards', async ({ page }) => {
    const input = page.getByPlaceholder('Type a number')
    await input.fill('1023')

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
})

test.describe('toolbar actions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByPlaceholder('Type a number').fill('1234')
  })

  test('mixes and resets card positions', async ({ page }) => {
    const cards = page.getByRole('application', { name: 'Draggable place value cards' })
    const cardDivs = cards.locator(':scope > div')
    await expect(cardDivs).toHaveCount(4)
    const initialTransforms = await cardDivs.evaluateAll((els) => els.map((el) => (el as HTMLElement).style.transform))

    const resetButton = page.getByTitle('Reset, return cards to the fan', { exact: true })
    await expect(resetButton).toBeDisabled()

    await page.getByTitle('Mix, scatter the cards', { exact: true }).click()
    await expect(resetButton).toBeEnabled()

    // Card repositioning is applied during render, so poll instead of
    // asserting on the first DOM read (racy).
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
    await page.getByTitle('Clear, remove the number', { exact: true }).click()

    await expect(page.getByPlaceholder('Type a number')).toHaveValue('')
    // Clearing is intentional (not a fresh load), so no re-seed: the
    // workspace shows the cleared-state prompt instead of cards.
    await expect(page.getByText('Type a number or tap Roll')).toBeVisible()
    await expect(
      page.getByRole('application', { name: 'Draggable place value cards' }).locator(':scope > div')
    ).toHaveCount(0)
  })
})

test.describe('roll and random range', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('rolls a random number and shows its cards', async ({ page }) => {
    const input = page.getByPlaceholder('Type a number')
    await page.getByRole('button', { name: 'Roll' }).click()

    await expect(input).not.toHaveValue('')
    const cards = page.getByRole('application', { name: 'Draggable place value cards' })
    await expect(cards.locator(':scope > div').first()).toBeVisible()
  })

  test('limits rolls to the selected range', async ({ page }) => {
    const input = page.getByPlaceholder('Type a number')
    const rollButton = page.getByRole('button', { name: 'Roll' })

    await page.getByTitle('Range, set the random number range', { exact: true }).click()
    await page.getByRole('radio', { name: 'Up to 100', exact: true }).click()
    await page.keyboard.press('Escape')

    await rollButton.click()
    // Wait for the dice-roll animation (200ms delay) to finish: the button
    // is disabled while rolling.
    await expect(rollButton).toBeEnabled({ timeout: 5000 })

    const value = Number((await input.inputValue()).replace(/[^\d]/g, ''))
    expect(value).toBeGreaterThanOrEqual(1)
    expect(value).toBeLessThanOrEqual(100)
  })

  test('zero focus rolls keep producing numbers containing a zero', async ({ page }) => {
    const input = page.getByPlaceholder('Type a number')
    const rollButton = page.getByRole('button', { name: 'Roll' })

    await page.getByTitle('Range, set the random number range', { exact: true }).click()
    await page.getByLabel('Zero focus').click()
    await page.keyboard.press('Escape')

    await rollButton.click()
    await expect(rollButton).toBeEnabled({ timeout: 5000 })

    expect(await input.inputValue()).toContain('0')
  })
})

test.describe('number forms dialog', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByPlaceholder('Type a number').fill('1234')
    await page.getByRole('button', { name: 'Ways to write it' }).click()
  })

  test('shows all four representations', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Ways to write it' })
    await expect(dialog).toBeVisible()

    // Word form is the default tab.
    await expect(dialog.getByText('one thousand two hundred thirty-four')).toBeVisible()

    await dialog.getByRole('tab', { name: 'Expanded form' }).click()
    await expect(dialog.getByText('1,000 + 200 + 30 + 4')).toBeVisible()

    await dialog.getByRole('tab', { name: 'Unit form' }).click()
    await expect(dialog.getByText('1 thousand, 2 hundreds, 3 tens, 4 ones')).toBeVisible()

    await dialog.getByRole('tab', { name: 'Standard form' }).click()
    await expect(dialog.getByText('1,234', { exact: true })).toBeVisible()
  })

  test('reveal cards shifts the dialog aside', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Ways to write it' })

    await dialog.getByRole('button', { name: 'Show the cards' }).click()
    await expect(dialog.getByRole('button', { name: 'Hide the cards' })).toBeVisible()

    await dialog.getByRole('button', { name: 'Hide the cards' }).click()
    await expect(dialog.getByRole('button', { name: 'Show the cards' })).toBeVisible()
  })
})

test.describe("teacher's guide", () => {
  test('opens the guide and switches tabs', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', { name: "Teacher's guide" }).click()
    const dialog = page.getByRole('dialog', { name: "Hide Zero Cards: Teacher's guide" })
    await expect(dialog).toBeVisible()

    for (const tab of ['Quick start', 'Controls', 'Activities']) {
      await dialog.getByRole('tab', { name: tab }).click()
      await expect(dialog.getByRole('tab', { name: tab })).toHaveAttribute('aria-selected', 'true')
    }
  })
})

test.describe('theme toggle', () => {
  test('switches between light and dark mode', async ({ page }) => {
    // Start from a known theme so the direct toggle is deterministic.
    await page.addInitScript(() => {
      localStorage.setItem('theme', 'light')
    })
    await page.goto('/')

    const html = page.locator('html')
    // The toggle is a direct light/dark switch: no menu opens.
    await expect(page.getByRole('menu')).toHaveCount(0)

    await page.getByTitle('Theme, switch light or dark', { exact: true }).click()
    await expect(html).toHaveClass(/dark/)

    await page.getByTitle('Theme, switch light or dark', { exact: true }).click()
    await expect(html).toHaveClass(/light/)
  })
})
