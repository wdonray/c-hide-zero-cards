'use client'

import { type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { DiceSix, Shuffle, ArrowClockwise, X, Eye, EyeSlash } from '@phosphor-icons/react'
import { Layers } from 'lucide-react'
import { useHeaderContext } from '@/lib/useHeaderContext'
import { useIsMobile } from '@/lib/useIsMobile'
import { MobileMoreMenu } from './MobileMoreMenu'
import { ZeroStateIndicator } from './ZeroStateIndicator'
import { MOBILE_ACTION_BAR_ID, MOBILE_ZERO_STATE_ID } from '@/lib/scatterArea'
import { cn } from '@/lib/utils'

function BarButton({
  label,
  accessibleName,
  onClick,
  disabled,
  primary,
  ghost,
  describedBy,
  children,
}: {
  label: string
  /**
   * Accessible name. It always starts with the visible label (WCAG 2.5.3
   * Label in Name), so voice control users can say what they see:
   * "Mix, scatter the cards".
   */
  accessibleName: string
  onClick?: () => void
  disabled?: boolean
  primary?: boolean
  ghost?: boolean
  describedBy?: string
  children: ReactNode
}) {
  return (
    <button
      type="button"
      title={accessibleName}
      aria-label={accessibleName}
      aria-describedby={describedBy}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border-2 border-transparent px-1 transition-all hover:text-[#2B2118] dark:hover:text-[#FFF6EC] disabled:pointer-events-none disabled:opacity-40',
        // Muted label color only when not primary: the primary button keeps
        // white text in both themes (dark: would otherwise override it).
        !primary && 'text-[#6B5D4F] dark:text-[#C9BBA8]',
        primary && 'border-[#8F3520] bg-[#C14E33] text-white hover:text-white',
        ghost && 'text-[#6B5D4F] dark:text-[#C9BBA8]'
      )}
      style={
        primary
          ? { boxShadow: '0 3px 0 #8F3520', fontFamily: 'var(--font-baloo), system-ui, sans-serif' }
          : { fontFamily: 'var(--font-baloo), system-ui, sans-serif' }
      }
    >
      {children}
      <span
        className={`text-center leading-tight font-semibold ${label.includes(' ') ? 'text-[10px]' : 'text-[11px] whitespace-nowrap'}`}
      >
        {label}
      </span>
    </button>
  )
}

const ICON_CLASS = 'h-5 w-5'

/**
 * Bottom-anchored action bar for mobile (< 768px): thumb-reachable, with
 * icon + text labels (icon-only buttons have no hover tooltips on touch, so
 * labels carry the meaning). Carries the same actions as the desktop
 * toolbar, which is unmounted on mobile to keep a single instance of each
 * control in the DOM. Hide zeros is the one coral primary action, matching
 * desktop; Roll is secondary on both.
 */
