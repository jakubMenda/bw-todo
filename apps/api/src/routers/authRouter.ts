import { signInRequestSchema, signUpRequestSchema, toUserResponse, userResponseSchema } from "@bw-todo/domain"
import { z } from "zod"
import type { FastifyReply } from "fastify"
import type { FastifyPluginCallbackZod } from "fastify-type-provider-zod"
import { toAccessTokenPayload } from "../auth/accessToken"
import { clearAuthCookies, refreshTokenCookieName, setAuthCookies } from "../auth/authCookies"
import type { AuthService, AuthSession } from "../auth/authService"
import { UnauthorizedError } from "../errors"

export type AuthRouterOptions = {
  authService: AuthService
  cookieSecure: boolean
}

const tags = ["auth"]

export const authRouter: FastifyPluginCallbackZod<AuthRouterOptions> = (app, { authService, cookieSecure }, done) => {
  async function startSession(reply: FastifyReply, session: AuthSession) {
    const accessToken = await reply.jwtSign(toAccessTokenPayload(session.user))
    setAuthCookies(reply, { accessToken, refreshToken: session.refreshToken }, cookieSecure)
    return toUserResponse(session.user)
  }

  app.post(
    "/sign-up",
    {
      schema: {
        tags,
        summary: "Create an account and sign in",
        body: signUpRequestSchema,
        response: { 201: userResponseSchema },
      },
    },
    async (request, reply) => {
      const session = await authService.signUp(request.body)
      const user = await startSession(reply, session)
      return reply.code(201).send(user)
    },
  )

  app.post(
    "/sign-in",
    {
      schema: {
        tags,
        summary: "Sign in with email and password",
        body: signInRequestSchema,
        response: { 200: userResponseSchema },
      },
    },
    async (request, reply) => {
      const session = await authService.signIn(request.body)
      return startSession(reply, session)
    },
  )

  app.post(
    "/refresh-token",
    {
      schema: {
        tags,
        summary: "Exchange the refresh token cookie for new tokens",
        response: { 200: userResponseSchema },
      },
    },
    async (request, reply) => {
      const refreshToken = request.cookies[refreshTokenCookieName]
      try {
        if (refreshToken === undefined) {
          throw new UnauthorizedError("Missing refresh token")
        }
        const session = await authService.refresh(refreshToken)
        return await startSession(reply, session)
      } catch (error) {
        clearAuthCookies(reply, cookieSecure)
        throw error
      }
    },
  )

  app.post(
    "/sign-out",
    {
      schema: {
        tags,
        summary: "Revoke the refresh token and clear the auth cookies",
        response: { 204: z.null() },
      },
    },
    async (request, reply) => {
      await authService.signOut(request.cookies[refreshTokenCookieName])
      clearAuthCookies(reply, cookieSecure)
      return reply.code(204).send(null)
    },
  )

  done()
}
