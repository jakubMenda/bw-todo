import { buildApp } from "./app"
import { parseConfig } from "./config"

const config = parseConfig(process.env)
const app = await buildApp(config)

async function shutDown(signal: NodeJS.Signals) {
  app.log.info({ signal }, "Shutting down")
  await app.close()
  process.exit(0)
}

process.once("SIGTERM", shutDown)
process.once("SIGINT", shutDown)

try {
  await app.listen({ host: config.host, port: config.port })
} catch (error) {
  app.log.fatal(error, "Failed to start the server")
  process.exit(1)
}
