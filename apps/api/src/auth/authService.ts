import { randomBytes } from "node:crypto"
import type { SignInRequest, SignUpRequest, User } from "@bw-todo/domain"
import { UnauthorizedError } from "../errors"
import type { RefreshTokenRepository } from "../repositories/refreshTokenRepository"
import type { UserRepository } from "../repositories/userRepository"
import { hashPassword, verifyPassword } from "./passwordHashing"
import {
  calculateRefreshTokenExpiry,
  generateRefreshToken,
  getRefreshTokenStatus,
  hashRefreshToken,
} from "./refreshTokens"

export type AuthSession = {
  user: User
  refreshToken: string
}

export type AuthServiceDependencies = {
  userRepository: UserRepository
  refreshTokenRepository: RefreshTokenRepository
  currentDate: () => Date
}

const invalidCredentialsMessage = "Invalid email or password"
const invalidRefreshTokenMessage = "Invalid refresh token"

export function createAuthService({ userRepository, refreshTokenRepository, currentDate }: AuthServiceDependencies) {
  const dummyPasswordHash = hashPassword(randomBytes(16).toString("hex"))

  async function issueRefreshToken(userId: string) {
    const refreshToken = generateRefreshToken()
    await refreshTokenRepository.create({
      userId,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt: calculateRefreshTokenExpiry(currentDate()),
    })
    return refreshToken
  }

  async function revokeAllSessionsAndReject(userId: string): Promise<never> {
    await refreshTokenRepository.revokeAllActiveForUser(userId, currentDate())
    throw new UnauthorizedError(invalidRefreshTokenMessage)
  }

  return {
    async signUp({ email, password }: SignUpRequest): Promise<AuthSession> {
      const passwordHash = await hashPassword(password)
      const user = await userRepository.create({ email, passwordHash })
      const refreshToken = await issueRefreshToken(user.id)

      return { user, refreshToken }
    },

    async signIn({ email, password }: SignInRequest): Promise<AuthSession> {
      const userWithPasswordHash = await userRepository.findWithPasswordHashByEmail(email)

      if (!userWithPasswordHash) {
        await verifyPassword(password, await dummyPasswordHash)
        throw new UnauthorizedError(invalidCredentialsMessage)
      }

      const { passwordHash, ...user } = userWithPasswordHash

      const isPasswordValid = await verifyPassword(password, passwordHash)
      
      if (!isPasswordValid) {
        throw new UnauthorizedError(invalidCredentialsMessage)
      }

      const refreshToken = await issueRefreshToken(user.id)

      return { user, refreshToken }
    },

    async refresh(refreshToken: string): Promise<AuthSession> {
      const storedRefreshToken = await refreshTokenRepository.findByTokenHash(hashRefreshToken(refreshToken))
      
      if (!storedRefreshToken) {
        throw new UnauthorizedError(invalidRefreshTokenMessage)
      }

      const status = getRefreshTokenStatus(storedRefreshToken, currentDate())
      if (status === "revoked") {
        return revokeAllSessionsAndReject(storedRefreshToken.userId)
      }

      if (status === "expired") {
        throw new UnauthorizedError(invalidRefreshTokenMessage)
      }

      const wasRevokedNow = await refreshTokenRepository.revokeIfActive(storedRefreshToken.id, currentDate())
      
      if (!wasRevokedNow) {
        return revokeAllSessionsAndReject(storedRefreshToken.userId)
      }

      const user = await userRepository.findById(storedRefreshToken.userId)
      
      if (!user) {
        throw new UnauthorizedError(invalidRefreshTokenMessage)
      }

      const newRefreshToken = await issueRefreshToken(user.id)

      return { user, refreshToken: newRefreshToken }
    },

    async signOut(refreshToken: string | undefined): Promise<void> {
      if (refreshToken === undefined) {
        return
      }

      const storedRefreshToken = await refreshTokenRepository.findByTokenHash(hashRefreshToken(refreshToken))
      
      if (storedRefreshToken) {
        await refreshTokenRepository.revokeIfActive(storedRefreshToken.id, currentDate())
      }
    },
  }
}

export type AuthService = ReturnType<typeof createAuthService>
