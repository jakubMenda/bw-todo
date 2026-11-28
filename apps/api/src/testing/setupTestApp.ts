import { sql } from "drizzle-orm"
import { buildApp } from "../app"
import { createDatabase, type Database } from "../database/database"
import { createRefreshTokenRepository } from "../repositories/refreshTokenRepository"
import { createUserRepository } from "../repositories/userRepository"
import { getTestDatabaseUrl } from "./testDatabase"

export const testJwtSecret = "test-jwt-secret-that-is-at-least-32-characters-long"

export async function setupTestApp() {
  const { database, pool } = createDatabase(getTestDatabaseUrl())
  const app = await buildApp({
    config: { logLevel: "silent", logFormat: "json", jwtSecret: testJwtSecret, cookieSecure: false },
    userRepository: createUserRepository(database),
    refreshTokenRepository: createRefreshTokenRepository(database),
  })
  app.addHook("onClose", async () => {
    await pool.end()
  })
  return { app, database }
}

export async function resetDatabase(database: Database) {
  await database.execute(sql`TRUNCATE TABLE "user", refresh_token CASCADE`)
}
