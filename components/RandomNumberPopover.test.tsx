import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { RandomNumberPopover } from './RandomNumberPopover'
import { RANDOM_NUMBER_TYPE } from '@/lib/constants'

vi.mock('@/lib/useHeaderContext', () => ({
  useHeaderContext: vi.fn(),
}))

import { useHeaderContext } from '@/lib/useHeaderContext'

const mockUseHeaderContext = vi.mocked(useHeaderContext)

function mockContext(overrides: Record<string, unknown> = {}) {
  mockUseHeaderContext.mockReturnValue({
    showRandomRange: true,
    setShowRandomRange: vi.fn(),
    randomNumberRange: [1, 1000000],
    handleRandomNumberRange: vi.fn(),
    handleResetRandomNumberRange: vi.fn(),
    setRandomNumberType: vi.fn(),
    randomNumberType: RANDOM_NUMBER_TYPE.BASIC,
    ...overrides,
  } as unknown as ReturnType<typeof useHeaderContext>)
}

beforeEach(() => {
  vi.clearAllMocks()
  mockContext()
})

describe('RandomNumberPopover', () => {
  it('renders the range presets and marks the active one', () => {
    render(<RandomNumberPopover />)
    expect(screen.getByText('Random number range')).toBeInTheDocument()
    // Options are radios labeled "Up to X"; exactly one is checked.
    const group = screen.getByRole('radiogroup', { name: 'Random number range' })
    expect(group).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Up to 1,000,000' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: 'Up to 100' })).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByRole('radio', { name: 'Up to 1,000' })).toBeInTheDocument()
  })

  it('applies a preset range when clicked', () => {
    const handleRandomNumberRange = vi.fn()
    mockContext({ handleRandomNumberRange })
    render(<RandomNumberPopover />)
    fireEvent.click(screen.getByRole('radio', { name: 'Up to 100' }))
    expect(handleRandomNumberRange).toHaveBeenCalledWith([1, 100])
  })

  it('toggles zero-focus mode via the switch', () => {
    const setRandomNumberType = vi.fn()
    mockContext({ setRandomNumberType })
    render(<RandomNumberPopover />)
    const toggle = screen.getByRole('switch')
    expect(toggle).toHaveAttribute('data-state', 'unchecked')
    fireEvent.click(toggle)
    expect(setRandomNumberType).toHaveBeenCalledWith(RANDOM_NUMBER_TYPE.ZERO_FOCUS)
  })

  it('shows the switch checked in zero-focus mode and toggles back to basic', () => {
    const setRandomNumberType = vi.fn()
    mockContext({ setRandomNumberType, randomNumberType: RANDOM_NUMBER_TYPE.ZERO_FOCUS })
    render(<RandomNumberPopover />)
    const toggle = screen.getByRole('switch')
    expect(toggle).toHaveAttribute('data-state', 'checked')
    fireEvent.click(toggle)
    expect(setRandomNumberType).toHaveBeenCalledWith(RANDOM_NUMBER_TYPE.BASIC)
  })

  it('resets the range via the reset button', () => {
    const handleResetRandomNumberRange = vi.fn()
    mockContext({ handleResetRandomNumberRange })
    render(<RandomNumberPopover />)
    fireEvent.click(screen.getByRole('button', { name: 'Reset range' }))
    expect(handleResetRandomNumberRange).toHaveBeenCalledTimes(1)
  })
})

describe('RandomNumberPopover zero focus hint and radio keys', () => {
  it('explains zero focus in one line under the switch', () => {
    render(<RandomNumberPopover />)
    expect(screen.getByText('Zero focus: every roll includes a zero.')).toBeInTheDocument()
    expect(screen.getByRole('switch')).toHaveAttribute('aria-describedby', 'zero-focus-hint')
  })

  it('arrow keys move focus and select the next range', () => {
    const handleRandomNumberRange = vi.fn()
    mockContext({ handleRandomNumberRange })
    render(<RandomNumberPopover />)
    const first = screen.getByRole('radio', { name: 'Up to 100' })
    first.focus()
    fireEvent.keyDown(first, { key: 'ArrowDown' })
    expect(handleRandomNumberRange).toHaveBeenLastCalledWith([1, 1000])
    expect(screen.getByRole('radio', { name: 'Up to 1,000' })).toHaveFocus()
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowRight' })
    expect(handleRandomNumberRange).toHaveBeenLastCalledWith([1, 10000])
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowUp' })
    expect(handleRandomNumberRange).toHaveBeenLastCalledWith([1, 1000])
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowLeft' })
    expect(handleRandomNumberRange).toHaveBeenLastCalledWith([1, 100])
    fireEvent.keyDown(document.activeElement as Element, { key: 'End' })
    expect(handleRandomNumberRange).toHaveBeenLastCalledWith([1, 1000000000])
    fireEvent.keyDown(document.activeElement as Element, { key: 'Home' })
    expect(handleRandomNumberRange).toHaveBeenLastCalledWith([1, 100])
    fireEvent.keyDown(document.activeElement as Element, { key: 'Tab' })
    expect(handleRandomNumberRange).toHaveBeenLastCalledWith([1, 100])
  })
})
