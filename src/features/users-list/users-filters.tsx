import { useMemo } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'
import { Button } from '@/shared/ui/button'
import { useUsersStats } from '@/entities/user'
import type { UsersFilterKey } from '@/entities/user'

const FILTER_OPTIONS: { value: UsersFilterKey; label: string }[] = [
  { value: 'gender', label: 'Gender' },
  { value: 'role', label: 'Role' },
  { value: 'company.department', label: 'Department' },
  { value: 'address.country', label: 'Country' },
]

interface UsersFiltersProps {
  filterKey: UsersFilterKey | undefined
  filterValue: string
  onChange: (key: UsersFilterKey | undefined, value: string) => void
  hasAnyParams: boolean
  onReset: () => void
  /** dummyjson does not support filtering inside /users/search; we disable the filter UI. */
  disabled?: boolean
}

function getOptionsForKey(
  key: UsersFilterKey | undefined,
  users: ReturnType<typeof useUsersStats>['data'],
): string[] {
  if (!key || !users) return []
  const values = new Set<string>()
  for (const u of users.users) {
    let v: string | undefined
    if (key === 'gender') v = u.gender
    else if (key === 'role') v = u.role
    else if (key === 'company.department') v = u.company?.department
    else if (key === 'address.country') v = u.address?.country
    if (v) values.add(v)
  }
  return [...values].sort((a, b) => a.localeCompare(b))
}

export function UsersFilters({
  filterKey,
  filterValue,
  onChange,
  hasAnyParams,
  onReset,
  disabled = false,
}: UsersFiltersProps) {
  const stats = useUsersStats()
  const valueOptions = useMemo(
    () => getOptionsForKey(filterKey, stats.data),
    [filterKey, stats.data],
  )

  const disabledHint = disabled ? 'Disabled while a search is active' : undefined

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={filterKey ?? '__none__'}
        onValueChange={(v) => {
          if (v === '__none__') onChange(undefined, '')
          else onChange(v as UsersFilterKey, '')
        }}
        disabled={disabled}
      >
        <SelectTrigger
          className="w-[160px]"
          aria-label="Filter field"
          title={disabledHint}
        >
          <SelectValue placeholder={disabled ? 'Filter (off)' : 'Filter…'} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__none__">No filter</SelectItem>
          {FILTER_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {filterKey && (
        <Select
          value={filterValue || '__none__'}
          onValueChange={(v) => onChange(filterKey, v === '__none__' ? '' : v)}
          disabled={disabled || stats.isPending || valueOptions.length === 0}
        >
          <SelectTrigger
            className="w-[200px]"
            aria-label="Filter value"
            title={disabledHint}
          >
            <SelectValue
              placeholder={stats.isPending ? 'Loading…' : 'Select value…'}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__">Any</SelectItem>
            {valueOptions.map((v) => (
              <SelectItem key={v} value={v}>
                {v}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {hasAnyParams && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          Reset
        </Button>
      )}
    </div>
  )
}
