import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  fetchUserById,
  fetchUsersForStats,
  fetchUsersList,
  type UsersListParams,
} from './user.api'

export const userKeys = {
  all: ['users'] as const,
  list: (params: UsersListParams) => [...userKeys.all, 'list', params] as const,
  detail: (id: number) => [...userKeys.all, 'detail', id] as const,
  stats: () => [...userKeys.all, 'stats'] as const,
}

export function useUsersList(params: UsersListParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => fetchUsersList(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}

export function useUser(id: number) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => fetchUserById(id),
    enabled: Number.isFinite(id) && id > 0,
    staleTime: 60_000,
  })
}

export function useUsersStats() {
  return useQuery({
    queryKey: userKeys.stats(),
    queryFn: () => fetchUsersForStats(100),
    staleTime: 5 * 60_000,
  })
}
