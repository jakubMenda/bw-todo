import fastifySwagger from "@fastify/swagger"
import fastifySwaggerUserInterface from "@fastify/swagger-ui"
import { randomUUID } from "node:crypto"
import Fastify, { LogController } from "fastify"
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod"
import type { Config } from "./config"
import { createLoggerOptions } from "./logger"
import { healthRouter } from "./routers/healthRouter"

export async function buildApp(config: Pick<Config, "logLevel" | "logFormat">) {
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

  await app.register(fastifySwagger, {
    openapi: {
      openapi: "3.1.0",
      info: { title: "BindWorks ToDo API", version: "1.0.0" },
    },
    transform: jsonSchemaTransform,
  })
  await app.register(fastifySwaggerUserInterface, { routePrefix: "/docs" })

  await app.register(healthRouter)

  return app
}
