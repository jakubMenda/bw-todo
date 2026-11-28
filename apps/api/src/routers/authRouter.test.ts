import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"
import { signedInHintCookieName } from "@bw-todo/domain"
import { accessTokenCookieName, refreshTokenCookieName } from "../auth/authCookies"
import type { Database } from "../database/database"
import { refreshTokenTable } from "../database/schema"
import { findCookie, getCookieValue } from "../testing/cookies"
import { resetDatabase, setupTestApp } from "../testing/setupTestApp"

const credentials = { email: "alice@example.com", password: "Str0ng!password" }

describe("auth router", () => {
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

  function signUp(body: object = credentials) {
    return app.inject({ method: "POST", url: "/api/auth/sign-up", payload: body })
  }

  function signIn(body: object = credentials) {
    return app.inject({ method: "POST", url: "/api/auth/sign-in", payload: body })
  }

  function refresh(refreshToken?: string) {
    return app.inject({
      method: "POST",
      url: "/api/auth/refresh-token",
      cookies: refreshToken === undefined ? {} : { [refreshTokenCookieName]: refreshToken },
    })
  }

  function getMe(accessToken: string) {
    return app.inject({ method: "GET", url: "/api/users/me", cookies: { [accessTokenCookieName]: accessToken } })
  }

  describe("POST /api/auth/sign-up", () => {
    it("creates the user, normalizes the email and returns it without the password hash", async () => {
      const response = await signUp({ ...credentials, email: "  Alice@Example.COM " })

      expect(response.statusCode).toBe(201)
      const body = response.json<Record<string, unknown>>()
      expect(Object.keys(body).toSorted()).toStrictEqual(["createdAt", "email", "id"])
      expect(body.email).toBe("alice@example.com")
    })

    it("sets HttpOnly SameSite=Strict cookies with the agreed paths and lifetimes", async () => {
      const response = await signUp()

      expect(findCookie(response, accessTokenCookieName)).toMatchObject({
        path: "/",
        httpOnly: true,
        sameSite: "Strict",
        maxAge: 300,
      })
      expect(findCookie(response, refreshTokenCookieName)).toMatchObject({
        path: "/api/auth",
        httpOnly: true,
        sameSite: "Strict",
        maxAge: 604800,
      })
    })

    it("sets a non-HttpOnly signed-in hint cookie for page routing", async () => {
      const response = await signUp()

      const hintCookie = findCookie(response, signedInHintCookieName)
      expect(hintCookie).toMatchObject({ value: "1", path: "/", sameSite: "Strict", maxAge: 604800 })
      expect(hintCookie?.httpOnly).not.toBe(true)
    })

    it("signs the user in right away", async () => {
      const signUpResponse = await signUp()

      const meResponse = await getMe(getCookieValue(signUpResponse, accessTokenCookieName))

      expect(meResponse.statusCode).toBe(200)
      expect(meResponse.json()).toStrictEqual(signUpResponse.json())
    })

    it("responds 409 when the email is already registered in any letter case", async () => {
      await signUp()

      const response = await signUp({ ...credentials, email: "ALICE@example.com" })

      expect(response.statusCode).toBe(409)
      expect(response.json()).toMatchObject({ message: "Email is already registered" })
    })

    it.each([
      ["too short", "S0rt!"],
      ["missing an uppercase letter", "str0ng!password"],
      ["missing a lowercase letter", "STR0NG!PASSWORD"],
      ["missing a digit", "Strong!password"],
      ["missing a symbol", "Str0ngpassword"],
      ["too long", `Aa1!${"a".repeat(125)}`],
    ])("responds 400 for a password %s", async (_description, password) => {
      const response = await signUp({ ...credentials, password })

      expect(response.statusCode).toBe(400)
    })

    it("responds 400 for an invalid email", async () => {
      const response = await signUp({ ...credentials, email: "not-an-email" })

      expect(response.statusCode).toBe(400)
    })
  })

  describe("POST /api/auth/sign-in", () => {
    beforeEach(async () => {
      await signUp()
    })

    it("signs in with the correct password in any email letter case", async () => {
      const response = await signIn({ ...credentials, email: "Alice@Example.com" })

      expect(response.statusCode).toBe(200)
      expect(response.json()).toMatchObject({ email: "alice@example.com" })
      expect(findCookie(response, accessTokenCookieName)).toBeDefined()
      expect(findCookie(response, refreshTokenCookieName)).toBeDefined()
    })

    it("responds 404 with the same body for a wrong password and an unknown email", async () => {
      const wrongPasswordResponse = await signIn({ ...credentials, password: "Wr0ng!password" })
      const unknownEmailResponse = await signIn({ ...credentials, email: "nobody@example.com" })

      expect(wrongPasswordResponse.statusCode).toBe(404)
      expect(unknownEmailResponse.statusCode).toBe(404)
      expect(wrongPasswordResponse.json()).toStrictEqual({
        statusCode: 404,
        error: "Not Found",
        message: "Invalid email or password",
      })
      expect(unknownEmailResponse.json()).toStrictEqual(wrongPasswordResponse.json())
      expect(findCookie(wrongPasswordResponse, accessTokenCookieName)).toBeUndefined()
    })
  })

  describe("POST /api/auth/refresh-token", () => {
    it("rotates the refresh token and revokes the old one", async () => {
      const oldRefreshToken = getCookieValue(await signUp(), refreshTokenCookieName)

      const response = await refresh(oldRefreshToken)

      expect(response.statusCode).toBe(200)
      expect(response.json()).toMatchObject({ email: credentials.email })
      const newRefreshToken = getCookieValue(response, refreshTokenCookieName)
      expect(newRefreshToken).not.toBe(oldRefreshToken)
      expect((await getMe(getCookieValue(response, accessTokenCookieName))).statusCode).toBe(200)
      const storedTokens = await database.select().from(refreshTokenTable)
      expect(storedTokens.filter((token) => token.revokedAt === null)).toHaveLength(1)
    })

    it("revokes all sessions of the user when a rotated token is reused", async () => {
      const stolenRefreshToken = getCookieValue(await signUp(), refreshTokenCookieName)
      const otherSessionToken = getCookieValue(await signIn(), refreshTokenCookieName)
      const rotatedRefreshToken = getCookieValue(await refresh(stolenRefreshToken), refreshTokenCookieName)

      const reuseResponse = await refresh(stolenRefreshToken)

      expect(reuseResponse.statusCode).toBe(401)
      expect((await refresh(rotatedRefreshToken)).statusCode).toBe(401)
      expect((await refresh(otherSessionToken)).statusCode).toBe(401)
    })

    it("responds 401 for an expired refresh token", async () => {
      const refreshToken = getCookieValue(await signUp(), refreshTokenCookieName)
      await database.update(refreshTokenTable).set({ expiresAt: new Date(Date.now() - 1000) })

      const response = await refresh(refreshToken)

      expect(response.statusCode).toBe(401)
    })

    it("responds 401 and clears the cookies for an unknown refresh token", async () => {
      const response = await refresh("unknown-refresh-token")

      expect(response.statusCode).toBe(401)
      expect(findCookie(response, accessTokenCookieName)).toMatchObject({ value: "", maxAge: 0 })
      expect(findCookie(response, refreshTokenCookieName)).toMatchObject({ value: "", maxAge: 0, path: "/api/auth" })
      expect(findCookie(response, signedInHintCookieName)).toMatchObject({ value: "", maxAge: 0, path: "/" })
    })

    it("responds 401 without a refresh token cookie", async () => {
      const response = await refresh()

      expect(response.statusCode).toBe(401)
    })
  })

  describe("POST /api/auth/sign-out", () => {
    it("revokes the refresh token and clears both cookies", async () => {
      const refreshToken = getCookieValue(await signUp(), refreshTokenCookieName)

      const response = await app.inject({
        method: "POST",
        url: "/api/auth/sign-out",
        cookies: { [refreshTokenCookieName]: refreshToken },
      })

      expect(response.statusCode).toBe(204)
      expect(findCookie(response, accessTokenCookieName)).toMatchObject({ value: "", maxAge: 0 })
      expect(findCookie(response, refreshTokenCookieName)).toMatchObject({ value: "", maxAge: 0 })
      expect(findCookie(response, signedInHintCookieName)).toMatchObject({ value: "", maxAge: 0 })
      expect((await refresh(refreshToken)).statusCode).toBe(401)
    })

    it("only revokes the signed-out session", async () => {
      const signedOutToken = getCookieValue(await signUp(), refreshTokenCookieName)
      const otherSessionToken = getCookieValue(await signIn(), refreshTokenCookieName)

      await app.inject({
        method: "POST",
        url: "/api/auth/sign-out",
        cookies: { [refreshTokenCookieName]: signedOutToken },
      })

      const storedTokens = await database.select().from(refreshTokenTable)
      expect(storedTokens.filter((token) => token.revokedAt === null)).toHaveLength(1)
      expect((await refresh(otherSessionToken)).statusCode).toBe(200)
    })

    it("responds 204 even without a refresh token cookie", async () => {
      const response = await app.inject({ method: "POST", url: "/api/auth/sign-out" })

      expect(response.statusCode).toBe(204)
    })
  })
})
