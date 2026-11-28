import { randomUUID } from "node:crypto"
import fastifyCookie from "@fastify/cookie"
import fastifyJwt from "@fastify/jwt"
import fastifySwagger from "@fastify/swagger"
import fastifySwaggerUserInterface from "@fastify/swagger-ui"
import Fastify, { LogController } from "fastify"
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type FastifyPluginAsyncZod,
  type ZodTypeProvider,
} from "fastify-type-provider-zod"
import { accessTokenLifetimeInSeconds, toAuthenticatedUser } from "./auth/accessToken"
import { accessTokenCookieName } from "./auth/authCookies"
import { createAuthService } from "./auth/authService"
import type { Config } from "./config"
import { registerErrorHandling } from "./errorHandling"
import { createLoggerOptions } from "./logger"
import type { RefreshTokenRepository } from "./repositories/refreshTokenRepository"
import type { TaskRepository } from "./repositories/taskRepository"
import type { UserRepository } from "./repositories/userRepository"
import { authRouter } from "./routers/authRouter"
import { healthRouter } from "./routers/healthRouter"
import { taskRouter } from "./routers/taskRouter"
import { userRouter } from "./routers/userRouter"
import { createTaskService } from "./tasks/taskService"

export type AppDependencies = {
  config: Pick<Config, "logLevel" | "logFormat" | "jwtSecret" | "cookieSecure">
  userRepository: UserRepository
  refreshTokenRepository: RefreshTokenRepository
  taskRepository: TaskRepository
  currentDate: () => Date
}

const apiPrefix = "/api"

const apiRouter: FastifyPluginAsyncZod<AppDependencies> = async (
  app,
  { config, userRepository, refreshTokenRepository, taskRepository, currentDate },
) => {
  const authService = createAuthService({ userRepository, refreshTokenRepository, currentDate })
  const taskService = createTaskService({ taskRepository, currentDate })

  await app.register(healthRouter)
  await app.register(authRouter, { prefix: "/auth", authService, cookieSecure: config.cookieSecure })
  await app.register(userRouter, { prefix: "/users", userRepository })
  await app.register(taskRouter, { prefix: "/tasks", taskService })
}

export async function buildApp(dependencies: AppDependencies) {
  const { config } = dependencies
  const app = Fastify({
    logger: createLoggerOptions(config),
    genReqId: () => randomUUID(),
    logController: new LogController({ requestIdLogLabel: "requestId" }),
  }).withTypeProvider<ZodTypeProvider>()

  app.addHook("onRequest", async (request, reply) => {
    reply.header("x-request-id", request.id)
  })

  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)
  registerErrorHandling(app)

  await app.register(fastifyCookie)
  await app.register(fastifyJwt, {
    secret: config.jwtSecret,
    cookie: { cookieName: accessTokenCookieName, signed: false },
    sign: { expiresIn: accessTokenLifetimeInSeconds },
    formatUser: toAuthenticatedUser,
  })

  await app.register(fastifySwagger, {
    openapi: {
      openapi: "3.1.0",
      info: { title: "BindWorks ToDo API", version: "1.0.0" },
      components: {
        securitySchemes: {
          accessTokenCookie: { type: "apiKey", in: "cookie", name: accessTokenCookieName },
        },
      },
    },
    transform: jsonSchemaTransform,
  })
  await app.register(fastifySwaggerUserInterface, { routePrefix: `${apiPrefix}/docs` })

  await app.register(apiRouter, { prefix: apiPrefix, ...dependencies })

  return app
}
