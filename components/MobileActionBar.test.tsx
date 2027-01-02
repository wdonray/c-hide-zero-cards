import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MobileActionBar } from './MobileActionBar'

vi.mock('@/lib/useIsMobile', () => ({
  useIsMobile: vi.fn(),
}))

vi.mock('@/lib/useHeaderContext', () => ({
  useHeaderContext: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(),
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
    toggleZeroCards: vi.fn(),
    showZeroCards: true,
    handleRandomizeCardPosition: vi.fn(),
    handleResetCardPosition: vi.fn(),
    cardsMoved: false,
    inputNumber: 1234,
    setInputNumber: vi.fn(),
    focusNumberInput: vi.fn(),
    setShowNumberFormsDialog: vi.fn(),
    // Consumed by the triggers reused inside the More sheet.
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
  mockUseIsMobile.mockReturnValue(true)
  mockUsePathname.mockReturnValue('/')
  mockContext()
})

describe('MobileActionBar', () => {
  it('renders nothing when not on mobile', () => {
    mockUseIsMobile.mockReturnValue(false)
    const { container } = render(<MobileActionBar />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing on the version route', () => {
    mockUsePathname.mockReturnValue('/version')
    const { container } = render(<MobileActionBar />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing on the analytics route', () => {
    mockUsePathname.mockReturnValue('/analytics')
    const { container } = render(<MobileActionBar />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing on the privacy route', () => {
    mockUsePathname.mockReturnValue('/privacy')
    const { container } = render(<MobileActionBar />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing on the terms route', () => {
    mockUsePathname.mockReturnValue('/terms')
    const { container } = render(<MobileActionBar />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders seven labeled actions on mobile', () => {
    render(<MobileActionBar />)
    const nav = screen.getByRole('navigation', { name: 'Quick actions' })
    expect(nav).toBeInTheDocument()
    for (const label of ['Roll', 'Hide zeros', 'Mix', 'Reset', 'Clear', 'Forms', 'More']) {
      expect(within(nav).getByText(label, { exact: true })).toBeInTheDocument()
    }
  })

  it('accessible names start with the visible label (WCAG 2.5.3)', () => {
    render(<MobileActionBar />)
    expect(screen.getByRole('button', { name: 'Roll, random number' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hide zeros' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mix, scatter the cards' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset, return cards to the fan' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear, remove the number' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Forms, ways to write the number' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'More actions' })).toBeInTheDocument()
  })

  it('shows no visible readout, with Hide zeros unpressed as the coral primary', () => {
    render(<MobileActionBar />)
    expect(screen.queryByText('Zeros shown')).not.toBeInTheDocument()
    // One coral primary, matching desktop: Hide zeros, not Roll.
    const toggle = screen.getByRole('button', { name: 'Hide zeros' })
    expect(toggle).toHaveClass('bg-[#C14E33]')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Roll, random number' })).not.toHaveClass('bg-[#C14E33]')
  })

  it('offers Show zeros, pressed, with no visible readout while zeros are hidden', () => {
    mockContext({ showZeroCards: false })
    render(<MobileActionBar />)
    expect(screen.getByRole('button', { name: 'Show zeros' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('Zeros hidden')).not.toBeInTheDocument()
  })

  it('disables actions that need a number when the input is empty', () => {
    mockContext({ inputNumber: null })
    render(<MobileActionBar />)
    expect(screen.getByRole('button', { name: 'Hide zeros' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Mix, scatter the cards' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Reset, return cards to the fan' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Clear, remove the number' })).toBeDisabled()
    // Roll always works.
    expect(screen.getByRole('button', { name: 'Roll, random number' })).toBeEnabled()
  })

  it('opens the More sheet with secondary actions and the version link', () => {
    render(<MobileActionBar />)
    fireEvent.click(screen.getByRole('button', { name: 'More actions' }))

    const sheet = screen.getByRole('dialog', { name: 'More actions' })
    expect(sheet).toBeInTheDocument()
    const inSheet = within(sheet)
    expect(inSheet.getByText('Random number range')).toBeInTheDocument()
    expect(inSheet.getByText("Teacher's guide")).toBeInTheDocument()
    expect(inSheet.getByText('Theme')).toBeInTheDocument()
    expect(inSheet.getByText('App version')).toBeInTheDocument()
    expect(inSheet.getByRole('link', { name: 'About, how it works' })).toHaveAttribute('href', '/about')
    expect(inSheet.getByTitle('App version and release history')).toHaveAttribute('href', '/version')
    expect(inSheet.getByTitle('Privacy policy')).toHaveAttribute('href', '/privacy')
    expect(inSheet.getByTitle('Terms of use')).toHaveAttribute('href', '/terms')
  })

  it('invokes the context actions from the bar buttons', () => {
    const handleRandomNumber = vi.fn()
    const toggleZeroCards = vi.fn()
    const setShowNumberFormsDialog = vi.fn()
    mockContext({ handleRandomNumber, toggleZeroCards, setShowNumberFormsDialog })

    render(<MobileActionBar />)
    fireEvent.click(screen.getByRole('button', { name: 'Roll, random number' }))
    expect(handleRandomNumber).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: 'Hide zeros' }))
    expect(toggleZeroCards).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: 'Forms, ways to write the number' }))
    expect(setShowNumberFormsDialog).toHaveBeenCalledWith(true)
  })

  it('clears the input and refocuses it from the Clear button', () => {
    const setInputNumber = vi.fn()
    const focusNumberInput = vi.fn()
    mockContext({ setInputNumber, focusNumberInput })

    render(<MobileActionBar />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear, remove the number' }))
    expect(setInputNumber).toHaveBeenCalledWith(null)
    expect(focusNumberInput).toHaveBeenCalledTimes(1)
  })

  it('disables Roll and animates the dice while a roll is in flight', () => {
    mockContext({ isDiceRolling: true })

    render(<MobileActionBar />)
    const rollButton = screen.getByRole('button', { name: 'Roll, random number' })
    expect(rollButton).toBeDisabled()
    expect(rollButton.querySelector('svg')).toHaveClass('animate-dice-roll')
  })

  // Owner decision 2026-10-16 (issue #141): the hide-zeros toggle is a
  // fan-home-only control. Scattered cards always reveal zeros (displacing
  // reveals), so the toggle would be a visual no-op there and is disabled.
  // The reason is visible text in the pill above the bar, not only a tooltip
  // (touch has no hover). The preference itself is untouched and
  // auto-restores on Reset.
  it('disables the hide-zeros toggle while cards are scattered, with a visible reason', () => {
    const toggleZeroCards = vi.fn()
    mockContext({ cardsMoved: true, toggleZeroCards })
    render(<MobileActionBar />)

    const button = screen.getByRole('button', { name: 'Hide zeros' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-describedby', 'zero-toggle-reason')
    expect(screen.getByText('Reset cards to hide zeros')).toBeVisible()
    // Clicking a disabled button must not toggle.
    fireEvent.click(button)
    expect(toggleZeroCards).not.toHaveBeenCalled()
  })

  it('shows the show-zeros reason while scattered with zeros hidden', () => {
    mockContext({ cardsMoved: true, showZeroCards: false })
    render(<MobileActionBar />)
    expect(screen.getByText('Reset cards to show zeros')).toBeVisible()
  })

  it('keeps the action title when scattered but no number is set', () => {
    mockContext({ cardsMoved: true, inputNumber: null })
    render(<MobileActionBar />)
    expect(screen.getByRole('button', { name: 'Hide zeros' })).toBeDisabled()
  })

  it('keeps the hide-zeros toggle enabled at fan home', () => {
    render(<MobileActionBar />)
    expect(screen.getByRole('button', { name: 'Hide zeros' })).toBeEnabled()
  })
})
