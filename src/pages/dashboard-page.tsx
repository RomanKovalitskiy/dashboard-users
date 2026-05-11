import { Link } from 'react-router'
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Globe2,
  Users as UsersIcon,
  UserSquare2,
} from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Card, CardContent } from '@/shared/ui/card'
import { useUsersStats } from '@/entities/user'
import { StatCard } from '@/features/users-stats/stat-card'
import { GenderChart } from '@/features/users-stats/gender-chart'
import { AgeChart } from '@/features/users-stats/age-chart'
import { TopList } from '@/features/users-stats/top-list'

export function DashboardPage() {
  const stats = useUsersStats()

  const users = stats.data?.users
  const total = stats.data?.total ?? 0
  const sampleSize = users?.length ?? 0

  const avgAge = users && users.length > 0
    ? Math.round((users.reduce((s, u) => s + u.age, 0) / users.length) * 10) / 10
    : 0

  const uniqueCountries = users ? new Set(users.map((u) => u.address?.country).filter(Boolean)).size : 0
  const uniqueDepartments = users
    ? new Set(users.map((u) => u.company?.department).filter(Boolean)).size
    : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Quick overview of the user base. Numbers are computed from a sample of {sampleSize} users.
          </p>
        </div>
        <Button asChild>
          <Link to="/users">
            Browse users <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total users"
          value={total}
          hint="From dummyjson.com/users"
          icon={UsersIcon}
          isLoading={stats.isPending}
        />
        <StatCard
          label="Average age"
          value={avgAge}
          hint={`Sample of ${sampleSize}`}
          icon={UserSquare2}
          isLoading={stats.isPending}
        />
        <StatCard
          label="Countries"
          value={uniqueCountries}
          hint="Unique residence countries"
          icon={Globe2}
          isLoading={stats.isPending}
        />
        <StatCard
          label="Departments"
          value={uniqueDepartments}
          hint="Distinct employer departments"
          icon={Building2}
          isLoading={stats.isPending}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <GenderChart users={users} isLoading={stats.isPending} />
        <AgeChart users={users} isLoading={stats.isPending} />
        <TopList
          title="Top departments"
          users={users}
          isLoading={stats.isPending}
          getKey={(u) => u.company?.department}
        />
        <TopList
          title="Top countries"
          users={users}
          isLoading={stats.isPending}
          getKey={(u) => u.address?.country}
        />
      </div>

      {stats.isError && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <div>
              <p className="font-medium">Failed to load aggregate data</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {(stats.error as Error).message}
              </p>
            </div>
            <Button onClick={() => stats.refetch()}>Retry</Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
