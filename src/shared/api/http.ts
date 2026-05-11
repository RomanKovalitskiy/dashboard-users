export const API_BASE = 'https://dummyjson.com'

export class HttpError extends Error {
  status: number
  statusText: string
  url: string

  constructor(status: number, statusText: string, url: string) {
    super(`${status} ${statusText} — ${url}`)
    this.name = 'HttpError'
    this.status = status
    this.statusText = statusText
    this.url = url
  }
}

export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`
  const res = await fetch(url, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  if (!res.ok) {
    throw new HttpError(res.status, res.statusText, url)
  }

  return (await res.json()) as T
}
