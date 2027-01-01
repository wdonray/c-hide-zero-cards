import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QuickStartSection } from './QuickStartSection'

describe('QuickStartSection', () => {
  it('renders the quick-start steps with Roll and Hide zeros, plus the color guide', () => {
    render(<QuickStartSection />)
    expect(screen.getByText('Quick start (2 minutes)')).toBeInTheDocument()
    expect(screen.getByText('Roll')).toBeInTheDocument()
    expect(screen.getByText('Hide zeros.')).toBeInTheDocument()
    expect(screen.getByText('Card colors')).toBeInTheDocument()
    for (const period of ['Ones period', 'Thousands period', 'Millions period', 'Billions period']) {
      expect(screen.getByText(period)).toBeInTheDocument()
    }
  })
})
