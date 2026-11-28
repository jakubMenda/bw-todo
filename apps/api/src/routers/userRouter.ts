import { toUserResponse, userResponseSchema } from "@bw-todo/domain"
import type { FastifyPluginCallbackZod } from "fastify-type-provider-zod"
import { authenticate } from "../auth/accessToken"
import { UnauthorizedError } from "../errors"
import type { UserRepository } from "../repositories/userRepository"

export type UserRouterOptions = {
  userRepository: UserRepository
}

export const userRouter: FastifyPluginCallbackZod<UserRouterOptions> = (app, { userRepository }, done) => {
  app.get(
    "/me",
    {
      onRequest: [authenticate],
      schema: {
        tags: ["users"],
        summary: "Get the signed-in user",
        security: [{ accessTokenCookie: [] }],
        response: { 200: userResponseSchema },
      },
    },
    async (request) => {
      const user = await userRepository.findById(request.user.id)
      if (!user) {
        throw new UnauthorizedError()
      }
      return toUserResponse(user)
    },
  )

  done()
}
