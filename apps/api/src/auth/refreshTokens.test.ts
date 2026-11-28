import type { RefreshToken } from "@bw-todo/domain"
import { describe, expect, it } from "vitest"
import {
  calculateRefreshTokenExpiry,
  generateRefreshToken,
  getRefreshTokenStatus,
  hashRefreshToken,
} from "./refreshTokens"

const now = new Date("2026-01-10T12:00:00.000Z")

function createRefreshToken(overrides: Partial<RefreshToken>): RefreshToken {
  return {
    id: "01a2224d-061f-7ebd-8256-6bce9a74faec",
    userId: "01a2224d-0620-771c-a812-880e010c7895",
    tokenHash: "hash",
    expiresAt: new Date("2026-01-11T12:00:00.000Z"),
    revokedAt: null,
    createdAt: new Date("2026-01-04T12:00:00.000Z"),
    ...overrides,
  }
}

describe("getRefreshTokenStatus", () => {
  it("is active when not revoked and not expired", () => {
    expect(getRefreshTokenStatus(createRefreshToken({}), now)).toBe("active")
  })

  it("is expired at the exact expiry moment", () => {
    expect(getRefreshTokenStatus(createRefreshToken({ expiresAt: now }), now)).toBe("expired")
  })

  it("reports revoked before expired", () => {
    const refreshToken = createRefreshToken({ expiresAt: new Date("2026-01-01T00:00:00.000Z"), revokedAt: now })

    expect(getRefreshTokenStatus(refreshToken, now)).toBe("revoked")
  })
})

describe("calculateRefreshTokenExpiry", () => {
  it("adds seven days", () => {
    expect(calculateRefreshTokenExpiry(now)).toStrictEqual(new Date("2026-01-17T12:00:00.000Z"))
  })
})

describe("generateRefreshToken and hashRefreshToken", () => {
  it("generates unique 256-bit tokens", () => {
    const firstToken = generateRefreshToken()

    expect(Buffer.from(firstToken, "base64url")).toHaveLength(32)
    expect(generateRefreshToken()).not.toBe(firstToken)
  })

  it("hashes deterministically without containing the token", () => {
    const refreshToken = generateRefreshToken()

    expect(hashRefreshToken(refreshToken)).toBe(hashRefreshToken(refreshToken))
    expect(hashRefreshToken(refreshToken)).toMatch(/^[0-9a-f]{64}$/)
  })
})
