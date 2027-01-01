import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ActivitiesSection } from './ActivitiesSection'

describe('ActivitiesSection', () => {
  it('renders the five activities and classroom notes', () => {
    render(<ActivitiesSection />)
    expect(screen.getByText('Activities')).toBeInTheDocument()
    for (const activity of [
      '1. Pull a card out',
      '2. Hide the zero',
      '3. Mix and rebuild',
      '4. Roll and read',
      '5. Ways to write it',
    ]) {
      expect(screen.getByText(activity)).toBeInTheDocument()
    }
    expect(screen.getByText('In class')).toBeInTheDocument()
    expect(screen.getByText('Whole class')).toBeInTheDocument()
    expect(screen.getByText('On their own')).toBeInTheDocument()
  })
})
