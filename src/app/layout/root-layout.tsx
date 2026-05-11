import { Outlet } from 'react-router'
import { Header } from './header'

export function RootLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header />
      <main className="container mx-auto flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full">
        <Outlet />
      </main>
      <footer className="border-t py-4">
        <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <span>Built with React, TanStack Query, Tailwind & shadcn-style UI.</span>
          <span>
            Data:{' '}
            <a
              className="underline hover:text-foreground"
              href="https://dummyjson.com/docs/users"
              target="_blank"
              rel="noreferrer"
            >
              dummyjson.com
            </a>
          </span>
        </div>
      </footer>
    </div>
  )
}
