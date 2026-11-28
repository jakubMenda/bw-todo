import { z } from "zod"
import { emailSchema } from "./user"

export const passwordMinimumLength = 8
export const passwordMaximumLength = 128

export const passwordSchema = z
  .string()
  .min(passwordMinimumLength, `Password must be at least ${String(passwordMinimumLength)} characters`)
  .max(passwordMaximumLength, `Password must be at most ${String(passwordMaximumLength)} characters`)
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[0-9]/, "Password must contain a digit")
  .regex(/[^a-zA-Z0-9]/, "Password must contain a symbol")

export const signUpRequestSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

export type SignUpRequest = z.infer<typeof signUpRequestSchema>

export const signInRequestSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required").max(passwordMaximumLength),
})

export type SignInRequest = z.infer<typeof signInRequestSchema>

export const authenticatedUserSchema = z.object({
  id: z.uuid(),
  email: emailSchema,
})

export type AuthenticatedUser = z.infer<typeof authenticatedUserSchema>

export const accessTokenPayloadSchema = z.object({
  sub: z.uuid(),
  email: emailSchema,
})

export type AccessTokenPayload = z.infer<typeof accessTokenPayloadSchema>

export const signedInHintCookieName = "signedIn"
