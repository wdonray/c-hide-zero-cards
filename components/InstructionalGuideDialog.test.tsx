import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { InstructionalGuideDialog } from './InstructionalGuideDialog'

vi.mock('@/lib/useIsMobile', () => ({
  useIsMobile: vi.fn(),
}))

import { useIsMobile } from '@/lib/useIsMobile'

const mockUseIsMobile = vi.mocked(useIsMobile)

function openDialog() {
  render(<InstructionalGuideDialog />)
  fireEvent.click(screen.getByRole('button', { name: "Teacher's guide" }))
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('InstructionalGuideDialog', () => {
  it('renders stacked labeled sections with no doubled headings on mobile', () => {
    mockUseIsMobile.mockReturnValue(true)
    openDialog()

    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    for (const label of ['Quick start', 'Controls', 'Activities']) {
      // Each section stays labeled in the accessibility tree, and renders
      // its own h3 inside the region (no extra outer heading).
      expect(screen.getByRole('region', { name: label })).toBeInTheDocument()
    }
    expect(screen.queryByRole('heading', { name: 'Quick start' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Quick start (2 minutes)' })).toBeInTheDocument()
  })

  it('renders the tabbed layout on desktop', () => {
    mockUseIsMobile.mockReturnValue(false)
    openDialog()

    expect(screen.getByRole('tablist')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Quick start' })).not.toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Quick start' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.queryByRole('tab', { name: 'Assessment' })).not.toBeInTheDocument()
  })
})
