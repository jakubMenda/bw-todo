import type { FastifyPluginCallbackZod } from "fastify-type-provider-zod"
import { z } from "zod"

const healthResponseSchema = z.object({
  status: z.literal("ok"),
})

export const healthRouter: FastifyPluginCallbackZod = (app, _options, done) => {
  app.get(
    "/health",
    {
      schema: {
        tags: ["health"],
        summary: "Check that the API is up",
        response: { 200: healthResponseSchema },
      },
    },
    () => ({ status: "ok" as const }),
  )
  done()
}
