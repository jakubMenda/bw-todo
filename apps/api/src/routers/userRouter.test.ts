import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"
import { accessTokenCookieName } from "../auth/authCookies"
import type { Database } from "../database/database"
import { userTable } from "../database/schema"
import { getCookieValue } from "../testing/cookies"
import { resetDatabase, setupTestApp } from "../testing/setupTestApp"

describe("GET /api/users/me", () => {
  let app: Awaited<ReturnType<typeof setupTestApp>>["app"]
  let database: Database

  beforeAll(async () => {
    ;({ app, database } = await setupTestApp())
  })

  beforeEach(async () => {
    await resetDatabase(database)
  })

  afterAll(async () => {
    await app.close()
  })

  async function signUpAndGetAccessToken() {
    const response = await app.inject({
      method: "POST",
      url: "/api/auth/sign-up",
      payload: { email: "alice@example.com", password: "Str0ng!password" },
    })
    return getCookieValue(response, accessTokenCookieName)
  }

  function getMe(cookies: Record<string, string>) {
    return app.inject({ method: "GET", url: "/api/users/me", cookies })
  }

  it("returns the signed-in user", async () => {
    const accessToken = await signUpAndGetAccessToken()

    const response = await getMe({ [accessTokenCookieName]: accessToken })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toMatchObject({ email: "alice@example.com" })
  })

  it("responds 401 without an access token", async () => {
    expect((await getMe({})).statusCode).toBe(401)
  })

  it("responds 401 for a tampered access token", async () => {
    const accessToken = await signUpAndGetAccessToken()

    const response = await getMe({ [accessTokenCookieName]: `${accessToken}x` })

    expect(response.statusCode).toBe(401)
  })

  it("responds 401 for an expired access token", async () => {
    const expiredAccessToken = app.jwt.sign(
      { sub: "01a2224d-061f-7ebd-8256-6bce9a74faec", email: "alice@example.com" },
      { expiresIn: 300, clockTimestamp: Date.now() - 301_000 },
    )

    const response = await getMe({ [accessTokenCookieName]: expiredAccessToken })

    expect(response.statusCode).toBe(401)
    expect(response.json()).toStrictEqual({ statusCode: 401, error: "Unauthorized", message: "Unauthorized" })
  })

  it("responds 401 when the user no longer exists", async () => {
    const accessToken = await signUpAndGetAccessToken()
    await database.delete(userTable)

    const response = await getMe({ [accessTokenCookieName]: accessToken })

    expect(response.statusCode).toBe(401)
  })
})