export function MobileActionBar() {
  const isMobile = useIsMobile()
  const pathname = usePathname()
  const {
    handleRandomNumber,
    isDiceRolling,
    toggleZeroCards,
    showZeroCards,
    handleRandomizeCardPosition,
    handleResetCardPosition,
    cardsMoved,
    inputNumber,
    setInputNumber,
    focusNumberInput,
    setShowNumberFormsDialog,
  } = useHeaderContext()

  // Unmounted (not CSS-hidden) off-mobile so the desktop toolbar remains the
  // only instance of these controls in the DOM and accessibility tree.
  if (!isMobile) return null

  // The /version, /analytics, /privacy, /terms, and /about pages are informational;
  // the card actions are meaningless there, so the bar stays out of the way.
  if (
    pathname === '/version' ||
    pathname === '/analytics' ||
    pathname === '/privacy' ||
    pathname === '/terms' ||
    pathname === '/about'
  )
    return null

  function handleClearInput() {
    setInputNumber(null)
    focusNumberInput()
  }

  // The toggle label names the next action; the readout pill above the bar
  // names the current state. While cards are moved the toggle is disabled,
  // and the reason joins that pill, visible on touch devices where a
  // tooltip would never show. The pill overlays the workspace bottom edge
  // instead of taking a layout row of its own (owner feedback 2027-01-01,
  // matching the desktop hint-line readout).
  const zeroActionLabel = showZeroCards ? 'Hide zeros' : 'Show zeros'
  const zeroDisabledReason = cardsMoved && inputNumber ? `Reset cards to ${showZeroCards ? 'hide' : 'show'} zeros` : ''

  return (
    <>
      <nav
        id={MOBILE_ACTION_BAR_ID}
        aria-label="Quick actions"
        className="relative z-50 w-full shrink-0 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden"
      >
        {/* Zero-state readout pill, overlaid above the bar and centered
            over the Hide zeros column (second of seven), so it adds no
            layout row and never shifts the fan or the bar. While cards
            are moved the pill centers on screen to fit the reason. The
            scatter area measures from this overlay's top edge, so mixed
            cards never cover it. */}
        <div
          id={MOBILE_ZERO_STATE_ID}
          className="pointer-events-none absolute inset-x-0 bottom-full flex h-7 items-center"
          style={{ fontFamily: 'var(--font-baloo), system-ui, sans-serif' }}
        >
          <div
            className={`absolute flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#E8DCC8] bg-[#FFF6EC] px-3 py-0.5 whitespace-nowrap shadow-sm dark:border-[#5a4a3a] dark:bg-[#1a1512] ${
              zeroDisabledReason ? 'left-1/2' : 'left-[22.5%]'
            }`}
          >
            <ZeroStateIndicator className="w-[76px] shrink-0 text-center text-[12px]" />
            {zeroDisabledReason && (
              <span
                id="zero-toggle-reason"
                className="text-[12px] leading-5 font-semibold whitespace-nowrap text-[#6B5D4F] dark:text-[#C9BBA8]"
              >
                {zeroDisabledReason}
              </span>
            )}
          </div>
        </div>
        <div className="grid grid-cols-7 gap-0.5 px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),0.375rem)]">
          <BarButton
            label="Roll"
            accessibleName="Roll, random number"
            onClick={handleRandomNumber}
            disabled={isDiceRolling}
          >
            <DiceSix weight="fill" className={cn('h-6 w-6', isDiceRolling && 'animate-dice-roll')} aria-hidden="true" />
          </BarButton>
          {/* Fan-home-only control (owner decision 2026-10-16, issue #141):
              disabled while cards are scattered, when the toggle would be a
              visual no-op. Coral primary, matching desktop. */}
          <BarButton
            label={zeroActionLabel}
            accessibleName={zeroActionLabel}
            onClick={toggleZeroCards}
            disabled={!inputNumber || cardsMoved}
            describedBy={zeroDisabledReason ? 'zero-toggle-reason' : undefined}
            primary
          >
            {showZeroCards ? (
              <EyeSlash className={ICON_CLASS} aria-hidden="true" />
            ) : (
              <Eye className={ICON_CLASS} aria-hidden="true" />
            )}
          </BarButton>
          <BarButton
            label="Mix"
            accessibleName="Mix, scatter the cards"
            onClick={handleRandomizeCardPosition}
            disabled={!inputNumber}
          >
            <Shuffle className={ICON_CLASS} aria-hidden="true" />
          </BarButton>
          <BarButton
            label="Reset"
            accessibleName="Reset, return cards to the fan"
            onClick={handleResetCardPosition}
            disabled={!inputNumber || !cardsMoved}
          >
            <ArrowClockwise className={ICON_CLASS} aria-hidden="true" />
          </BarButton>
          <BarButton
            label="Clear"
            accessibleName="Clear, remove the number"
            onClick={handleClearInput}
            disabled={!inputNumber}
            ghost
          >
            <X className={cn(ICON_CLASS, 'text-[#C14E33]')} aria-hidden="true" />
          </BarButton>
          <BarButton
            label="Forms"
            accessibleName="Forms, ways to write the number"
            onClick={() => setShowNumberFormsDialog(true)}
            disabled={!inputNumber}
          >
            <Layers className={ICON_CLASS} aria-hidden="true" />
          </BarButton>
          <MobileMoreMenu
            triggerClassName="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl px-1 text-[#6B5D4F] transition-colors hover:text-[#2B2118] dark:text-[#C9BBA8] dark:hover:text-[#FFF6EC]"
            iconClassName={ICON_CLASS}
          />
        </div>
      </nav>
    </>
  )
}
