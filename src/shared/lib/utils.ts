import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

export function initials(firstName: string, lastName: string): string {
  return `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase()
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

/**
 * dummyjson returns birth dates like "1996-5-30" (no zero-padding) and the
 * native Date constructor in Safari rejects those. We normalise and format.
 */
export function formatDate(raw: string | undefined | null): string {
  if (!raw) return '—'
  const parts = raw.split('-').map((p) => p.trim())
  if (parts.length !== 3) return raw
  const [y, m, d] = parts.map(Number)
  if (![y, m, d].every(Number.isFinite)) return raw
  const date = new Date(Date.UTC(y, m - 1, d))
  if (Number.isNaN(date.getTime())) return raw
  return dateFormatter.format(date)
}
