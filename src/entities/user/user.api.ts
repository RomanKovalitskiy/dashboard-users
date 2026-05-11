import { http } from '@/shared/api/http'
import {
  userSchema,
  usersListResponseSchema,
  type User,
  type UsersListResponse,
} from './user.schema'

export type SortOrder = 'asc' | 'desc'

export type UsersSortField =
  | 'firstName'
  | 'lastName'
  | 'age'
  | 'email'
  | 'username'
  | 'birthDate'

export type UsersFilterKey =
  | 'gender'
  | 'role'
  | 'company.department'
  | 'address.country'

export interface UsersListParams {
  limit?: number
  skip?: number
  search?: string
  sortBy?: UsersSortField
  order?: SortOrder
  filterKey?: UsersFilterKey
  filterValue?: string
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    sp.set(key, String(value))
  }
  const qs = sp.toString()
  return qs ? `?${qs}` : ''
}

export async function fetchUsersList(params: UsersListParams = {}): Promise<UsersListResponse> {
  const { limit = 10, skip = 0, search, sortBy, order, filterKey, filterValue } = params

  let path = '/users'
  let query: Record<string, string | number | undefined>

  if (search && search.trim()) {
    path = '/users/search'
    query = { q: search.trim(), limit, skip }
  } else if (filterKey && filterValue) {
    path = '/users/filter'
    query = { key: filterKey, value: filterValue, limit, skip }
  } else {
    query = { limit, skip, sortBy, order }
  }

  const data = await http<unknown>(`${path}${buildQuery(query)}`)
  return usersListResponseSchema.parse(data)
}

export async function fetchUserById(id: number): Promise<User> {
  const data = await http<unknown>(`/users/${id}`)
  return userSchema.parse(data)
}

export async function fetchUsersForStats(limit = 100): Promise<UsersListResponse> {
  // NOTE: dummyjson `select` strips required fields and breaks our schema.
  // Fetching full records — 100 users is well under 200 kB.
  const data = await http<unknown>(`/users?limit=${limit}`)
  return usersListResponseSchema.parse(data)
}
