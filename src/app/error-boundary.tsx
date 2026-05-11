import { Component, type ReactNode } from 'react'
import { Button } from '@/shared/ui/button'

interface State {
  error: Error | null
}

interface Props {
  children: ReactNode
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error) {
    console.error('[ErrorBoundary]', error)
  }

  reset = () => this.setState({ error: null })

  render() {
    if (this.state.error) {
      return (
        <div className="grid min-h-dvh place-items-center p-6">
          <div className="max-w-md rounded-lg border bg-card p-6 text-card-foreground shadow">
            <h1 className="text-lg font-semibold">Something went wrong</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {this.state.error.message ?? 'An unexpected error occurred.'}
            </p>
            <Button className="mt-4" onClick={this.reset}>
              Try again
            </Button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
