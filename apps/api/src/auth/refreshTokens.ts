import { createHash, randomBytes } from "node:crypto"
import type { RefreshToken } from "@bw-todo/domain"
import { addDays } from "date-fns"

export const refreshTokenLifetimeInDays = 7

export type RefreshTokenStatus = "active" | "revoked" | "expired"

export function generateRefreshToken() {
  return randomBytes(32).toString("base64url")
}

export function hashRefreshToken(refreshToken: string) {
  return createHash("sha256").update(refreshToken).digest("hex")
}

export function calculateRefreshTokenExpiry(issuedAt: Date) {
  return addDays(issuedAt, refreshTokenLifetimeInDays)
}

export function getRefreshTokenStatus(refreshToken: RefreshToken, now: Date): RefreshTokenStatus {
  if (refreshToken.revokedAt !== null) {
    return "revoked"
  }
  if (refreshToken.expiresAt <= now) {
    return "expired"
  }
  return "active"
}
