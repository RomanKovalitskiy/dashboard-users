import { describe, expect, it } from 'vitest'
import { fetchUserById, fetchUsersList } from './user.api'

describe('user.api', () => {
  it('fetches a page of users with limit/skip', async () => {
    const res = await fetchUsersList({ limit: 2, skip: 1 })
    expect(res.users).toHaveLength(2)
    expect(res.skip).toBe(1)
    expect(res.limit).toBe(2)
    expect(res.total).toBeGreaterThan(0)
  })

  it('uses /users/search when search is provided', async () => {
    const res = await fetchUsersList({ search: 'emily' })
    expect(res.users.length).toBe(1)
    expect(res.users[0].firstName).toBe('Emily')
  })

  it('uses /users/filter when filterKey+filterValue are provided', async () => {
    const res = await fetchUsersList({
      filterKey: 'gender',
      filterValue: 'male',
    })
    expect(res.users.every((u) => u.gender === 'male')).toBe(true)
  })

  it('throws HttpError for non-existent user', async () => {
    await expect(fetchUserById(99_999)).rejects.toMatchObject({
      name: 'HttpError',
      status: 404,
    })
  })

  it('fetches a known user', async () => {
    const u = await fetchUserById(1)
    expect(u.id).toBe(1)
    expect(u.firstName).toBe('Emily')
  })
})
