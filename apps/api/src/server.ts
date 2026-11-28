import { buildApp } from "./app"
import { parseConfig } from "./config"
import { createDatabase, verifyDatabaseConnection } from "./database/database"
import { createRefreshTokenRepository } from "./repositories/refreshTokenRepository"
import { createTaskRepository } from "./repositories/taskRepository"
import { createUserRepository } from "./repositories/userRepository"

const config = parseConfig(process.env)
const { database, pool } = createDatabase(config.databaseUrl)
const app = await buildApp({
  config,
  userRepository: createUserRepository(database),
  refreshTokenRepository: createRefreshTokenRepository(database),
  taskRepository: createTaskRepository(database),
  currentDate: () => new Date(),
})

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
