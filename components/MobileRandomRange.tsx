'use client'

import { ArrowClockwise, CaretDown, Check } from '@phosphor-icons/react'
import { useHeaderContext } from '@/lib/useHeaderContext'
import { PLACE_VALUES, RANDOM_NUMBER_TYPE } from '@/lib/constants'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

const baloo = { fontFamily: 'var(--font-baloo), system-ui, sans-serif' } as const

const onePlaceValue = PLACE_VALUES[0]
const tenPlaceValue = PLACE_VALUES[1]
const excludedPlaceValues = [onePlaceValue, tenPlaceValue]
const randomNumberRangeKeys = Object.values(PLACE_VALUES).filter((value) => !excludedPlaceValues.includes(value))

/**
 * Mobile-only random number range control for the More bottom sheet.
 *
 * The desktop popover opens as a small overlapping card, which is cramped on
 * a phone. Here the options expand inline as a vertical list of full-width
 * 48px rows inside the sheet instead. Desktop (Toolbar + RandomNumberPopover)
 * is untouched; this component only renders inside MobileMoreMenu.
 *
 * The collapsed row shows the current range ("Up to 1,000,000") in its
 * button, so the setting is readable without expanding, and the options are
 * a radio group: one range is always selected.
 */
export function MobileRandomRange() {
  const {
    showRandomRange,
    setShowRandomRange,
    randomNumberRange,
    handleRandomNumberRange,
    handleResetRandomNumberRange,
    setRandomNumberType,
    randomNumberType,
  } = useHeaderContext()

  const currentRangeLabel = `Up to ${randomNumberRange[1].toLocaleString()}`

  function handleRadioKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End']
    if (!keys.includes(e.key)) return
    e.preventDefault()
    const radios = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'))
    const currentIndex = radios.indexOf(document.activeElement as HTMLButtonElement)
    let nextIndex = currentIndex
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % radios.length
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + radios.length) % radios.length
    if (e.key === 'Home') nextIndex = 0
    if (e.key === 'End') nextIndex = radios.length - 1
    radios[nextIndex]?.focus()
    handleRandomNumberRange([randomNumberRange[0], randomNumberRangeKeys[nextIndex]])
    setShowRandomRange(false)
  }

  return (
    <div className="border-b">
      <div className="flex min-h-14 items-center justify-between gap-4 py-2">
        <span
          className="text-[15px] font-medium text-[#2B2118] dark:text-[#FFF6EC]"
          id="mobile-random-range-label"
          style={baloo}
        >
          Random number range
        </span>
        <button
          type="button"
          aria-label={`${currentRangeLabel}, change random number range`}
          aria-expanded={showRandomRange}
          aria-controls="mobile-random-range-options"
          onClick={() => setShowRandomRange(!showRandomRange)}
          title={`${currentRangeLabel}, change random number range`}
          style={baloo}
          className="flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border-2 border-[#2B2118]/20 px-3 text-sm font-semibold whitespace-nowrap text-[#2B2118] transition-colors hover:border-[#2B2118] active:bg-[#2B2118]/5 dark:border-[#5a4a3a] dark:text-[#FFF6EC] dark:hover:border-[#FFF6EC] dark:active:bg-[#FFF6EC]/10"
        >
          {currentRangeLabel}
          <CaretDown
            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${showRandomRange ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {showRandomRange && (
        <div id="mobile-random-range-options" className="pb-4">
          <div
            role="radiogroup"
            aria-labelledby="mobile-random-range-label"
            onKeyDown={handleRadioKeyDown}
            className="flex flex-col gap-1"
          >
            {randomNumberRangeKeys.map((value) => {
              const selected = randomNumberRange[1] === value
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    handleRandomNumberRange([randomNumberRange[0], value])
                    setShowRandomRange(false)
                  }}
                  title={`Up to ${value.toLocaleString()}`}
                  style={baloo}
                  className={`flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold whitespace-nowrap transition-colors ${
                    selected
                      ? 'border-[#2B2118] dark:border-[#5a4a3a] bg-[#2B2118] dark:bg-[#FFF6EC] text-white dark:text-[#2B2118] shadow-[0_3px_0_rgba(43,33,24,0.25)]'
                      : 'border-transparent text-[#2B2118] dark:text-[#FFF6EC] hover:border-[#2B2118]/20 dark:hover:border-[#5a4a3a]/30 hover:bg-[#2B2118]/5 dark:hover:bg-[#FFF6EC]/5 active:bg-[#2B2118]/10 dark:active:bg-[#FFF6EC]/10'
                  }`}
                >
                  <span>Up to {value.toLocaleString()}</span>
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
                    {selected && <Check className="h-5 w-5" aria-hidden="true" weight="bold" />}
                  </span>
                </button>
              )
            })}
          </div>

          <Separator className="my-3 bg-[#2B2118]/10 dark:bg-[#FFF6EC]/10" />

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <Switch
                id="mobile-include-zero"
                aria-describedby="mobile-zero-focus-hint"
                checked={randomNumberType === RANDOM_NUMBER_TYPE.ZERO_FOCUS}
                onCheckedChange={(checked) =>
                  setRandomNumberType(checked ? RANDOM_NUMBER_TYPE.ZERO_FOCUS : RANDOM_NUMBER_TYPE.BASIC)
                }
              />
              <Label
                htmlFor="mobile-include-zero"
                className="text-sm font-semibold text-[#2B2118] dark:text-[#FFF6EC]"
                style={baloo}
              >
                Zero focus
              </Label>
            </div>

            <button
              type="button"
              onClick={handleResetRandomNumberRange}
              title="Reset range"
              style={baloo}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold whitespace-nowrap text-[#6B5D4F] transition-colors hover:bg-[#2B2118]/5 hover:text-[#2B2118] dark:text-[#C9BBA8] dark:hover:bg-[#FFF6EC]/5 dark:hover:text-[#FFF6EC]"
            >
              <ArrowClockwise className="h-4 w-4 text-[#C14E33]" aria-hidden="true" weight="bold" />
              Reset range
            </button>
          </div>
          <p
            id="mobile-zero-focus-hint"
            className="px-1 pt-1 text-[12px] leading-4 whitespace-nowrap text-[#6B5D4F] dark:text-[#C9BBA8]"
            style={baloo}
          >
            Zero focus: every roll includes a zero.
          </p>
        </div>
      )}
    </div>
  )
}
