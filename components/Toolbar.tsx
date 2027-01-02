'use client'

import { usePathname } from 'next/navigation'
import { useHeaderContext } from '@/lib/useHeaderContext'
import { useIsMobile } from '@/lib/useIsMobile'
import { NumberInput } from '@/components/NumberInput'
import { ZeroStateIndicator } from '@/components/ZeroStateIndicator'
import { DiceSix, ArrowClockwise, Shuffle, X, Eye, EyeSlash } from '@phosphor-icons/react'
import { Layers } from 'lucide-react'
import { RandomNumberPopover } from './RandomNumberPopover'
import { APP_TOOLBAR_ID } from '@/lib/scatterArea'

// Tightened padding and gaps (design audit) so the whole toolbar, Ways to
// write it included, fits on one row at 1280px instead of orphaning the
// last button onto a second row.
const pillBase =
  'cursor-pointer inline-flex h-[64px] shrink-0 items-center gap-2 rounded-full border-2 border-[#2B2118] dark:border-[#5a4a3a] bg-white dark:bg-[#2a2118] px-[18px] text-[18px] font-semibold whitespace-nowrap text-[#2B2118] dark:text-[#FFF6EC] transition-all hover:-translate-y-px active:translate-y-[2px] disabled:opacity-40 disabled:pointer-events-none'

const pillShadow = '0 3px 0 rgba(43, 33, 24, 0.15)'

const ghostBase =
  'cursor-pointer inline-flex h-[64px] shrink-0 items-center gap-2 rounded-full border-2 border-transparent bg-transparent px-[18px] text-[18px] font-semibold whitespace-nowrap transition-all hover:-translate-y-px active:translate-y-[2px] disabled:opacity-40 disabled:pointer-events-none'

const baloo = { fontFamily: 'var(--font-baloo), system-ui, sans-serif' } as const

