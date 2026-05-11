import { useMemo } from 'react'
import { Link, useLocation } from 'react-router'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table'
import { cn, initials } from '@/shared/lib/utils'
import type { SortOrder, User, UsersSortField } from '@/entities/user'

interface UsersTableProps {
  users: User[]
  isLoading: boolean
  isFetching: boolean
  sortBy: UsersSortField | undefined
  order: SortOrder
  onSortChange: (field: UsersSortField | undefined, order: SortOrder) => void
  searchActive: boolean
}

const SORTABLE: Record<string, UsersSortField> = {
  name: 'firstName',
  age: 'age',
  email: 'email',
  username: 'username',
}

export function UsersTable({
  users,
  isLoading,
  isFetching,
  sortBy,
  order,
  onSortChange,
  searchActive,
}: UsersTableProps) {
  const fromSearch = useLocation().search

  const columns = useMemo<ColumnDef<User>[]>(
    () => [
      {
        id: 'name',
        header: 'Name',
        cell: ({ row }) => {
          const u = row.original
          return (
            <Link
              to={`/users/${u.id}`}
              state={{ from: fromSearch }}
              className="group flex items-center gap-3"
            >
              <Avatar className="h-9 w-9">
                {u.image ? <AvatarImage src={u.image} alt="" /> : null}
                <AvatarFallback>{initials(u.firstName, u.lastName)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="truncate font-medium group-hover:underline">
                  {u.firstName} {u.lastName}
                </div>
                <div className="truncate text-xs text-muted-foreground">@{u.username}</div>
              </div>
            </Link>
          )
        },
      },
      {
        id: 'age',
        header: 'Age',
        cell: ({ row }) => row.original.age,
      },
      {
        id: 'gender',
        header: 'Gender',
        cell: ({ row }) => (
          <Badge variant="secondary" className="capitalize">
            {row.original.gender}
          </Badge>
        ),
      },
      {
        id: 'email',
        header: 'Email',
        cell: ({ row }) => (
          <span className="truncate text-sm text-muted-foreground">{row.original.email}</span>
        ),
      },
      {
        id: 'department',
        header: 'Department',
        cell: ({ row }) => (
          <span className="text-sm">{row.original.company?.department ?? '—'}</span>
        ),
      },
      {
        id: 'country',
        header: 'Country',
        cell: ({ row }) => <span className="text-sm">{row.original.address?.country ?? '—'}</span>,
      },
    ],
    [fromSearch],
  )

  const table = useReactTable({
    data: users,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  const handleSortClick = (columnId: string) => {
    const field = SORTABLE[columnId]
    if (!field) return
    if (sortBy !== field) {
      onSortChange(field, 'asc')
    } else if (order === 'asc') {
      onSortChange(field, 'desc')
    } else {
      onSortChange(undefined, 'asc')
    }
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => {
                const sortable = !!SORTABLE[header.column.id]
                const isSorted =
                  sortable && !searchActive && sortBy === SORTABLE[header.column.id]
                const SortIcon = !isSorted ? ArrowUpDown : order === 'asc' ? ArrowUp : ArrowDown
                return (
                  <TableHead key={header.id}>
                    {sortable ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className={cn(
                          '-ml-2 h-8 px-2 font-medium text-muted-foreground hover:text-foreground',
                          isSorted && 'text-foreground',
                          searchActive && 'opacity-50',
                        )}
                        disabled={searchActive}
                        onClick={() => handleSortClick(header.column.id)}
                        title={searchActive ? 'Sorting is unavailable while searching' : undefined}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <SortIcon className="ml-1 h-3.5 w-3.5" />
                      </Button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={`s-${i}`}>
                  {columns.map((_c, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-5 w-full max-w-[160px]" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : table.getRowModel().rows.length === 0
              ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-32 text-center text-sm text-muted-foreground">
                    No users found.
                  </TableCell>
                </TableRow>
              )
              : table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className={cn(isFetching && 'opacity-70 transition-opacity')}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
        </TableBody>
      </Table>
    </div>
  )
}
