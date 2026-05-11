import { Outlet, useLocation } from 'react-router'
import { ErrorBoundary } from '@/app/error-boundary'
import { Header } from './header'

export function RootLayout() {
  const location = useLocation()
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header />
      <main className="container mx-auto flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full">
        {/* Re-mount on route change so errors from a previous page don't stick. */}
        <ErrorBoundary key={location.pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  )
}
