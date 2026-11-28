import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { setupTestApp } from "../testing/setupTestApp"

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

describe("GET /api/health", () => {
  let app: Awaited<ReturnType<typeof setupTestApp>>["app"]

  beforeAll(async () => {
    ;({ app } = await setupTestApp())
  })

  afterAll(async () => {
    await app.close()
  })

  it("responds with 200 and status ok", async () => {
    const response = await app.inject({ method: "GET", url: "/api/health" })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toStrictEqual({ status: "ok" })
  })

  it("returns the request id in the x-request-id header", async () => {
    const response = await app.inject({ method: "GET", url: "/api/health" })

    expect(response.headers["x-request-id"]).toMatch(uuidPattern)
  })

  it("generates a different request id for each request", async () => {
    const firstResponse = await app.inject({ method: "GET", url: "/api/health" })
    const secondResponse = await app.inject({ method: "GET", url: "/api/health" })

    expect(firstResponse.headers["x-request-id"]).not.toBe(secondResponse.headers["x-request-id"])
  })
})
