import { z } from "zod"

const environmentSchema = z.object({
  HOST: z.string().min(1).default("127.0.0.1"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  LOG_FORMAT: z.enum(["json", "pretty"]).default("json"),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  JWT_SECRET: z.string().min(32),
  COOKIE_SECURE: z.stringbool(),
})

export type Config = {
  host: string
  port: number
  logLevel: z.infer<typeof environmentSchema>["LOG_LEVEL"]
  logFormat: z.infer<typeof environmentSchema>["LOG_FORMAT"]
  databaseUrl: string
  jwtSecret: string
  cookieSecure: boolean
}

export function parseConfig(environment: Record<string, string | undefined>): Config {
  const result = environmentSchema.safeParse(environment)
  if (!result.success) {
    throw new Error(`Invalid environment configuration:\n${z.prettifyError(result.error)}`)
  }
  return {
    host: result.data.HOST,
    port: result.data.PORT,
    logLevel: result.data.LOG_LEVEL,
    logFormat: result.data.LOG_FORMAT,
    databaseUrl: result.data.DATABASE_URL,
    jwtSecret: result.data.JWT_SECRET,
    cookieSecure: result.data.COOKIE_SECURE,
  }
}
