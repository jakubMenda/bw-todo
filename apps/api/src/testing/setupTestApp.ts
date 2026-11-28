import { sql } from "drizzle-orm"
import { buildApp } from "../app"
import { accessTokenCookieName } from "../auth/authCookies"
import { createDatabase, type Database } from "../database/database"
import { createRefreshTokenRepository } from "../repositories/refreshTokenRepository"
import { createTaskRepository } from "../repositories/taskRepository"
import { createUserRepository } from "../repositories/userRepository"
import { getCookieValue } from "./cookies"
import { getTestDatabaseUrl } from "./testDatabase"

export const testJwtSecret = "test-jwt-secret-that-is-at-least-32-characters-long"
export const testPassword = "Str0ng!password"

type SetupTestAppOptions = {
  currentDate?: () => Date
}

export type TestApp = Awaited<ReturnType<typeof setupTestApp>>["app"]

export async function setupTestApp({ currentDate = () => new Date() }: SetupTestAppOptions = {}) {
  const { database, pool } = createDatabase(getTestDatabaseUrl())
  const app = await buildApp({
    config: { logLevel: "silent", logFormat: "json", jwtSecret: testJwtSecret, cookieSecure: false },
    userRepository: createUserRepository(database),
    refreshTokenRepository: createRefreshTokenRepository(database),
    taskRepository: createTaskRepository(database),
    currentDate,
  })

  app.addHook("onClose", async () => {
    await pool.end()
  })

  return { app, database }
}

export async function resetDatabase(database: Database) {
  await database.execute(sql`TRUNCATE TABLE "user", refresh_token, task CASCADE`)
}

export async function signUpAndGetAccessToken(app: TestApp, email: string) {
  const response = await app.inject({
    method: "POST",
    url: "/api/auth/sign-up",
    payload: { email, password: testPassword },
  })

  return getCookieValue(response, accessTokenCookieName)
}
