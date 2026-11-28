import type { FastifyServerOptions } from "fastify"
import type { Config } from "./config"

const sensitiveFieldNames = ["password", "passwordHash", "token", "accessToken", "refreshToken"]

const sensitiveHeaderNames = ["authorization", "cookie", "set-cookie"]

const redactedPaths = [
  ...sensitiveHeaderNames.flatMap((headerName) => [`headers["${headerName}"]`, `*.headers["${headerName}"]`]),
  ...sensitiveFieldNames,
  ...sensitiveFieldNames.map((fieldName) => `*.${fieldName}`),
]

const prettyTransport = {
  target: "pino-pretty",
  options: {
    colorize: true,
    translateTime: "SYS:HH:MM:ss.l",
    ignore: "pid,hostname",
  },
}

type LoggerOptions = Exclude<FastifyServerOptions["logger"], boolean | undefined>

export function createLoggerOptions(config: Pick<Config, "logLevel" | "logFormat">): LoggerOptions {
  return {
    level: config.logLevel,
    redact: redactedPaths,
    ...(config.logFormat === "pretty" ? { transport: prettyTransport } : {}),
  }
}
