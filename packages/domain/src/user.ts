import { z } from "zod"

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"))

export const userSchema = z.object({
  id: z.uuid(),
  email: emailSchema,
  createdAt: z.date(),
})

export type User = z.infer<typeof userSchema>

export const userResponseSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  createdAt: z.iso.datetime(),
})

export type UserResponse = z.infer<typeof userResponseSchema>

export function toUserResponse(user: User): UserResponse {
  return { id: user.id, email: user.email, createdAt: user.createdAt.toISOString() }
}

export const userWithPasswordHashSchema = userSchema.extend({
  passwordHash: z.string().min(1),
})

export type UserWithPasswordHash = z.infer<typeof userWithPasswordHashSchema>
