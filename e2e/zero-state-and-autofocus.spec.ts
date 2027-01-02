import { test, expect, type Page } from '@playwright/test'

/**
 * Design audit (2027-01-01): the toggle label names the next action
 *   ("Hide zeros" while zeros are shown, "Show zeros" while hidden) and
 *   aria-pressed carries the state for screen readers. There is no
 *   visible state readout (owner feedback: remove it fully). While cards
 *   are moved the toggle is disabled and the reason is visible text in a
 *   reserved line that never shifts the fan, not only a tooltip.
 * - 2026-10-05: Opening a dialog/sheet moves focus inside it but NOT onto the close
 *   button, so no focus ring flashes on the X. Focus management itself is
 *   preserved (WCAG 2.4.3).
 */

async function seed(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('hzc-has-seen-welcome-dialog', 'true')
    localStorage.setItem('hzc-has-seen-first-time-toast', 'true')
  })
}

/** Focus landed on the dialog content itself, not the close button. */
async function expectFocusOnDialogContent(page: Page, name: string | RegExp) {
  const dialog = page.getByRole('dialog', { name })
  await expect(dialog).toBeVisible()
  const focus = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    return {
      slot: el?.getAttribute('data-slot'),
      closeFocused: el?.getAttribute('data-slot') === 'dialog-close',
    }
  })
  expect(focus.slot).toBe('dialog-content')
  expect(focus.closeFocused).toBe(false)
}

