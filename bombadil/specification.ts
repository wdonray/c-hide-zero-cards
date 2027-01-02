// Bombadil property-based UI testing specification for Hide Zero Cards.
//
// Run against a LOCAL production build only, never hidezerocards.org:
// Bombadil clicks and types randomly.
//
//   npm run build && npm run start -- --port 3217
//   npx bombadil browser test --headless --exit-on-violation \
//     --time-limit 3m http://localhost:3217 bombadil/specification.ts
//
// Default properties are re-exported by name, NOT with `export *` from
// defaults: that would also export the unfiltered `defaultActions`, and
// the footer/legal links would eat a third to a half of all clicks
// (PatternSpell evaluation, 2027-01-01). Actions below are the defaults
// with those clicks filtered out.
//
// There is no first-visit dialog to seed around: the welcome dialog was
// removed, and the `hzc-has-seen-welcome-dialog` localStorage key the e2e
// suite still seeds is legacy. The tool is reachable from first paint,
// seeded with 2,609. Clearing the input shows the workspace prompt
// ("Type a number or tap Roll") and no cards; an out-of-range entry is
// rejected, so the input always shows the number the cards sum to.
import { always, eventually } from '@antithesishq/bombadil'
import { actions, extract, weighted } from '@antithesishq/bombadil/browser'
import {
  clicks,
  hovers,
  inputs,
  navigation,
  scroll,
  viewports,
  waitOnce,
} from '@antithesishq/bombadil/browser/defaults/actions'

export {
  noConsoleErrors,
  noHttpErrorCodes,
  noUncaughtExceptions,
  noUnhandledPromiseRejections,
} from '@antithesishq/bombadil/browser/defaults/properties'

// Footer/legal/external links are not the product surface under test.
// /about stays clickable: it carries the interactive hide-zeros demo.
const EXCLUDED_HREF = /(^|\/)(privacy|terms|analytics|version)(\/|$|\?)/
const EXCLUDED_TEXT = new Set([
  'Privacy',
  'Terms',
  'Analytics',
  'Versions',
  'LinkedIn',
  'donray.dev',
  'Buy me a coffee',
  'Coffee',
])

const productClicks = clicks.filter((action) => {
  if (typeof action !== 'object' || (!('Click' in action) && !('DoubleClick' in action))) {
    return true
  }
  const { href, textContent, accessibleName } =
    'Click' in action ? action.Click.fingerprint : action.DoubleClick.fingerprint
  if (href) {
    if (EXCLUDED_HREF.test(href)) return false
    // External links (donray.dev, LinkedIn, Buy me a coffee) leave the
    // app; the exploration boundary would block them anyway, but the
    // click itself still wastes the action.
    if (/^https?:\/\//.test(href) && !/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(href)) {
      return false
    }
    if (href.startsWith('mailto:')) return false
  }
  // Check both fields: the coffee button's accessible name comes from its
  // title ("Donate to show your support") while its text concatenates the
  // desktop/mobile labels ("Buy me a coffeeCoffee"). The header logo link
  // ("Hide Zero Cards home") is excluded too: in the first 3-minute
  // validation run it ate 68 of 443 clicks just navigating home.
  for (const field of [accessibleName, textContent]) {
    const label = (field ?? '').trim()
    if (EXCLUDED_TEXT.has(label)) return false
    if (/buy me a coffee|donate to show your support/i.test(label)) return false
    if (label === 'Hide Zero Cards' || label === 'Hide Zero Cards home') return false
  }
  return true
})

// The default input generator types random Unicode, which the number
// input mostly strips. Typing actual digits exercises number entry
// (including over-max and leading-zero rejections) far more often.
const numericTyping = actions(() => [{ TypeText: { text: { Regexp: '[0-9]{1,10}' } } }])

export const actionGenerators = weighted([
  [10, productClicks],
  [4, inputs],
  [3, numericTyping],
  [2, scroll],
  [2, viewports],
  [3, navigation],
  [1, hovers],
  [1, waitOnce],
])

// The global error boundary (app/global-error.tsx) never renders.
const errorBoundaryShown = extract((state) =>
  (state.document.body?.textContent ?? '').includes('Hide Zero Cards hit an unexpected error')
)
export const noErrorBoundary = always(() => !errorBoundaryShown.current)

// Every settled page has a non-empty title. Sampling mid-navigation can
// catch an empty title before the next document commits (PatternSpell
// evaluation artifact, reproduced here 2027-01-01: empty title with
// readyState "complete" right after a forward navigation), so an empty
// title is tolerated only if a real title arrives within 5 seconds. A
// page that genuinely ships without a title still fails.
const titleState = extract((state) => ({
  title: state.document.title ?? '',
  readyState: state.document.readyState,
  pathname: state.window.location.pathname,
}))
export const titleNeverEmpty = always(
  () =>
    titleState.current.title.trim() !== '' ||
    eventually(() => titleState.current.title.trim() !== '').within(5, 'seconds')
)

