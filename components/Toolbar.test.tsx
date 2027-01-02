import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Toolbar } from './Toolbar'

vi.mock('@/lib/useIsMobile', () => ({
  useIsMobile: vi.fn(),
}))

vi.mock('@/lib/useHeaderContext', () => ({
  useHeaderContext: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(),
}))

// NumberInput is an unrelated child of the toolbar; mocking it keeps this
// file's coverage scoped to the toolbar (NumberInput has no unit tests and
// was never imported by the unit suite before).
vi.mock('@/components/NumberInput', () => ({
  NumberInput: () => <input data-testid="number-input" aria-label="Type a number" />,
}))

import { useIsMobile } from '@/lib/useIsMobile'
import { useHeaderContext } from '@/lib/useHeaderContext'
import { usePathname } from 'next/navigation'

const mockUseIsMobile = vi.mocked(useIsMobile)
const mockUseHeaderContext = vi.mocked(useHeaderContext)
const mockUsePathname = vi.mocked(usePathname)

function mockContext(overrides: Record<string, unknown> = {}) {
  mockUseHeaderContext.mockReturnValue({
    handleRandomNumber: vi.fn(),
    isDiceRolling: false,
    handleRandomizeCardPosition: vi.fn(),
    handleResetCardPosition: vi.fn(),
    inputNumber: 1234,
    setInputNumber: vi.fn(),
    showZeroCards: true,
    toggleZeroCards: vi.fn(),
    setShowNumberFormsDialog: vi.fn(),
    cardsMoved: false,
    focusNumberInput: vi.fn(),
    numberInputRef: { current: null },
    // Consumed by the RandomNumberPopover rendered inside the toolbar.
    showRandomRange: false,
    setShowRandomRange: vi.fn(),
    randomNumberRange: [1, 100],
    handleRandomNumberRange: vi.fn(),
    handleResetRandomNumberRange: vi.fn(),
    randomNumberType: 'random',
    setRandomNumberType: vi.fn(),
    ...overrides,
  } as unknown as ReturnType<typeof useHeaderContext>)
}

beforeEach(() => {
  vi.clearAllMocks()
  mockUseIsMobile.mockReturnValue(false)
  mockUsePathname.mockReturnValue('/')
  mockContext()
})

describe('Toolbar', () => {
  it('renders nothing on mobile', () => {
    mockUseIsMobile.mockReturnValue(true)
    const { container } = render(<Toolbar />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing on the version route', () => {
    mockUsePathname.mockReturnValue('/version')
    const { container } = render(<Toolbar />)
    expect(container).toBeEmptyDOMElement()
  })

  it('toggles the zero-cards button on click', () => {
    const toggleZeroCards = vi.fn()
    mockContext({ toggleZeroCards })
    render(<Toolbar />)
    // Zeros are shown, so the label names the next action.
    fireEvent.click(screen.getByRole('button', { name: 'Hide zeros' }))
    expect(toggleZeroCards).toHaveBeenCalledTimes(1)
  })

  it('offers Show zeros, pressed, with no visible readout while zeros are hidden', () => {
    mockContext({ showZeroCards: false })
    render(<Toolbar />)
    const button = screen.getByRole('button', { name: 'Show zeros' })
    expect(button).toBeEnabled()
    expect(button).toHaveAttribute('title', 'Show zeros')
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('Zeros hidden')).not.toBeInTheDocument()
  })

  it('offers Hide zeros, unpressed, with no visible readout at fan home', () => {
    render(<Toolbar />)
    const button = screen.getByRole('button', { name: 'Hide zeros' })
    expect(button).toBeEnabled()
    expect(button).toHaveAttribute('title', 'Hide zeros')
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(screen.queryByText('Zeros shown')).not.toBeInTheDocument()
  })

  it('disables actions that need a number when the input is empty', () => {
    mockContext({ inputNumber: null })
    render(<Toolbar />)
    expect(screen.getByRole('button', { name: 'Hide zeros' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Mix' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Clear' })).toBeDisabled()
    // Roll always works.
    expect(screen.getByRole('button', { name: 'Roll' })).toBeEnabled()
  })

  // Owner decision 2026-10-16 (issue #141): the hide-zeros toggle is a
  // fan-home-only control. Scattered cards always reveal zeros (displacing
  // reveals), so the toggle would be a visual no-op there and is disabled.
  // The reason is visible text in the reserved hint line, not only a
  // tooltip. The preference itself is untouched and auto-restores on Reset.
  it('disables the hide-zeros toggle while cards are scattered, with a visible reason', () => {
    const toggleZeroCards = vi.fn()
    mockContext({ cardsMoved: true, toggleZeroCards })
    render(<Toolbar />)

    const button = screen.getByRole('button', { name: 'Hide zeros' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('title', 'Reset cards to hide zeros')
    expect(button).toHaveAttribute('aria-describedby', 'zero-toggle-reason')
    expect(screen.getByText('Reset cards to hide zeros')).toBeVisible()
    // Clicking a disabled button must not toggle.
    fireEvent.click(button)
    expect(toggleZeroCards).not.toHaveBeenCalled()
  })

  it('names showing in the reason while zeros are hidden and cards are scattered', () => {
    mockContext({ cardsMoved: true, showZeroCards: false })
    render(<Toolbar />)
    const button = screen.getByRole('button', { name: 'Show zeros' })
    expect(button).toBeDisabled()
    expect(screen.getByText('Reset cards to show zeros')).toBeVisible()
  })

  it('keeps the action title when scattered but no number is set', () => {
    mockContext({ cardsMoved: true, inputNumber: null })
    render(<Toolbar />)
    const button = screen.getByRole('button', { name: 'Hide zeros' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('title', 'Hide zeros')
    expect(screen.queryByText(/Reset cards to/)).not.toBeInTheDocument()
  })

  it('disables Roll and animates the dice while a roll is in flight', () => {
    mockContext({ isDiceRolling: true })
    render(<Toolbar />)
    const rollButton = screen.getByRole('button', { name: 'Roll' })
    expect(rollButton).toBeDisabled()
    expect(rollButton.querySelector('svg')).toHaveClass('animate-dice-roll')
  })

  it('clears the input and refocuses it from the Clear button', () => {
    const setInputNumber = vi.fn()
    const focusNumberInput = vi.fn()
    mockContext({ setInputNumber, focusNumberInput })
    render(<Toolbar />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(setInputNumber).toHaveBeenCalledWith(null)
    expect(focusNumberInput).toHaveBeenCalledTimes(1)
  })

  it('opens the number forms dialog from the Ways to write it button', () => {
    const setShowNumberFormsDialog = vi.fn()
    mockContext({ setShowNumberFormsDialog })
    render(<Toolbar />)
    fireEvent.click(screen.getByRole('button', { name: 'Ways to write it' }))
    expect(setShowNumberFormsDialog).toHaveBeenCalledWith(true)
  })
})