test.describe('zero toggle status text', () => {
  test.describe('mobile', () => {
    test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true })

    test('toggle label and aria-pressed reflect the state, with no visible readout', async ({ page }) => {
      await seed(page)
      await page.goto('/')
      await page.getByPlaceholder('Type a number').fill('1203')

      // No visible state readout anywhere; the label names the next action
      // and aria-pressed carries the state.
      await expect(page.getByText('Zeros shown', { exact: true })).toHaveCount(0)
      await expect(page.getByText('Zeros hidden', { exact: true })).toHaveCount(0)
      const toggle = page.getByRole('button', { name: 'Hide zeros' })
      await expect(toggle).toHaveAttribute('aria-pressed', 'false')

      await toggle.click()
      await expect(page.getByRole('button', { name: 'Show zeros' })).toHaveAttribute('aria-pressed', 'true')
      await expect(page.getByText('Zeros hidden', { exact: true })).toHaveCount(0)

      await page.getByRole('button', { name: 'Show zeros' }).click()
      await expect(page.getByRole('button', { name: 'Hide zeros' })).toHaveAttribute('aria-pressed', 'false')
    })
  })

  test.describe('desktop', () => {
    test.use({ viewport: { width: 1280, height: 800 } })

    test('toggle label and aria-pressed track the state, with no visible readout', async ({ page }) => {
      await seed(page)
      await page.goto('/')
      await page.getByPlaceholder('Type a number').fill('1203')

      await expect(page.getByText('Zeros shown', { exact: true })).toHaveCount(0)
      await expect(page.getByText('Zeros hidden', { exact: true })).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Hide zeros' })).toHaveAttribute('aria-pressed', 'false')

      // The label names the next action; after hiding, it offers Show zeros
      // and aria-pressed flips to the new state.
      await page.getByRole('button', { name: 'Hide zeros' }).click()
      await expect(page.getByRole('button', { name: 'Show zeros' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Show zeros' })).toHaveAttribute('aria-pressed', 'true')
      await expect(page.getByText('Zeros hidden', { exact: true })).toHaveCount(0)
    })

    test('hide-zeros toggle is disabled while cards are mixed (issue #141)', async ({ page }) => {
      await seed(page)
      await page.goto('/')
      await page.getByPlaceholder('Type a number').fill('800502')

      // At fan home the toggle works and is enabled. Hide zeros first.
      await page.getByRole('button', { name: 'Hide zeros' }).click()
      await expect(page.getByRole('button', { name: 'Show zeros' })).toBeEnabled()
      await expect(page.getByRole('button', { name: 'Show zeros' })).toHaveAttribute('aria-pressed', 'true')

      // Mixed: displacing reveals zeros, so the toggle would be a visual
      // no-op. It is disabled, with the reason as visible text.
      await page.getByRole('button', { name: 'Mix' }).click()
      const scatteredToggle = page.getByRole('button', { name: 'Show zeros' })
      await expect(scatteredToggle).toBeDisabled()
      await expect(page.getByText('Reset cards to show zeros')).toBeVisible()

      // Typing a new number resets moved state: the toggle re-enables
      // without a manual Reset, and the reason clears.
      await page.getByPlaceholder('Type a number').fill('1203')
      await expect(page.getByRole('button', { name: 'Show zeros' })).toBeEnabled()
      await expect(page.getByText('Reset cards to show zeros')).toHaveCount(0)

      // Mix again, then Reset returns the cards home and the hide-zeros
      // preference auto-restores: enabled again, zeros still hidden.
      await page.getByRole('button', { name: 'Mix' }).click()
      await expect(page.getByRole('button', { name: 'Show zeros' })).toBeDisabled()
      await page.getByRole('button', { name: 'Reset' }).click()
      await expect(page.getByRole('button', { name: 'Show zeros' })).toBeEnabled()
      await expect(page.getByRole('button', { name: 'Show zeros' })).toHaveAttribute('aria-pressed', 'true')
    })

    test('show-zeros reveal never flashes cards fully visible first (issue #148)', async ({ page }) => {
      await seed(page)
      await page.goto('/')
      await page.getByPlaceholder('Type a number').fill('800502')

      // Hide zeros first: the zero cards go visibility:hidden.
      await page.getByRole('button', { name: 'Hide zeros' }).click()
      const zeroCard = page.locator('[aria-label="00,000 place value card. Use arrow keys to move it."]')
      await expect(zeroCard).toBeHidden()

      // Show zeros again and watch the first frames: the card must never
      // paint fully visible before the reveal animation class is applied.
      // (The old code applied the class in a post-paint effect, so the card
      // flashed visible, then snapped to opacity 0 when the animation
      // started: the double blink.)
      const flashedBeforeAnimation = await page.evaluate(async () => {
        const card = [...document.querySelectorAll('[aria-label*="place value card"]')].find(
          (c) => c.textContent === '00,000'
        ) as HTMLElement | undefined
        if (!card) return 'no-card'
        const btn = [...document.querySelectorAll('button')].find((b) => b.getAttribute('title') === 'Show zeros') as
          HTMLElement | undefined
        if (!btn) return 'no-button'
        let flashed = false
        let animationStarted = false
        btn.click()
        await new Promise<void>((resolve) => {
          const t0 = performance.now()
          function frame() {
            if (card!.className.includes('hzc-zero-show')) animationStarted = true
            if (!animationStarted) {
              const cs = getComputedStyle(card!)
              if (cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.99) flashed = true
            }
            if (performance.now() - t0 < 600) requestAnimationFrame(frame)
            else resolve()
          }
          requestAnimationFrame(frame)
        })
        return flashed ? 'flashed' : 'clean'
      })
      expect(flashedBeforeAnimation).toBe('clean')

      // Mid-stagger the later cards hold the from-keyframe (invisible),
      // not the fully-visible base style. Hide and re-show, then check the
      // tens zero card (index 4, 120ms stagger delay) 60ms into the reveal.
      await page.getByRole('button', { name: 'Hide zeros' }).click()
      await expect(zeroCard).toBeHidden()
      await page.getByRole('button', { name: 'Show zeros' }).click()
      await page.waitForTimeout(60)
      const midStagger = await page.evaluate(() => {
        const card = [...document.querySelectorAll('[aria-label*="place value card"]')].find(
          (c) => c.textContent === '00'
        ) as HTMLElement | undefined
        if (!card) return null
        const cs = getComputedStyle(card)
        return {
          hasClass: card.className.includes('hzc-zero-show'),
          opacity: parseFloat(cs.opacity),
        }
      })
      expect(midStagger).not.toBeNull()
      expect(midStagger!.hasClass).toBe(true)
      expect(midStagger!.opacity).toBe(0)

      // The reveal completes: all zero cards end fully visible.
      await expect(zeroCard).toBeVisible()
    })
  })
})

test.describe('dialog open autofocus', () => {
  test.describe('mobile', () => {
    test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true })

    test('More sheet focuses the sheet, not the close button', async ({ page }) => {
      await seed(page)
      await page.goto('/')
      await page.getByRole('button', { name: 'More actions' }).click()
      await expectFocusOnDialogContent(page, 'More actions')
    })

    test('Number Forms dialog focuses the dialog, not the close button', async ({ page }) => {
      await seed(page)
      await page.goto('/')
      await page.getByPlaceholder('Type a number').fill('1203')
      await page.getByTitle(/ways to write/i).click()
      await expectFocusOnDialogContent(page, /Ways to write it/)
    })

    test("Teacher's Guide dialog focuses the dialog, not the close button", async ({ page }) => {
      await seed(page)
      await page.goto('/')
      await page.getByRole('button', { name: 'More actions' }).click()
      await page.getByRole('button', { name: "Teacher's guide" }).click()
      await expectFocusOnDialogContent(page, "Hide Zero Cards: Teacher's guide")
    })
  })

  test.describe('desktop', () => {
    test.use({ viewport: { width: 1280, height: 800 } })

    test('Number Forms dialog focuses the dialog, not the close button', async ({ page }) => {
      await seed(page)
      await page.goto('/')
      await page.getByPlaceholder('Type a number').fill('1203')
      await page.getByTitle(/ways to write/i).click()
      await expectFocusOnDialogContent(page, /Ways to write it/)
    })

    test("Teacher's Guide dialog focuses the dialog, not the close button", async ({ page }) => {
      await seed(page)
      await page.goto('/')
      await page.getByRole('button', { name: "Teacher's guide" }).click()
      await expectFocusOnDialogContent(page, "Hide Zero Cards: Teacher's guide")
    })
  })
})