export function Toolbar() {
  const isMobile = useIsMobile()
  const pathname = usePathname()
  const {
    handleRandomNumber,
    isDiceRolling,
    handleRandomizeCardPosition,
    handleResetCardPosition,
    inputNumber,
    setInputNumber,
    showZeroCards,
    toggleZeroCards,
    setShowNumberFormsDialog,
    cardsMoved,
    focusNumberInput,
    numberInputRef,
  } = useHeaderContext()

  function handleClearInput() {
    setInputNumber(null)
    focusNumberInput()
  }

  // The /version, /analytics, /privacy, /terms, and /about pages are informational;
  // the card actions are meaningless there, so the toolbar unmounts
  // entirely (same pattern as the mobile action bar).
  if (
    pathname === '/version' ||
    pathname === '/analytics' ||
    pathname === '/privacy' ||
    pathname === '/terms' ||
    pathname === '/about'
  )
    return null

  // On mobile the top toolbar is superseded by the bottom action bar
  // (MobileActionBar), which carries the same actions with visible labels.
  if (isMobile) return null

  // The toggle label names the next action; the readout on the shared hint
  // line under the button names the current state. While cards are moved
  // the toggle is disabled, and the reason sits on that same hint line
  // under Reset (the button to press), visible without a tooltip. The
  // readout adds no row of its own under the toolbar (owner feedback
  // 2027-01-01: the extra off-center row looked silly).
  const zeroActionLabel = showZeroCards ? 'Hide zeros' : 'Show zeros'
  const zeroDisabledReason = cardsMoved && inputNumber ? `Reset cards to ${showZeroCards ? 'hide' : 'show'} zeros` : ''

  return (
    <div id={APP_TOOLBAR_ID} className="w-full bg-[#FFF6EC] dark:bg-[#1a1512]">
      <div className="flex flex-wrap items-start justify-center gap-2.5 px-4 pt-4 pb-2" style={baloo}>
        <NumberInput ref={numberInputRef} value={inputNumber} onChange={setInputNumber} />

        {/* Hide zeros is a fan-home-only control (owner decision 2026-10-16,
            issue #141): with cards scattered the toggle would be a visual
            no-op (displacing a zero card reveals it), so it is disabled with
            the reason on the hint line under Reset. The preference itself
            persists and auto-restores when the cards return home. It is the
            one coral primary action, on desktop and mobile alike. The
            wrapper reserves the shared hint line (pb-5, level with the input hint) so the zero-state
            readout centers under the button, level with the input hint,
            without adding a row or shifting anything on toggle. */}
        <div className="relative shrink-0 pb-5">
          <button
            onClick={toggleZeroCards}
            disabled={!inputNumber || cardsMoved}
            title={zeroDisabledReason || zeroActionLabel}
            aria-describedby={zeroDisabledReason ? 'zero-toggle-reason' : undefined}
            className="inline-flex h-[64px] shrink-0 items-center gap-2 rounded-full border-2 border-[#8F3520] bg-[#C14E33] px-[18px] text-[18px] font-semibold whitespace-nowrap text-white transition-all hover:-translate-y-px active:translate-y-[2px] disabled:opacity-40 disabled:pointer-events-none"
            style={{ ...baloo, boxShadow: '0 4px 0 #8F3520' }}
          >
            {showZeroCards ? <EyeSlash className="h-6 w-6" /> : <Eye className="h-6 w-6" />}
            {/* Both labels share one grid cell, sized to the wider one, so the
              button keeps a constant width across toggles and the centered
              toolbar never reflows (issue #152). The hidden label is invisible
              (not unmounted) so its width still counts. The visible label is
              the next action: zeros shown offers "Hide zeros". */}
            <span className="grid items-center">
              <span
                aria-hidden={!showZeroCards}
                className={`[grid-area:1/1] whitespace-nowrap ${showZeroCards ? '' : 'invisible'}`}
              >
                Hide zeros
              </span>
              <span
                aria-hidden={showZeroCards}
                className={`[grid-area:1/1] whitespace-nowrap ${showZeroCards ? 'invisible' : ''}`}
              >
                Show zeros
              </span>
            </span>
          </button>
          <ZeroStateIndicator className="absolute inset-x-0 bottom-0 h-5 text-center whitespace-nowrap" />
        </div>

        <div className="inline-flex shrink-0 items-center" role="group" aria-label="Roll random number">
          <button
            onClick={handleRandomNumber}
            disabled={isDiceRolling}
            title="Roll, random number"
            className="inline-flex h-[64px] items-center gap-2 rounded-l-full rounded-r-none border-2 border-r-0 border-[#2B2118] dark:border-[#5a4a3a] bg-white dark:bg-[#2a2118] px-[18px] text-[18px] font-semibold whitespace-nowrap text-[#2B2118] dark:text-[#FFF6EC] transition-colors hover:bg-[#FFF6EC] dark:hover:bg-[#3a2f26] active:bg-[#FFEED5] dark:active:bg-[#4a3a2a] disabled:opacity-40 disabled:pointer-events-none"
            style={{ ...baloo, boxShadow: pillShadow }}
          >
            <DiceSix weight="fill" className={`h-7 w-7 ${isDiceRolling ? 'animate-dice-roll' : ''}`} />
            Roll
          </button>
          <RandomNumberPopover />
        </div>

        <button
          onClick={handleRandomizeCardPosition}
          disabled={!inputNumber}
          title="Mix, scatter the cards"
          className={pillBase}
          style={{ ...baloo, boxShadow: pillShadow }}
        >
          <Shuffle className="h-6 w-6" />
          Mix
        </button>

        {/* The disabled-toggle reason lives on the shared hint line under
            Reset, the button that fixes it. Reserved by the same pb-5
            wrapper, so it appearing never shifts the toolbar or the fan. */}
        <div className="relative shrink-0 pb-5">
          <button
            onClick={handleResetCardPosition}
            disabled={!inputNumber || !cardsMoved}
            title="Reset, return cards to the fan"
            className={pillBase}
            style={{ ...baloo, boxShadow: pillShadow }}
          >
            <ArrowClockwise className="h-6 w-6" />
            Reset
          </button>
          {zeroDisabledReason && (
            <span
              id="zero-toggle-reason"
              className="absolute bottom-0 left-1/2 h-5 -translate-x-1/2 text-[13px] leading-5 font-semibold whitespace-nowrap text-[#6B5D4F] dark:text-[#C9BBA8]"
            >
              {zeroDisabledReason}
            </span>
          )}
        </div>

        <button
          onClick={handleClearInput}
          disabled={!inputNumber}
          title="Clear, remove the number"
          className={ghostBase}
          style={baloo}
        >
          <X className="h-6 w-6 text-[#C14E33]" />
          <span className="text-[#6B5D4F] dark:text-[#FFF6EC]">Clear</span>
        </button>

        <button
          onClick={() => setShowNumberFormsDialog(true)}
          disabled={!inputNumber}
          title={
            inputNumber
              ? `Ways to write it, number forms for ${inputNumber.toLocaleString()}`
              : 'Ways to write it, number forms'
          }
          className={pillBase}
          style={{ ...baloo, boxShadow: pillShadow }}
        >
          <Layers className="h-6 w-6" />
          Ways to write it
        </button>
      </div>
    </div>
  )
}
