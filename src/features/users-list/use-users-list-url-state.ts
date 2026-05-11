import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type {
  SortOrder,
  UsersFilterKey,
  UsersSortField,
} from '@/entities/user'

export const DEFAULT_LIMIT = 10
export const PAGE_SIZE_OPTIONS = [10, 20, 30, 50] as const

const SORT_FIELDS: readonly UsersSortField[] = [
  'firstName',
  'lastName',
  'age',
  'email',
  'username',
  'birthDate',
]

const FILTER_KEYS: readonly UsersFilterKey[] = [
  'gender',
  'role',
  'company.department',
  'address.country',
]

function parseInt(value: string | null, fallback: number): number {
  if (!value) return fallback
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

function parseEnum<T extends string>(
  value: string | null,
  allowed: readonly T[],
  fallback?: T,
): T | undefined {
  if (!value) return fallback
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

export interface UsersListUrlState {
  page: number
  limit: number
  search: string
  sortBy: UsersSortField | undefined
  order: SortOrder
  filterKey: UsersFilterKey | undefined
  filterValue: string
  skip: number
  setPage: (page: number) => void
  setLimit: (limit: number) => void
  setSearch: (search: string) => void
  setSort: (sortBy: UsersSortField | undefined, order?: SortOrder) => void
  setFilter: (key: UsersFilterKey | undefined, value: string) => void
  reset: () => void
}

export function useUsersListUrlState(): UsersListUrlState {
  const [searchParams, setSearchParams] = useSearchParams()

  const page = parseInt(searchParams.get('page'), 1)
  const limit = parseInt(searchParams.get('limit'), DEFAULT_LIMIT)
  const search = searchParams.get('q') ?? ''
  const sortBy = parseEnum(searchParams.get('sortBy'), SORT_FIELDS)
  const order: SortOrder = parseEnum(searchParams.get('order'), ['asc', 'desc'] as const, 'asc')!
  const filterKey = parseEnum(searchParams.get('filterKey'), FILTER_KEYS)
  const filterValue = searchParams.get('filterValue') ?? ''

  const skip = (page - 1) * limit

  const update = useCallback(
    (mutator: (next: URLSearchParams) => void) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          mutator(next)
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (next: number) => {
      update((sp) => {
        if (next <= 1) sp.delete('page')
        else sp.set('page', String(next))
      })
    },
    [update],
  )

  const setLimit = useCallback(
    (next: number) => {
      update((sp) => {
        sp.delete('page')
        if (next === DEFAULT_LIMIT) sp.delete('limit')
        else sp.set('limit', String(next))
      })
    },
    [update],
  )

  const setSearch = useCallback(
    (next: string) => {
      update((sp) => {
        sp.delete('page')
        if (next) sp.set('q', next)
        else sp.delete('q')
      })
    },
    [update],
  )

  const setSort = useCallback(
    (nextField: UsersSortField | undefined, nextOrder: SortOrder = 'asc') => {
      update((sp) => {
        if (!nextField) {
          sp.delete('sortBy')
          sp.delete('order')
        } else {
          sp.set('sortBy', nextField)
          if (nextOrder === 'asc') sp.delete('order')
          else sp.set('order', nextOrder)
        }
      })
    },
    [update],
  )

  const setFilter = useCallback(
    (key: UsersFilterKey | undefined, value: string) => {
      update((sp) => {
        sp.delete('page')
        if (!key || !value) {
          sp.delete('filterKey')
          sp.delete('filterValue')
        } else {
          sp.set('filterKey', key)
          sp.set('filterValue', value)
        }
      })
    },
    [update],
  )

  const reset = useCallback(() => {
    update((sp) => {
      for (const key of [...sp.keys()]) sp.delete(key)
    })
  }, [update])

  return useMemo(
    () => ({
      page,
      limit,
      search,
      sortBy,
      order,
      filterKey,
      filterValue,
      skip,
      setPage,
      setLimit,
      setSearch,
      setSort,
      setFilter,
      reset,
    }),
    [
      page,
      limit,
      search,
      sortBy,
      order,
      filterKey,
      filterValue,
      skip,
      setPage,
      setLimit,
      setSearch,
      setSort,
      setFilter,
      reset,
    ],
  )
}
