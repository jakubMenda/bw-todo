import fastifySwagger from "@fastify/swagger"
import fastifySwaggerUserInterface from "@fastify/swagger-ui"
import Fastify from "fastify"
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod"
import type { Config } from "./config"
import { healthRouter } from "./routers/healthRouter"

export async function buildApp(config: Pick<Config, "logLevel">) {
  const app = Fastify({ logger: { level: config.logLevel } }).withTypeProvider<ZodTypeProvider>()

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
