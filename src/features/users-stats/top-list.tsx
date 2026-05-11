import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import type { User } from '@/entities/user'

interface TopListProps {
  title: string
  users: User[] | undefined
  isLoading: boolean
  getKey: (u: User) => string | undefined
  limit?: number
}

export function TopList({ title, users, isLoading, getKey, limit = 5 }: TopListProps) {
  const items = useMemo(() => {
    if (!users) return []
    const counts = new Map<string, number>()
    for (const u of users) {
      const k = getKey(u)
      if (!k) continue
      counts.set(k, (counts.get(k) ?? 0) + 1)
    }
    return [...counts.entries()]
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([key, value]) => ({ key, value }))
  }, [users, getKey, limit])

  const max = items[0]?.value ?? 1

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 pt-0">
        {isLoading
          ? Array.from({ length: limit }).map((_, i) => <Skeleton key={i} className="h-7 w-full" />)
          : items.length === 0
            ? <p className="text-sm text-muted-foreground">No data.</p>
            : items.map((it) => (
                <div key={it.key} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="truncate">{it.key}</span>
                    <span className="font-medium text-muted-foreground">{it.value}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${(it.value / max) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
      </CardContent>
    </Card>
  )
}
