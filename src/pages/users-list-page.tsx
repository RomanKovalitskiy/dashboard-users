import { AlertCircle } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Card, CardContent } from '@/shared/ui/card'
import { useUsersList } from '@/entities/user'
import { UsersSearch } from '@/features/users-list/users-search'
import { UsersFilters } from '@/features/users-list/users-filters'
import { UsersTable } from '@/features/users-list/users-table'
import { UsersCards } from '@/features/users-list/users-cards'
import { PaginationBar } from '@/features/users-list/pagination-bar'
import {
  useUsersListUrlState,
} from '@/features/users-list/use-users-list-url-state'

export function UsersListPage() {
  const state = useUsersListUrlState()
  const searchActive = state.search.trim().length > 0
  const filterActive = !!state.filterKey && !!state.filterValue

  const query = useUsersList({
    limit: state.limit,
    skip: state.skip,
    search: state.search,
    sortBy: searchActive || filterActive ? undefined : state.sortBy,
    order: state.order,
    filterKey: state.filterKey,
    filterValue: state.filterValue,
  })

  const users = query.data?.users ?? []
  const total = query.data?.total ?? 0
  const pageCount = Math.max(Math.ceil(total / state.limit), 1)

  const hasAnyParams =
    state.page > 1 ||
    state.limit !== 10 ||
    !!state.search ||
    !!state.sortBy ||
    !!state.filterKey

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Browse, search and filter the directory. All parameters are reflected in the URL.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
          <UsersSearch value={state.search} onChange={state.setSearch} />
          <div className="flex flex-wrap items-center gap-2">
            <UsersFilters
              filterKey={state.filterKey}
              filterValue={state.filterValue}
              onChange={state.setFilter}
              hasAnyParams={hasAnyParams}
              onReset={state.reset}
              disabled={searchActive}
            />
          </div>
        </CardContent>
      </Card>

      {query.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <div>
              <p className="font-medium">Failed to load users</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {(query.error as Error)?.message ?? 'Unknown error'}
              </p>
            </div>
            <Button onClick={() => query.refetch()}>Retry</Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="hidden md:block">
            <UsersTable
              users={users}
              isLoading={query.isPending}
              isFetching={query.isFetching && !query.isPending}
              sortBy={state.sortBy}
              order={state.order}
              onSortChange={state.setSort}
              searchActive={searchActive || filterActive}
            />
          </div>
          <div className="md:hidden">
            <UsersCards users={users} isLoading={query.isPending} />
          </div>

          <PaginationBar
            page={state.page}
            pageCount={pageCount}
            limit={state.limit}
            total={total}
            onPageChange={state.setPage}
            onLimitChange={state.setLimit}
            disabled={query.isFetching}
          />
        </>
      )}
    </div>
  )
}
