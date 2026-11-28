import { signedInHintCookieName } from "@bw-todo/domain"
import type { FastifyReply } from "fastify"
import { accessTokenLifetimeInSeconds } from "./accessToken"
import { refreshTokenLifetimeInDays } from "./refreshTokens"

export const accessTokenCookieName = "accessToken"
export const refreshTokenCookieName = "refreshToken"

const accessTokenCookiePath = "/"
export const refreshTokenCookiePath = "/api/auth"
const signedInHintCookiePath = "/"
const signedInHintCookieValue = "1"

const refreshTokenLifetimeInSeconds = refreshTokenLifetimeInDays * 24 * 60 * 60

type AuthTokens = {
  accessToken: string
  refreshToken: string
}

function createCookieOptions(path: string, secure: boolean, httpOnly = true) {
  return { path, secure, httpOnly, sameSite: "strict" } as const
}

export function setAuthCookies(reply: FastifyReply, tokens: AuthTokens, secure: boolean) {
  return reply
    .setCookie(accessTokenCookieName, tokens.accessToken, {
      ...createCookieOptions(accessTokenCookiePath, secure),
      maxAge: accessTokenLifetimeInSeconds,
    })
    .setCookie(refreshTokenCookieName, tokens.refreshToken, {
      ...createCookieOptions(refreshTokenCookiePath, secure),
      maxAge: refreshTokenLifetimeInSeconds,
    })
    .setCookie(signedInHintCookieName, signedInHintCookieValue, {
      ...createCookieOptions(signedInHintCookiePath, secure, false),
      maxAge: refreshTokenLifetimeInSeconds,
    })
}

export function clearAuthCookies(reply: FastifyReply, secure: boolean) {
  return reply
    .clearCookie(accessTokenCookieName, createCookieOptions(accessTokenCookiePath, secure))
    .clearCookie(refreshTokenCookieName, createCookieOptions(refreshTokenCookiePath, secure))
    .clearCookie(signedInHintCookieName, createCookieOptions(signedInHintCookiePath, secure, false))
}
