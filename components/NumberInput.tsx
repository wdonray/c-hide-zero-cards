import { Input } from '@/components/ui/input'
import { MAX_NUMBER } from '@/lib/constants'
import { NUMBER_INPUT_WRAP_ID } from '@/lib/scatterArea'
import { useMemo, useState, forwardRef, useImperativeHandle, useRef } from 'react'

interface NumberInputProps {
  value: number | null
  onChange: (value: number | null) => void
}

export interface NumberInputRef {
  focus: () => void
}

const HINT_ID = 'number-input-hint'
const HINT_TEXT = 'Numbers from 1 to 1,000,000,000'
const ERROR_TEXT = 'Enter a number from 1 to 1,000,000,000'

export const NumberInput = forwardRef<NumberInputRef, NumberInputProps>(({ value, onChange }, ref) => {
  const [isTouched, setIsTouched] = useState(false)
  const [hasError, setHasError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // One-way latch: stop the attention pulse once a number has been entered.
  // Adjusted during render (React's endorsed pattern for prop-derived state)
  // instead of an effect: no cascading render, identical behavior.
  if (value && !isTouched) {
    setIsTouched(true)
  }

  // A value change from outside (Roll, Clear, first-load seed) supersedes a
  // rejected entry, so its error clears with it.
  const [prevValue, setPrevValue] = useState(value)
  if (value !== prevValue) {
    setPrevValue(value)
    if (hasError) setHasError(false)
  }

  useImperativeHandle(ref, () => ({
    focus: () => {
      inputRef.current?.focus()
    },
  }))

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const inputValue = e.target.value
    const cleanValue = inputValue.replace(/[^\d]/g, '')

    if (!cleanValue) {
      // Deleting everything clears the number. Typing only non-digits is a
      // rejected entry instead: keep the current number and show the error.
      if (inputValue === '') {
        setHasError(false)
        onChange(null)
      } else {
        setHasError(true)
      }
      return
    }

    const numValue = Number(cleanValue)
    if (!isNaN(numValue) && numValue >= 1 && numValue <= MAX_NUMBER) {
      setHasError(false)
      onChange(numValue)
    } else {
      // Out of range (0, or over one billion): the entry is rejected and the
      // current number stays, with the hint line turning into error text.
      setHasError(true)
    }
  }

  const formattedNumber = useMemo(() => {
    if (!value) return ''
    return value.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })
  }, [value])

  return (
    // The hint line below the input is always rendered at a fixed height,
    // so the hint becoming error text never shifts the toolbar or the fan.
    // It is centered on the input and wider than it if needed, without
    // widening the toolbar row. pb-6 puts the hint on the toolbar's shared
    // hint line: the 56px input centers in the 64px button row (mt-1), and
    // the hint sits directly below that row, level with the zero-state
    // readout under the Hide zeros button. One hint line total, no extra
    // readout row under the toolbar (owner feedback 2027-01-01).
    <div id={NUMBER_INPUT_WRAP_ID} className="relative mt-1 shrink-0 pb-6">
      <Input
        ref={inputRef}
        id="number-input"
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        enterKeyHint="done"
        value={formattedNumber}
        placeholder="Type a number"
        onChange={handleInputChange}
        aria-label="Type a number"
        aria-invalid={hasError || undefined}
        aria-describedby={HINT_ID}
        className={`!h-[56px] !w-[230px] !rounded-full !border-2 !border-[#2B2118] !bg-white !px-6 !text-center !text-[26px] !font-bold !text-[#2B2118] placeholder:!text-[18px] placeholder:!font-medium placeholder:!text-[#6B5D4F] focus:!border-[#C14E33] dark:!border-[#5a4a3a] dark:!bg-[#2a2118] dark:!text-[#FFF6EC] dark:placeholder:!text-[#C9BBA8] dark:focus:!border-[#FF8A6B] ${hasError ? '!border-[#B42318] dark:!border-[#FF9D8A]' : ''} ${!isTouched ? 'animate-pulse' : ''}`}
        style={{
          fontFamily: 'var(--font-baloo), system-ui, sans-serif',
          boxShadow: 'inset 0 2px 6px rgba(43, 33, 24, 0.06)',
        }}
      />
      <p
        id={HINT_ID}
        role={hasError ? 'alert' : undefined}
        className={`absolute inset-x-0 bottom-0 h-5 text-center text-[12px] leading-5 whitespace-nowrap ${
          hasError ? 'font-semibold text-[#B42318] dark:text-[#FF9D8A]' : 'text-[#6B5D4F] dark:text-[#C9BBA8]'
        }`}
        style={{ fontFamily: 'var(--font-baloo), system-ui, sans-serif' }}
      >
        {hasError ? ERROR_TEXT : HINT_TEXT}
      </p>
    </div>
  )
})

NumberInput.displayName = 'NumberInput'
