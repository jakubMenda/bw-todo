import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { toErrorResponse } from "./errorHandling"
import { ConflictError, NotFoundError, UnauthorizedError } from "./errors"
import { setupTestApp, type TestApp } from "./testing/setupTestApp"

describe("toErrorResponse", () => {
  it("keeps the public message of application errors", () => {
    expect(toErrorResponse(new ConflictError("Email is already registered"))).toStrictEqual({
      statusCode: 409,
      error: "Conflict",
      message: "Email is already registered",
    })
    expect(toErrorResponse(new UnauthorizedError())).toStrictEqual({
      statusCode: 401,
      error: "Unauthorized",
      message: "Unauthorized",
    })
    expect(toErrorResponse(new NotFoundError("Task not found"))).toMatchObject({ statusCode: 404 })
  })

  it("replaces the message and code of framework client errors with the status reason phrase", () => {
    const frameworkError = Object.assign(new Error("No Authorization was found in request.cookies"), {
      statusCode: 401,
      code: "FST_JWT_NO_AUTHORIZATION_IN_COOKIE",
    })

    expect(toErrorResponse(frameworkError)).toStrictEqual({
      statusCode: 401,
      error: "Unauthorized",
      message: "Unauthorized",
    })
  })

  it.each([
    ["a plain error", new Error("connection to 10.0.0.5:5432 refused")],
    ["an error with a 5xx status code", Object.assign(new Error("upstream details"), { statusCode: 502 })],
    ["a thrown string", "something broke"],
  ])("turns %s into a generic 500", (_description, error) => {
    expect(toErrorResponse(error)).toStrictEqual({
      statusCode: 500,
      error: "Internal Server Error",
      message: "Internal Server Error",
    })
  })
})

describe("error responses", () => {
  let app: TestApp

  beforeAll(async () => {
    ;({ app } = await setupTestApp())
    app.get("/api/test/unexpected-error", () => {
      throw new Error("database password is hunter2")
    })
  })

  afterAll(async () => {
    await app.close()
  })

  it("hides the details of unexpected errors", async () => {
    const response = await app.inject({ method: "GET", url: "/api/test/unexpected-error" })

    expect(response.statusCode).toBe(500)
    expect(response.json()).toStrictEqual({
      statusCode: 500,
      error: "Internal Server Error",
      message: "Internal Server Error",
    })
  })

  it("responds with a generic 404 for unknown routes without echoing the path", async () => {
    const response = await app.inject({ method: "GET", url: "/api/does-not-exist" })

    expect(response.statusCode).toBe(404)
    expect(response.json()).toStrictEqual({ statusCode: 404, error: "Not Found", message: "Not Found" })
  })

  it("responds with a generic 400 for validation errors", async () => {
    const response = await app.inject({ method: "POST", url: "/api/auth/sign-in", payload: {} })

    expect(response.statusCode).toBe(400)
    expect(response.json()).toStrictEqual({ statusCode: 400, error: "Bad Request", message: "Bad Request" })
  })

  it("responds with a generic 400 for malformed JSON", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/auth/sign-in",
      headers: { "content-type": "application/json" },
      payload: "{not json",
    })

    expect(response.statusCode).toBe(400)
    expect(response.json()).toStrictEqual({ statusCode: 400, error: "Bad Request", message: "Bad Request" })
  })

  it("responds with a generic 401 when the access token is missing", async () => {
    const response = await app.inject({ method: "GET", url: "/api/users/me" })

    expect(response.json()).toStrictEqual({ statusCode: 401, error: "Unauthorized", message: "Unauthorized" })
  })
})
