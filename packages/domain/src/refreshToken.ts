import { z } from "zod"

export const refreshTokenSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  tokenHash: z.string().min(1),
  expiresAt: z.date(),
  revokedAt: z.date().nullable(),
  createdAt: z.date(),
})

export type RefreshToken = z.infer<typeof refreshTokenSchema>
