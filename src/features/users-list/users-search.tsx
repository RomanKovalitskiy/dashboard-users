import { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/shared/ui/input'
import { Button } from '@/shared/ui/button'
import { useDebouncedValue } from '@/shared/lib/use-debounced-value'

interface UsersSearchProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function UsersSearch({ value, onChange, placeholder }: UsersSearchProps) {
  const [local, setLocal] = useState(value)
  const [prevValue, setPrevValue] = useState(value)
  const debounced = useDebouncedValue(local, 300)

  // Sync external value into local input (handles URL state changes / resets).
  if (value !== prevValue) {
    setPrevValue(value)
    if (value !== debounced) {
      setLocal(value)
    }
  }

  useEffect(() => {
    if (debounced !== value) onChange(debounced)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  return (
    <div className="relative w-full sm:max-w-sm">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder={placeholder ?? 'Search by name, email, username…'}
        className="pl-9 pr-9"
        aria-label="Search users"
      />
      {local && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-0.5 top-1/2 h-7 w-7 -translate-y-1/2"
          onClick={() => setLocal('')}
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  )
}
