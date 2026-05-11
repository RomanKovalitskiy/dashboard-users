import { Link, useLocation } from 'react-router'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar'
import { Badge } from '@/shared/ui/badge'
import { Card } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { initials } from '@/shared/lib/utils'
import type { User } from '@/entities/user'

interface UsersCardsProps {
  users: User[]
  isLoading: boolean
}

export function UsersCards({ users, isLoading }: UsersCardsProps) {
  const fromSearch = useLocation().search

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="p-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    )
  }

  if (users.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-muted-foreground">No users found.</Card>
    )
  }

  return (
    <div className="space-y-2">
      {users.map((u) => (
        <Link
          key={u.id}
          to={`/users/${u.id}`}
          state={{ from: fromSearch }}
          className="block"
        >
          <Card className="p-3 transition-colors hover:bg-accent/40">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                {u.image ? <AvatarImage src={u.image} alt="" /> : null}
                <AvatarFallback>{initials(u.firstName, u.lastName)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">
                  {u.firstName} {u.lastName}
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  {u.email}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <Badge variant="secondary" className="capitalize text-[10px]">
                    {u.gender}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">
                    {u.company?.department} · {u.address?.country}
                  </span>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">{u.age}y</div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  )
}