// Domain invariant, grounded in the real DOM:
// - The number input (#number-input) shows the current number, formatted
//   with commas, or is empty when no number is set.
// - Each place-value card is a div whose aria-label starts with its full
//   value ("3,000 place value card. Use arrow keys to move it.") and
//   whose text is that same full value. Zero cards render with a leading
//   zero ("0,000", "00"), so their numeric value is 0.
// - A card hidden by Hide zeros carries aria-hidden="true" (only zero
//   cards at fan home are ever hidden; displacing one reveals it).
//
// So, on the tool page: card count equals the input's digit count, card
// values sum to the input number, and every hidden card's value is 0
// (hidden zero cards never contribute to the total). Note this is stated
// against card VALUES, not visible digits: hiding an internal zero tile
// uncovers the trailing zero of the card behind it (405 hidden still
// reads 405), which is correct physical arrow-card behavior.
const fanStatus = extract((state) => {
  const { document } = state
  if (state.window.location.pathname !== '/') return 'ok'
  const workspace = document.querySelector('[aria-label="Draggable place value cards"]')
  if (!workspace) return 'ok' // mid-navigation / layout switch
  const input = document.querySelector<HTMLInputElement>('#number-input')
  if (!input) return 'ok' // toolbar/mobile input remounting on resize
  const cards = Array.from(workspace.querySelectorAll('[aria-label$="place value card. Use arrow keys to move it."]'))
  const digits = input.value.replace(/[^0-9]/g, '')
  if (digits === '') {
    return cards.length === 0 ? 'ok' : `empty input but ${cards.length} cards rendered`
  }
  if (cards.length !== digits.length) {
    return `input ${digits} has ${digits.length} digits but ${cards.length} cards rendered`
  }
  let sum = 0
  for (const card of cards) {
    const label = card.getAttribute('aria-label') ?? ''
    const labelValue = label.split(' ')[0].replace(/,/g, '')
    const textValue = (card.textContent ?? '').trim().replace(/,/g, '')
    if (!/^[0-9]+$/.test(labelValue)) return `unparseable card label "${label}"`
    if (textValue !== labelValue) {
      return `card text "${textValue}" does not match its label value "${labelValue}"`
    }
    const value = Number(labelValue)
    if (value !== 0 && !/^[1-9]0*$/.test(labelValue)) {
      return `card value ${labelValue} is not a single digit times a place value`
    }
    if (card.getAttribute('aria-hidden') === 'true' && value !== 0) {
      return `hidden card contributes ${value} to the total`
    }
    sum += value
  }
  if (sum !== Number(digits)) {
    return `card values sum to ${sum} but input shows ${digits}`
  }
  return 'ok'
})
export const fanMatchesInput = always(() => fanStatus.current === 'ok')

// Zero toggle labeling invariant (design audit, owner feedback
// 2027-01-01): the button label names the next action and aria-pressed
// carries the state; there is no visible state readout. "Hide zeros"
// pairs with aria-pressed="false"; "Show zeros" pairs with
// aria-pressed="true", on both breakpoints. Mobile accessible names start
// with the visible label (for example "Mix, scatter the cards"), and the
// random range options are radios labeled "Up to X" with exactly one
// checked; the filtered click actions above need no changes for those
// renames, since no excluded label was renamed.
const zeroToggleStatus = extract((state) => {
  const { document } = state
  if (state.window.location.pathname !== '/') return 'ok'
  const toggle = Array.from(document.querySelectorAll('button')).find((button) =>
    /Hide zeros|Show zeros/.test(button.textContent ?? '')
  )
  if (!toggle) return 'ok' // toolbar/action bar remounting on resize
  // Desktop stacks both labels in one grid cell for constant width; the
  // visible one is the span without the invisible class. Mobile renders a
  // single label span.
  const label =
    Array.from(toggle.querySelectorAll('span'))
      .find(
        (span) =>
          !span.classList.contains('invisible') && ['Hide zeros', 'Show zeros'].includes(span.textContent?.trim() ?? '')
      )
      ?.textContent?.trim() ?? toggle.textContent?.trim()
  const pressed = toggle.getAttribute('aria-pressed')
  if (label === 'Hide zeros' && pressed !== 'false') {
    return `toggle offers "Hide zeros" but aria-pressed is "${pressed}"`
  }
  if (label === 'Show zeros' && pressed !== 'true') {
    return `toggle offers "Show zeros" but aria-pressed is "${pressed}"`
  }
  const readout = Array.from(document.querySelectorAll('p, span')).find((el) =>
    ['Zeros shown', 'Zeros hidden'].includes(el.textContent?.trim() ?? '')
  )
  if (readout) return 'visible zero-state readout rendered'
  return 'ok'
})
export const zeroToggleLabelMatchesState = always(() => zeroToggleStatus.current === 'ok')
