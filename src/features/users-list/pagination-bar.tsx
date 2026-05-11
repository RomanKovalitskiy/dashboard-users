import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'
import { formatNumber } from '@/shared/lib/utils'
import { PAGE_SIZE_OPTIONS } from './use-users-list-url-state'

interface PaginationBarProps {
  page: number
  pageCount: number
  limit: number
  total: number
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
  disabled?: boolean
}

export function PaginationBar({
  page,
  pageCount,
  limit,
  total,
  onPageChange,
  onLimitChange,
  disabled,
}: PaginationBarProps) {
  const firstRow = total === 0 ? 0 : (page - 1) * limit + 1
  const lastRow = Math.min(page * limit, total)
  const canPrev = page > 1
  const canNext = page < pageCount

  return (
    <div className="flex flex-col items-center justify-between gap-3 px-2 sm:flex-row">
      <div className="text-xs text-muted-foreground">
        {total === 0 ? (
          'No results'
        ) : (
          <>
            Showing <span className="font-medium text-foreground">{formatNumber(firstRow)}</span>–
            <span className="font-medium text-foreground">{formatNumber(lastRow)}</span> of{' '}
            <span className="font-medium text-foreground">{formatNumber(total)}</span>
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-1.5 sm:flex">
          <span className="text-xs text-muted-foreground">Rows</span>
          <Select
            value={String(limit)}
            onValueChange={(v) => onLimitChange(Number(v))}
            disabled={disabled}
          >
            <SelectTrigger className="h-8 w-[72px]" aria-label="Rows per page">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZE_OPTIONS.map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="hidden text-xs text-muted-foreground sm:block">
          Page <span className="font-medium text-foreground">{page}</span> of{' '}
          <span className="font-medium text-foreground">{Math.max(pageCount, 1)}</span>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            disabled={!canPrev || disabled}
            onClick={() => onPageChange(1)}
            aria-label="First page"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            disabled={!canPrev || disabled}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            disabled={!canNext || disabled}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            disabled={!canNext || disabled}
            onClick={() => onPageChange(pageCount)}
            aria-label="Last page"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
