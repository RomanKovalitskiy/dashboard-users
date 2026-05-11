import { Link, useLocation, useParams } from 'react-router'
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Cake,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Ruler,
  User as UserIcon,
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { useUser } from '@/entities/user'
import { formatDate, initials } from '@/shared/lib/utils'
import type { ReactNode } from 'react'

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof UserIcon
  label: string
  value: ReactNode
}) {
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="break-words text-sm">{value || '—'}</p>
      </div>
    </div>
  )
}

export function UserDetailPage() {
  const { id } = useParams<{ id: string }>()
  const numericId = Number(id)
  const query = useUser(numericId)
  const location = useLocation()
  const fromSearch = (location.state as { from?: string } | null)?.from ?? ''
  const backHref = `/users${fromSearch}`

  if (!Number.isFinite(numericId) || numericId <= 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p>Invalid user id.</p>
          <Button asChild>
            <Link to={backHref}>Back to users</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (query.isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="font-medium">Failed to load user</p>
          <p className="text-sm text-muted-foreground">
            {(query.error as Error).message}
          </p>
          <div className="mt-2 flex gap-2">
            <Button variant="outline" onClick={() => query.refetch()}>
              Retry
            </Button>
            <Button asChild>
              <Link to={backHref}>Back to users</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link to={backHref}>
          <ArrowLeft className="h-4 w-4" />
          Back to users
        </Link>
      </Button>

      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
          {query.isPending ? (
            <>
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-60" />
              </div>
            </>
          ) : (
            <>
              <Avatar className="h-24 w-24">
                {query.data.image ? <AvatarImage src={query.data.image} alt="" /> : null}
                <AvatarFallback className="text-xl">
                  {initials(query.data.firstName, query.data.lastName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                  {query.data.firstName}{' '}
                  {query.data.maidenName ? (
                    <span className="text-muted-foreground">({query.data.maidenName}) </span>
                  ) : null}
                  {query.data.lastName}
                </h1>
                <p className="text-sm text-muted-foreground">@{query.data.username}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {query.data.role && (
                    <Badge variant="default" className="capitalize">
                      {query.data.role}
                    </Badge>
                  )}
                  <Badge variant="secondary" className="capitalize">
                    {query.data.gender}
                  </Badge>
                  <Badge variant="outline">
                    {query.data.company?.title} · {query.data.company?.department}
                  </Badge>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contact</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {query.isPending ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <>
                <InfoRow icon={Mail} label="Email" value={query.data.email} />
                <InfoRow icon={Phone} label="Phone" value={query.data.phone} />
                <InfoRow
                  icon={GraduationCap}
                  label="University"
                  value={query.data.university}
                />
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {query.isPending ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <>
                <InfoRow
                  icon={Cake}
                  label="Born"
                  value={`${formatDate(query.data.birthDate)} · age ${query.data.age}`}
                />
                <InfoRow
                  icon={Ruler}
                  label="Height / Weight"
                  value={
                    query.data.height && query.data.weight
                      ? `${query.data.height} cm · ${query.data.weight} kg`
                      : '—'
                  }
                />
                <InfoRow
                  icon={UserIcon}
                  label="Appearance"
                  value={`${query.data.eyeColor ?? '—'} eyes · ${query.data.hair?.color ?? '—'} ${query.data.hair?.type ?? ''}`}
                />
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Address</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {query.isPending ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <>
                <InfoRow
                  icon={MapPin}
                  label="Address"
                  value={`${query.data.address.address}, ${query.data.address.city}${
                    query.data.address.state ? `, ${query.data.address.state}` : ''
                  }`}
                />
                <InfoRow icon={Globe} label="Country" value={query.data.address.country} />
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Company</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {query.isPending ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <>
                <InfoRow
                  icon={Briefcase}
                  label="Title"
                  value={query.data.company?.title}
                />
                <InfoRow
                  icon={Briefcase}
                  label="Company"
                  value={`${query.data.company?.name} (${query.data.company?.department})`}
                />
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
