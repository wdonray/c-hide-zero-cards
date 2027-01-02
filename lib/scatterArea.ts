/**
 * The Mix scatter region: the full visible strip between the bottom of the
 * sticky header (app header + toolbar + number input) and the top of the
 * footer (desktop) or the bottom action bar (mobile), full viewport width.
 * Measured live from the DOM at Mix press time (and re-measured on
 * re-scatter), so the scatter tracks the real layout on any screen size
 * instead of a fixed box. Cards never overlap the header, input, or footer.
 */

/** Bounding rect of the scatter region in viewport coordinates. */
export interface ScatterArea {
  x: number
  y: number
  width: number
  height: number
}

/** Stable ids on the sticky chrome framing the card area. */
export const APP_HEADER_ID = 'app-header'
export const APP_TOOLBAR_ID = 'app-toolbar'
export const NUMBER_INPUT_ID = 'number-input'
/** Wrapper around the number input plus its reserved hint line. */
export const NUMBER_INPUT_WRAP_ID = 'number-input-wrap'
export const APP_FOOTER_ID = 'app-footer'
export const MOBILE_ACTION_BAR_ID = 'mobile-action-bar'
/** Reserved strip above the mobile action bar for the disabled-toggle reason pill. */
export const MOBILE_ZERO_REASON_ID = 'mobile-zero-reason'

/**
 * Measure the scatter region from the visible chrome. The header side takes
 * the lowest visible bottom of the app header, toolbar, and number input
 * (the toolbar unmounts on mobile; a collapsed header measures zero height
 * and drops out); the footer side takes the highest visible top of the
 * footer (desktop; display:none on mobile), the mobile zero-reason strip,
 * and the mobile action bar (both unmounted on desktop). The number input
 * wrapper counts on the top side so scattered cards never cover the input's
 * hint line on mobile. The result is inset by 12px on every side so a
 * scattered card never touches a screen edge or the chrome. Returns null
 * when the region cannot be measured (SSR, or no visible chrome).
 */
export function measureScatterArea(): ScatterArea | null {
  if (typeof document === 'undefined' || typeof window === 'undefined') return null
  const rectOf = (id: string): DOMRect | null => {
    const el = document.getElementById(id)
    if (!el) return null
    const rect = el.getBoundingClientRect()
    return rect.width > 0 && rect.height > 0 ? rect : null
  }
  const topRects = [
    rectOf(APP_HEADER_ID),
    rectOf(APP_TOOLBAR_ID),
    rectOf(NUMBER_INPUT_ID),
    rectOf(NUMBER_INPUT_WRAP_ID),
  ].filter((rect): rect is DOMRect => rect !== null)
  const bottomRects = [rectOf(APP_FOOTER_ID), rectOf(MOBILE_ZERO_REASON_ID), rectOf(MOBILE_ACTION_BAR_ID)].filter(
    (rect): rect is DOMRect => rect !== null
  )
  if (topRects.length === 0 || bottomRects.length === 0) return null
  const top = Math.max(...topRects.map((rect) => rect.bottom))
  const bottom = Math.min(window.innerHeight, ...bottomRects.map((rect) => rect.top))
  const INSET_PX = 12
  const height = bottom - top - INSET_PX * 2
  const width = window.innerWidth - INSET_PX * 2
  if (height <= 0 || width <= 0) return null
  return { x: INSET_PX, y: top + INSET_PX, width, height }
}
