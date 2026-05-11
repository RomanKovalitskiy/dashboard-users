import { Moon, Sun, Monitor } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { useTheme, type Theme } from './use-theme'

const order: Theme[] = ['light', 'dark', 'system']

export function ThemeToggle() {
  const { theme, setTheme, resolved } = useTheme()

  const next = () => {
    const idx = order.indexOf(theme)
    setTheme(order[(idx + 1) % order.length])
  }

  const Icon = theme === 'system' ? Monitor : resolved === 'dark' ? Moon : Sun
  const label =
    theme === 'system' ? 'Theme: System' : resolved === 'dark' ? 'Theme: Dark' : 'Theme: Light'

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={next}
      aria-label={label}
      title={label}
    >
      <Icon className="h-4 w-4" />
    </Button>
  )
}
