import { buildApp } from "./app"
import { parseConfig } from "./config"
import { createDatabase, verifyDatabaseConnection } from "./database/database"

const config = parseConfig(process.env)
const { database, pool } = createDatabase(config.databaseUrl)
const app = await buildApp(config)

app.addHook("onClose", async () => {
  await pool.end()
})

async function shutDown(signal: NodeJS.Signals) {
  app.log.info({ signal }, "Shutting down")
  try {
    await app.close()
    process.exit(0)
  } catch (error) {
    app.log.fatal(error, "Failed to shut down gracefully")
    process.exit(1)
  }
}

process.once("SIGTERM", (signal) => void shutDown(signal))
process.once("SIGINT", (signal) => void shutDown(signal))

try {
  await verifyDatabaseConnection(database)
  await app.listen({ host: config.host, port: config.port })
} catch (error) {
  app.log.fatal(error, "Failed to start the server")
  process.exit(1)
}
