import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ToolbarFeaturesSection } from './ToolbarFeaturesSection'

describe('ToolbarFeaturesSection', () => {
  it('renders the controls guide with visible control names', () => {
    render(<ToolbarFeaturesSection />)
    expect(screen.getByText('Controls')).toBeInTheDocument()
    expect(screen.getByText('Roll and range')).toBeInTheDocument()
    expect(screen.getByText(/1,000,000,000/)).toBeInTheDocument()
    expect(screen.getByText('Zero focus')).toBeInTheDocument()
    // Demo pills carry the real toggle labels, not a bare "Zero".
    expect(screen.getAllByText('Hide zeros').length).toBeGreaterThan(1)
    expect(screen.getAllByText('Show zeros').length).toBeGreaterThan(1)
    expect(screen.queryByText('Zero')).not.toBeInTheDocument()
    expect(screen.getAllByText('Ways to write it').length).toBeGreaterThan(1)
  })

  it('keeps the truthful 405 internal-zero explanation', () => {
    render(<ToolbarFeaturesSection />)
    expect(screen.getByText(/still reads 405/)).toBeInTheDocument()
  })
})
