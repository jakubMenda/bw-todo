import type { AccessTokenPayload, AuthenticatedUser } from "@bw-todo/domain"
import type { FastifyRequest } from "fastify"

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: AccessTokenPayload
    user: AuthenticatedUser
  }
}

export const accessTokenLifetimeInSeconds = 5 * 60

export function toAccessTokenPayload(user: AuthenticatedUser): AccessTokenPayload {
  return { sub: user.id, email: user.email }
}

export function toAuthenticatedUser(payload: AccessTokenPayload): AuthenticatedUser {
  return { id: payload.sub, email: payload.email }
}

export async function authenticate(request: FastifyRequest) {
  await request.jwtVerify()
}
