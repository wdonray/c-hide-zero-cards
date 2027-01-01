import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CaretDown, ArrowClockwise, Check } from '@phosphor-icons/react'
import { useHeaderContext } from '@/lib/useHeaderContext'
import { PLACE_VALUES } from '@/lib/constants'
import { RANDOM_NUMBER_TYPE } from '@/lib/constants'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

const baloo = { fontFamily: 'var(--font-baloo), system-ui, sans-serif' } as const

export function RandomNumberPopover() {
  const {
    showRandomRange,
    setShowRandomRange,
    randomNumberRange,
    handleRandomNumberRange,
    handleResetRandomNumberRange,
    setRandomNumberType,
    randomNumberType,
  } = useHeaderContext()

  const onePlaceValue = PLACE_VALUES[0]
  const tenPlaceValue = PLACE_VALUES[1]
  const excludedPlaceValues = [onePlaceValue, tenPlaceValue]
  const randomNumberRangeKeys = Object.values(PLACE_VALUES).filter((value) => !excludedPlaceValues.includes(value))

  // Every preset gets a full-width row in one uniform single-column grid.
  // The 3-column layout could not fit the longest labels ("Up to
  // 10,000,000" and up) without clipping a digit, which shows a wrong
  // number, and splitting short/long labels into two grids produced uneven
  // rows (issue #156). One column keeps every button the same size and
  // every label intact. The options are a radio group: one range is always
  // selected, and arrow keys move and select like native radios.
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
  }

  const renderPreset = (value: number) => {
    const selected = randomNumberRange[1] === value
    return (
      <button
        key={value}
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={() => handleRandomNumberRange([randomNumberRange[0], value])}
        title={`Up to ${value.toLocaleString()}`}
        className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2 text-left text-[15px] font-semibold whitespace-nowrap transition-all ${
          selected
            ? 'border-[#2B2118] dark:border-[#5a4a3a] bg-[#2B2118] dark:bg-[#FFF6EC] text-white dark:text-[#2B2118] shadow-[0_3px_0_rgba(43,33,24,0.3)]'
            : 'border-[#2B2118]/20 dark:border-[#5a4a3a]/30 bg-white dark:bg-[#1a1512] text-[#2B2118] dark:text-[#FFF6EC] hover:border-[#2B2118] dark:hover:border-[#5a4a3a] hover:bg-white dark:hover:bg-[#2a2118]'
        }`}
        style={baloo}
      >
        <span>Up to {value.toLocaleString()}</span>
        <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
          {selected && <Check className="h-5 w-5" weight="bold" />}
        </span>
      </button>
    )
  }

  return (
    <Popover open={showRandomRange} onOpenChange={setShowRandomRange}>
      <PopoverTrigger asChild>
        <button
          className="cursor-pointer inline-flex h-[64px] items-center justify-center gap-1 rounded-l-none rounded-r-full border-2 border-l-0 border-[#2B2118] dark:border-[#5a4a3a] bg-white dark:bg-[#2a2118] px-3 text-[15px] font-semibold whitespace-nowrap text-[#2B2118] dark:text-[#FFF6EC] transition-colors hover:bg-[#FFF6EC] dark:hover:bg-[#3a2f26] active:bg-[#FFEED5] dark:active:bg-[#4a3a2a]"
          style={{
            boxShadow: '0 3px 0 rgba(43, 33, 24, 0.15)',
            ...baloo,
          }}
          title="Range, set the random number range"
          aria-label="Range, set the random number range"
        >
          Range
          <CaretDown className="h-4 w-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 rounded-3xl border-2 border-[#2B2118] dark:border-[#5a4a3a] bg-[#FFF6EC] dark:bg-[#2a2118] p-5 shadow-[0_6px_0_rgba(43,33,24,0.15)]">
        <div className="grid gap-4">
          <h3 className="text-center text-[18px] font-bold text-[#2B2118] dark:text-[#FFF6EC]" style={baloo}>
            Random number range
          </h3>

          <div className="h-0.5 rounded-full bg-[#2B2118]/10 dark:bg-[#FFF6EC]/10" />

          <div className="grid gap-2">
            <div
              role="radiogroup"
              aria-label="Random number range"
              onKeyDown={handleRadioKeyDown}
              className="grid grid-cols-1 gap-2"
            >
              {randomNumberRangeKeys.map((value) => renderPreset(value))}
            </div>

            <div className="h-0.5 rounded-full bg-[#2B2118]/10 dark:bg-[#FFF6EC]/10" />

            <div className="grid grid-cols-2 items-center gap-2">
              <div className="flex items-center justify-center gap-2">
                <Switch
                  id="includeZero"
                  aria-describedby="zero-focus-hint"
                  checked={randomNumberType === RANDOM_NUMBER_TYPE.ZERO_FOCUS}
                  onCheckedChange={(checked) =>
                    setRandomNumberType(checked ? RANDOM_NUMBER_TYPE.ZERO_FOCUS : RANDOM_NUMBER_TYPE.BASIC)
                  }
                />
                <Label htmlFor="includeZero" className="text-sm font-semibold text-[#2B2118] dark:text-[#FFF6EC]">
                  Zero focus
                </Label>
              </div>

              <button
                type="button"
                onClick={handleResetRandomNumberRange}
                title="Reset range"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-transparent px-3 py-2 text-[15px] font-semibold whitespace-nowrap text-[#6B5D4F] dark:text-[#C9BBA8] transition-colors hover:border-[#2B2118]/20 dark:hover:border-[#5a4a3a]/30 hover:bg-white dark:hover:bg-[#1a1512] hover:text-[#2B2118] dark:hover:text-[#FFF6EC]"
                style={baloo}
              >
                <ArrowClockwise className="h-4 w-4" />
                Reset range
              </button>
            </div>
            <p
              id="zero-focus-hint"
              className="text-center text-[12px] leading-4 whitespace-nowrap text-[#6B5D4F] dark:text-[#C9BBA8]"
              style={baloo}
            >
              Zero focus: every roll includes a zero.
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
