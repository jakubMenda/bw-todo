import type { TaskListResponse, TaskResponse } from "@bw-todo/domain"
import { eq } from "drizzle-orm"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"
import { accessTokenCookieName } from "../auth/authCookies"
import type { Database } from "../database/database"
import { taskTable } from "../database/schema"
import { resetDatabase, setupTestApp, signUpAndGetAccessToken, type TestApp } from "../testing/setupTestApp"

const currentDate = new Date("2026-06-15T12:00:00.000Z")
const yesterday = "2026-06-14"
const today = "2026-06-15"
const tomorrow = "2026-06-16"

describe("task router", () => {
  let app: TestApp
  let database: Database
  let aliceToken: string
  let bobToken: string

  beforeAll(async () => {
    ;({ app, database } = await setupTestApp({ currentDate: () => currentDate }))
  })

  beforeEach(async () => {
    await resetDatabase(database)
    aliceToken = await signUpAndGetAccessToken(app, "alice@example.com")
    bobToken = await signUpAndGetAccessToken(app, "bob@example.com")
  })

  afterAll(async () => {
    await app.close()
  })

  function request(accessToken: string, method: "GET" | "POST" | "PATCH" | "DELETE", url: string, payload?: object) {
    return app.inject({ method, url, cookies: { [accessTokenCookieName]: accessToken }, ...(payload && { payload }) })
  }

  async function createTask(accessToken: string, payload: object) {
    const response = await request(accessToken, "POST", "/api/tasks", payload)
    expect(response.statusCode).toBe(201)

    return response.json<TaskResponse>()
  }

  async function listTasks(accessToken: string, query = "") {
    const response = await request(accessToken, "GET", `/api/tasks${query}`)
    expect(response.statusCode).toBe(200)

    return response.json<TaskListResponse>()
  }

  function namesOf(list: TaskListResponse) {
    return list.items.map((task) => task.name)
  }

  it.each([
    ["POST", "/api/tasks"],
    ["GET", "/api/tasks"],
    ["GET", "/api/tasks/summary"],
    ["GET", "/api/tasks/01a2224d-061f-7ebd-8256-6bce9a74faec"],
    ["PATCH", "/api/tasks/01a2224d-061f-7ebd-8256-6bce9a74faec"],
    ["DELETE", "/api/tasks/01a2224d-061f-7ebd-8256-6bce9a74faec"],
  ] as const)("%s %s responds 401 without an access token", async (method, url) => {
    const response = await app.inject({ method, url })

    expect(response.statusCode).toBe(401)
  })

  describe("POST /api/tasks", () => {
    it("creates a task with defaults and a trimmed name", async () => {
      const task = await createTask(aliceToken, { name: "  Buy milk  " })

      expect(task).toMatchObject({
        name: "Buy milk",
        description: null,
        priority: "MEDIUM",
        dueDate: null,
        isDone: false,
        completedAt: null,
        status: "ACTIVE",
      })
    })

    it("stores all given fields", async () => {
      const task = await createTask(aliceToken, {
        name: "Pay rent",
        description: "Before the 20th",
        priority: "HIGH",
        dueDate: tomorrow,
      })

      expect(task).toMatchObject({ description: "Before the 20th", priority: "HIGH", dueDate: tomorrow })
    })

    it("accepts today and yesterday in UTC as the due date", async () => {
      expect((await request(aliceToken, "POST", "/api/tasks", { name: "Today", dueDate: today })).statusCode).toBe(201)
      expect(
        (await request(aliceToken, "POST", "/api/tasks", { name: "Yesterday", dueDate: yesterday })).statusCode,
      ).toBe(201)
    })

    it("responds 400 for a due date further in the past", async () => {
      const response = await request(aliceToken, "POST", "/api/tasks", { name: "Too late", dueDate: "2026-06-13" })

      expect(response.statusCode).toBe(400)
      expect(response.json()).toStrictEqual({
        statusCode: 400,
        error: "Bad Request",
        message: "Due date can't be in the past",
      })
    })

    it.each([
      ["an empty name", { name: "   " }],
      ["a name over 200 characters", { name: "a".repeat(201) }],
      ["a description over 2000 characters", { name: "Task", description: "a".repeat(2001) }],
      ["an unknown priority", { name: "Task", priority: "URGENT" }],
      ["an invalid due date", { name: "Task", dueDate: "2026-13-01" }],
    ])("responds 400 for %s", async (_description, payload) => {
      const response = await request(aliceToken, "POST", "/api/tasks", payload)

      expect(response.statusCode).toBe(400)
    })
  })

  describe("GET /api/tasks/:id", () => {
    it("returns the user's own task", async () => {
      const task = await createTask(aliceToken, { name: "Buy milk" })

      const response = await request(aliceToken, "GET", `/api/tasks/${task.id}`)

      expect(response.statusCode).toBe(200)
      expect(response.json()).toStrictEqual(task)
    })

    it("responds 404 for another user's task", async () => {
      const task = await createTask(aliceToken, { name: "Buy milk" })

      const response = await request(bobToken, "GET", `/api/tasks/${task.id}`)

      expect(response.statusCode).toBe(404)
    })

    it("responds 404 for a task that does not exist", async () => {
      const response = await request(aliceToken, "GET", "/api/tasks/01a2224d-061f-7ebd-8256-6bce9a74faec")

      expect(response.statusCode).toBe(404)
    })

    it("responds 400 for an id that is not a uuid", async () => {
      const response = await request(aliceToken, "GET", "/api/tasks/123")

      expect(response.statusCode).toBe(400)
    })
  })

  describe("PATCH /api/tasks/:id", () => {
    it("updates the given fields and keeps the others", async () => {
      const task = await createTask(aliceToken, { name: "Buy milk", description: "2 litres", dueDate: tomorrow })

      const response = await request(aliceToken, "PATCH", `/api/tasks/${task.id}`, {
        name: "Buy oat milk",
        dueDate: null,
      })

      expect(response.statusCode).toBe(200)
      expect(response.json()).toMatchObject({ name: "Buy oat milk", description: "2 litres", dueDate: null })
    })

    it("marks a task as done and reopens it", async () => {
      const task = await createTask(aliceToken, { name: "Buy milk", dueDate: yesterday })

      const doneResponse = await request(aliceToken, "PATCH", `/api/tasks/${task.id}`, { isDone: true })
      expect(doneResponse.json()).toMatchObject({
        isDone: true,
        completedAt: currentDate.toISOString(),
        status: "DONE",
      })

      const reopenedResponse = await request(aliceToken, "PATCH", `/api/tasks/${task.id}`, { isDone: false })
      expect(reopenedResponse.json()).toMatchObject({ isDone: false, completedAt: null, status: "EXPIRED" })
    })

    it("responds 404 for another user's task and leaves it unchanged", async () => {
      const task = await createTask(aliceToken, { name: "Buy milk" })

      const response = await request(bobToken, "PATCH", `/api/tasks/${task.id}`, { name: "Hacked" })

      expect(response.statusCode).toBe(404)
      const [storedTask] = await database.select().from(taskTable).where(eq(taskTable.id, task.id))
      expect(storedTask?.name).toBe("Buy milk")
    })

    it("responds 400 for an empty change set", async () => {
      const task = await createTask(aliceToken, { name: "Buy milk" })

      const response = await request(aliceToken, "PATCH", `/api/tasks/${task.id}`, {})

      expect(response.statusCode).toBe(400)
    })
  })

  describe("DELETE /api/tasks/:id", () => {
    it("deletes the user's own task", async () => {
      const task = await createTask(aliceToken, { name: "Buy milk" })

      const response = await request(aliceToken, "DELETE", `/api/tasks/${task.id}`)

      expect(response.statusCode).toBe(204)
      expect((await request(aliceToken, "GET", `/api/tasks/${task.id}`)).statusCode).toBe(404)
    })

    it("responds 404 for another user's task and keeps it", async () => {
      const task = await createTask(aliceToken, { name: "Buy milk" })

      const response = await request(bobToken, "DELETE", `/api/tasks/${task.id}`)

      expect(response.statusCode).toBe(404)
      expect((await request(aliceToken, "GET", `/api/tasks/${task.id}`)).statusCode).toBe(200)
    })
  })

  describe("GET /api/tasks", () => {
    it("lists only the user's own tasks, newest first", async () => {
      await createTask(aliceToken, { name: "First" })
      await createTask(bobToken, { name: "Bob's task" })
      await createTask(aliceToken, { name: "Second" })

      const list = await listTasks(aliceToken)

      expect(namesOf(list)).toStrictEqual(["Second", "First"])
      expect(list).toMatchObject({ page: 1, pageSize: 20, totalCount: 2, totalPages: 1 })
    })

    it("paginates", async () => {
      for (const index of Array.from({ length: 25 }, (_value, position) => position + 1)) {
        await createTask(aliceToken, { name: `Task ${String(index)}` })
      }

      const lastPage = await listTasks(aliceToken, "?page=3&pageSize=10")

      expect(namesOf(lastPage)).toStrictEqual(["Task 5", "Task 4", "Task 3", "Task 2", "Task 1"])
      expect(lastPage).toMatchObject({ page: 3, pageSize: 10, totalCount: 25, totalPages: 3 })
    })

    it.each([
      ["a page size over 100", "?pageSize=101"],
      ["page 0", "?page=0"],
      ["an unknown status", "?status=OPEN"],
      ["an unknown priority", "?priority=URGENT"],
    ])("responds 400 for %s", async (_description, query) => {
      const response = await request(aliceToken, "GET", `/api/tasks${query}`)

      expect(response.statusCode).toBe(400)
    })

    describe("with status and priority filters", () => {
      beforeEach(async () => {
        await createTask(aliceToken, { name: "No due date", priority: "LOW" })
        await createTask(aliceToken, { name: "Due today", priority: "HIGH", dueDate: today })
        await createTask(aliceToken, { name: "Due tomorrow", dueDate: tomorrow })
        await createTask(aliceToken, { name: "Due yesterday", priority: "HIGH", dueDate: yesterday })
        const doneTask = await createTask(aliceToken, { name: "Done but was due yesterday", dueDate: yesterday })
        await request(aliceToken, "PATCH", `/api/tasks/${doneTask.id}`, { isDone: true })
      })

      it.each([
        ["ACTIVE", ["Due tomorrow", "Due today", "No due date"]],
        ["EXPIRED", ["Due yesterday"]],
        ["DONE", ["Done but was due yesterday"]],
      ])("filters status %s", async (status, expectedNames) => {
        const list = await listTasks(aliceToken, `?status=${status}`)

        expect(namesOf(list)).toStrictEqual(expectedNames)
        expect(list.items.every((task) => task.status === status)).toBe(true)
      })

      it("filters by priority", async () => {
        const list = await listTasks(aliceToken, "?priority=HIGH")

        expect(namesOf(list)).toStrictEqual(["Due yesterday", "Due today"])
      })

      it("combines filters", async () => {
        const list = await listTasks(aliceToken, "?priority=HIGH&status=ACTIVE")

        expect(namesOf(list)).toStrictEqual(["Due today"])
      })

      it("summarizes the user's tasks by status", async () => {
        await createTask(bobToken, { name: "Bob's task" })

        const response = await request(aliceToken, "GET", "/api/tasks/summary")

        expect(response.json()).toStrictEqual({ total: 5, active: 3, expired: 1, done: 1 })
      })
    })

    describe("with text search", () => {
      beforeEach(async () => {
        await createTask(aliceToken, { name: "Buy MILK", description: "searchable only in description" })
        await createTask(aliceToken, { name: "Reach 100% coverage" })
        await createTask(aliceToken, { name: "Rename file_name" })
        await createTask(aliceToken, { name: "Rename filename" })
      })

      it("matches the name case-insensitively", async () => {
        expect(namesOf(await listTasks(aliceToken, "?search=milk"))).toStrictEqual(["Buy MILK"])
      })

      it("does not search the description", async () => {
        expect(namesOf(await listTasks(aliceToken, "?search=searchable"))).toStrictEqual([])
      })

      it("treats % and _ as literal characters", async () => {
        expect(namesOf(await listTasks(aliceToken, "?search=%25"))).toStrictEqual(["Reach 100% coverage"])
        expect(namesOf(await listTasks(aliceToken, "?search=file_"))).toStrictEqual(["Rename file_name"])
      })
    })
  })

  describe("GET /api/tasks/summary", () => {
    it("returns zeros for a user without tasks", async () => {
      const response = await request(aliceToken, "GET", "/api/tasks/summary")

      expect(response.json()).toStrictEqual({ total: 0, active: 0, expired: 0, done: 0 })
    })
  })
})
