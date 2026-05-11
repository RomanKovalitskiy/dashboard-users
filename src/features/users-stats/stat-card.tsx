import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { cn, formatNumber } from '@/shared/lib/utils'

interface StatCardProps {
  label: string
  value: number | string
  hint?: string
  icon?: LucideIcon
  isLoading?: boolean
  className?: string
}

export function StatCard({ label, value, hint, icon: Icon, isLoading, className }: StatCardProps) {
  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          {Icon && (
            <span className="grid h-7 w-7 place-items-center rounded-md bg-muted text-muted-foreground">
              <Icon className="h-4 w-4" />
            </span>
          )}
        </div>
        {isLoading ? (
          <Skeleton className="mt-3 h-8 w-24" />
        ) : (
          <p className="mt-2 text-2xl font-semibold tracking-tight">
            {typeof value === 'number' ? formatNumber(value) : value}
          </p>
        )}
        {hint ? (
          isLoading ? (
            <Skeleton className="mt-2 h-3 w-32" />
          ) : (
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
          )
        ) : null}
      </CardContent>
    </Card>
  )
}
