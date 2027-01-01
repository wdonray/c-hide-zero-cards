import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Footer } from './Footer'

describe('Footer', () => {
  it('links to the privacy policy and terms of use pages', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms')
  })

  it('gives every item the same 14px normal-weight style, coffee included', () => {
    render(<Footer />)
    for (const name of ['About', 'Analytics', 'Privacy', 'Terms', 'Version']) {
      const link = screen.getByRole('link', { name })
      expect(link.className).toContain('text-sm')
      expect(link.className).toContain('font-normal')
    }
    const coffee = screen.getByRole('button', { name: /buy me a coffee/i })
    expect(coffee.className).toContain('text-sm')
    expect(coffee.className).toContain('font-normal')
    expect(coffee.className).not.toContain('font-medium')
    expect(coffee.className).not.toContain('font-semibold')
  })

  it('keeps the existing analytics and version links', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: 'Analytics' })).toHaveAttribute('href', '/analytics')
    expect(screen.getByRole('link', { name: 'Version' })).toHaveAttribute('href', '/version')
  })
})
