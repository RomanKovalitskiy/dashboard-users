import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, act } from '@testing-library/react'
import { UsersSearch } from './users-search'

describe('UsersSearch', () => {
  it('emits onChange only after debounce window', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()

    render(<UsersSearch value="" onChange={onChange} />)
    const input = screen.getByPlaceholderText(/search by name/i)

    fireEvent.change(input, { target: { value: 'emily' } })
    expect(onChange).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(299)
    })
    expect(onChange).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(onChange).toHaveBeenCalledWith('emily')

    vi.useRealTimers()
  })

  it('clear button resets the field', () => {
    const onChange = vi.fn()

    render(<UsersSearch value="prefilled" onChange={onChange} />)
    const input = screen.getByPlaceholderText(/search by name/i) as HTMLInputElement
    expect(input.value).toBe('prefilled')

    fireEvent.click(screen.getByLabelText(/clear search/i))
    expect(input.value).toBe('')
  })
})
