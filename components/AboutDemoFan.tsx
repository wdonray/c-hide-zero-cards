'use client'

import { useState } from 'react'
import { AboutFan } from '@/components/AboutFan'
import { COARSE_POINTER_TOUCH_TARGET } from '@/lib/constants'

const baloo = { fontFamily: 'var(--font-baloo), system-ui, sans-serif' } as const

/**
 * Interactive hero demo for /about: the real fan (2,609, chosen so the
 * tens zero card gives the toggle something to hide; hiding it
 * uncovers the full 600 card, the correct physical leak) with a
 * Hide zeros / Show zeros toggle. Toggle only, no drag: the full tool
 * at / is one tap away. Positions never shift when toggling, the button
 * keeps a constant width via stacked labels, and the fan itself is
 * decorative with a polite status for screen readers.
 */
const DEMO_CARDS = [
  { firstDigit: 2, placeValue: 1000 },
  { firstDigit: 6, placeValue: 100 },
  { firstDigit: 0, placeValue: 10 },
  { firstDigit: 9, placeValue: 1 },
]

export function AboutDemoFan() {
  const [showZeros, setShowZeros] = useState(true)

  return (
    <div className="space-y-5">
      <AboutFan
        cards={DEMO_CARDS}
        fontSize="clamp(40px, 11vw, 60px)"
        hideZeros={!showZeros}
        animateToggle
        className="py-2"
      />
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          aria-pressed={!showZeros}
          onClick={() => setShowZeros((value) => !value)}
          className={`inline-flex cursor-pointer items-center justify-center rounded-full border-2 border-[#2B2118]/15 bg-white px-6 py-3 text-base font-semibold text-[#2B2118] shadow-[0_4px_0_rgba(43,33,24,0.12)] transition-all hover:-translate-y-px active:translate-y-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C14E33] dark:border-[#5a4a3a]/50 dark:bg-[#1a1512] dark:text-[#FFF6EC] ${COARSE_POINTER_TOUCH_TARGET}`}
          style={baloo}
        >
          <span className="grid">
            <span className={`[grid-area:1/1] whitespace-nowrap ${showZeros ? '' : 'invisible'}`}>Hide zeros</span>
            <span className={`[grid-area:1/1] whitespace-nowrap ${showZeros ? 'invisible' : ''}`}>Show zeros</span>
          </span>
        </button>
        <p className="text-sm text-[#6B5D4F] dark:text-[#C9BBA8]">Try it on 2,609. The zero card hides in place.</p>
        <p className="sr-only" role="status">
          {showZeros
            ? 'Showing 2,609 with all cards visible.'
            : 'Zeros hidden. The tens zero card is hidden in place and the full 600 card is uncovered.'}
        </p>
      </div>
    </div>
  )
}
