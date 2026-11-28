import { z } from "zod"

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email())

export const userSchema = z.object({
  id: z.uuid(),
  email: emailSchema,
  createdAt: z.date(),
})

export type User = z.infer<typeof userSchema>

export const userWithPasswordHashSchema = userSchema.extend({
  passwordHash: z.string().min(1),
})

export type UserWithPasswordHash = z.infer<typeof userWithPasswordHashSchema>
