import { act } from 'react'
import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router'
import {
  useUsersListUrlState,
  DEFAULT_LIMIT,
} from './use-users-list-url-state'

function wrapperFactory(initialEntry: string) {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/" element={<>{children}</>} />
        </Routes>
      </MemoryRouter>
    )
  }
}

function withLocationProbe() {
  let loc: ReturnType<typeof useLocation> | null = null
  function Probe() {
    loc = useLocation()
    return null
  }
  return { Probe, getLocation: () => loc }
}

describe('useUsersListUrlState', () => {
  it('parses defaults when URL is empty', () => {
    const { result } = renderHook(() => useUsersListUrlState(), {
      wrapper: wrapperFactory('/'),
    })

    expect(result.current.page).toBe(1)
    expect(result.current.limit).toBe(DEFAULT_LIMIT)
    expect(result.current.search).toBe('')
    expect(result.current.sortBy).toBeUndefined()
    expect(result.current.order).toBe('asc')
    expect(result.current.skip).toBe(0)
  })

  it('parses params from URL', () => {
    const { result } = renderHook(() => useUsersListUrlState(), {
      wrapper: wrapperFactory('/?page=3&limit=20&q=jane&sortBy=age&order=desc'),
    })

    expect(result.current.page).toBe(3)
    expect(result.current.limit).toBe(20)
    expect(result.current.search).toBe('jane')
    expect(result.current.sortBy).toBe('age')
    expect(result.current.order).toBe('desc')
    expect(result.current.skip).toBe(40)
  })

  it('rejects unknown sort fields and orders', () => {
    const { result } = renderHook(() => useUsersListUrlState(), {
      wrapper: wrapperFactory('/?sortBy=ssn&order=sideways'),
    })

    expect(result.current.sortBy).toBeUndefined()
    expect(result.current.order).toBe('asc')
  })

  it('setSearch resets page and updates URL', () => {
    const { Probe, getLocation } = withLocationProbe()

    const { result } = renderHook(
      () => useUsersListUrlState(),
      {
        wrapper: ({ children }) => (
          <MemoryRouter initialEntries={['/?page=5']}>
            <Routes>
              <Route
                path="/"
                element={
                  <>
                    <Probe />
                    {children}
                  </>
                }
              />
            </Routes>
          </MemoryRouter>
        ),
      },
    )

    act(() => result.current.setSearch('emily'))

    const search = getLocation()?.search ?? ''
    expect(search).toContain('q=emily')
    expect(search).not.toContain('page=')
  })

  it('reset clears all params', () => {
    const { Probe, getLocation } = withLocationProbe()

    const { result } = renderHook(
      () => useUsersListUrlState(),
      {
        wrapper: ({ children }) => (
          <MemoryRouter initialEntries={['/?q=x&sortBy=age&order=desc&page=2']}>
            <Routes>
              <Route
                path="/"
                element={
                  <>
                    <Probe />
                    {children}
                  </>
                }
              />
            </Routes>
          </MemoryRouter>
        ),
      },
    )

    act(() => result.current.reset())

    expect(getLocation()?.search ?? '').toBe('')
  })
})
