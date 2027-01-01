import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { createRef } from 'react'
import { NumberInput, type NumberInputRef } from './NumberInput'

describe('NumberInput', () => {
  it('shows the reserved range hint under the input', () => {
    render(<NumberInput value={2609} onChange={vi.fn()} />)
    const input = screen.getByLabelText('Type a number')
    expect(input).toHaveValue('2,609')
    expect(input).toHaveAttribute('aria-describedby', 'number-input-hint')
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(screen.getByText('Numbers from 1 to 1,000,000,000')).toBeInTheDocument()
  })

  it('reports a valid number', () => {
    const onChange = vi.fn()
    render(<NumberInput value={2609} onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Type a number'), { target: { value: '1234' } })
    expect(onChange).toHaveBeenCalledWith(1234)
  })

  it('clears the number when the input is emptied', () => {
    const onChange = vi.fn()
    render(<NumberInput value={2609} onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Type a number'), { target: { value: '' } })
    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('rejects zero and turns the hint into error text', () => {
    const onChange = vi.fn()
    render(<NumberInput value={2609} onChange={onChange} />)
    const input = screen.getByLabelText('Type a number')
    fireEvent.change(input, { target: { value: '0' } })
    expect(onChange).not.toHaveBeenCalled()
    expect(input).toHaveValue('2,609')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a number from 1 to 1,000,000,000')
  })

  it('rejects numbers over one billion', () => {
    const onChange = vi.fn()
    render(<NumberInput value={null} onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Type a number'), { target: { value: '1000000001' } })
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('rejects an entry with no digits instead of clearing', () => {
    const onChange = vi.fn()
    render(<NumberInput value={2609} onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Type a number'), { target: { value: 'abc' } })
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('clears the error when a valid number follows', () => {
    const onChange = vi.fn()
    render(<NumberInput value={2609} onChange={onChange} />)
    const input = screen.getByLabelText('Type a number')
    fireEvent.change(input, { target: { value: '0' } })
    expect(screen.getByRole('alert')).toBeInTheDocument()
    fireEvent.change(input, { target: { value: '42' } })
    expect(onChange).toHaveBeenCalledWith(42)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByText('Numbers from 1 to 1,000,000,000')).toBeInTheDocument()
  })

  it('clears the error when the value changes from outside, as Roll does', () => {
    const { rerender } = render(<NumberInput value={2609} onChange={vi.fn()} />)
    fireEvent.change(screen.getByLabelText('Type a number'), { target: { value: '0' } })
    expect(screen.getByRole('alert')).toBeInTheDocument()
    rerender(<NumberInput value={777} onChange={vi.fn()} />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('accepts an outside value change with no error showing', () => {
    const { rerender } = render(<NumberInput value={2609} onChange={vi.fn()} />)
    rerender(<NumberInput value={777} onChange={vi.fn()} />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('focuses the input through the ref', () => {
    const ref = createRef<NumberInputRef>()
    render(<NumberInput ref={ref} value={null} onChange={vi.fn()} />)
    ref.current?.focus()
    expect(screen.getByLabelText('Type a number')).toHaveFocus()
  })
})
