import { z } from 'zod'

export const userGenderSchema = z.enum(['male', 'female', 'other'])
export type UserGender = z.infer<typeof userGenderSchema>

export const userAddressSchema = z.object({
  address: z.string(),
  city: z.string(),
  state: z.string().optional(),
  stateCode: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string(),
  coordinates: z
    .object({
      lat: z.number(),
      lng: z.number(),
    })
    .optional(),
})

export const userCompanySchema = z.object({
  department: z.string(),
  name: z.string(),
  title: z.string(),
  address: userAddressSchema.optional(),
})

export const userHairSchema = z.object({
  color: z.string(),
  type: z.string(),
})

export const userBankSchema = z
  .object({
    cardExpire: z.string().optional(),
    cardNumber: z.string().optional(),
    cardType: z.string().optional(),
    currency: z.string().optional(),
    iban: z.string().optional(),
  })
  .optional()

export const userSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  maidenName: z.string().optional(),
  age: z.number(),
  gender: userGenderSchema.catch('other'),
  email: z.string(),
  phone: z.string(),
  username: z.string(),
  birthDate: z.string(),
  image: z.string().url().optional().or(z.literal('')),
  bloodGroup: z.string().optional(),
  height: z.number().optional(),
  weight: z.number().optional(),
  eyeColor: z.string().optional(),
  hair: userHairSchema.optional(),
  address: userAddressSchema,
  university: z.string().optional(),
  company: userCompanySchema,
  role: z.string().optional(),
  bank: userBankSchema,
})

export type User = z.infer<typeof userSchema>

export const usersListResponseSchema = z.object({
  users: z.array(userSchema),
  total: z.number(),
  skip: z.number(),
  limit: z.number(),
})

export type UsersListResponse = z.infer<typeof usersListResponseSchema>
