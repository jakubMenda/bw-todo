import type { Task } from "@bw-todo/domain"
import { describe, expect, it } from "vitest"
import { calculateTotalPages, isDueDateAllowed, toPageWindow, toTaskChanges } from "./taskService"

const currentDate = new Date("2026-06-15T12:00:00.000Z")

function createTask(overrides: Partial<Task>): Task {
  return {
    id: "01a2224d-061f-7ebd-8256-6bce9a74faec",
    userId: "01a2224d-0620-771c-a812-880e010c7895",
    name: "Task",
    description: null,
    priority: "MEDIUM",
    dueDate: null,
    completedAt: null,
    createdAt: new Date("2026-06-01T00:00:00.000Z"),
    updatedAt: new Date("2026-06-01T00:00:00.000Z"),
    ...overrides,
  }
}

describe("toTaskChanges", () => {
  it("passes field changes through when isDone is not given", () => {
    expect(toTaskChanges({ name: "Renamed", dueDate: null }, createTask({}), currentDate)).toStrictEqual({
      name: "Renamed",
      dueDate: null,
    })
  })

  it("sets completedAt to the current date when marking an open task as done", () => {
    expect(toTaskChanges({ isDone: true }, createTask({}), currentDate)).toStrictEqual({ completedAt: currentDate })
  })

  it("keeps the original completedAt when marking an already done task as done", () => {
    const completedAt = new Date("2026-06-10T08:00:00.000Z")

    expect(toTaskChanges({ isDone: true }, createTask({ completedAt }), currentDate)).toStrictEqual({ completedAt })
  })

  it("clears completedAt when reopening a task", () => {
    const task = createTask({ completedAt: new Date("2026-06-10T08:00:00.000Z") })

    expect(toTaskChanges({ isDone: false }, task, currentDate)).toStrictEqual({ completedAt: null })
  })
})

describe("toPageWindow", () => {
  it("translates page numbers to limit and offset", () => {
    expect(toPageWindow(1, 20)).toStrictEqual({ limit: 20, offset: 0 })
    expect(toPageWindow(3, 10)).toStrictEqual({ limit: 10, offset: 20 })
  })
})

describe("calculateTotalPages", () => {
  it.each([
    [0, 20, 0],
    [1, 20, 1],
    [20, 20, 1],
    [21, 20, 2],
  ])("returns %i items in pages of %i as %i pages", (totalCount, pageSize, expectedPages) => {
    expect(calculateTotalPages(totalCount, pageSize)).toBe(expectedPages)
  })
})

describe("isDueDateAllowed", () => {
  it.each([
    ["no due date", null, true],
    ["a future date", "2026-06-20", true],
    ["today in UTC", "2026-06-15", true],
    ["yesterday in UTC, which can still be today west of UTC", "2026-06-14", true],
    ["two days ago", "2026-06-13", false],
  ])("allows %s: %s -> %s", (_description, dueDate, expected) => {
    expect(isDueDateAllowed(dueDate, currentDate)).toBe(expected)
  })

  it("uses the UTC calendar day right after midnight UTC", () => {
    const justAfterMidnight = new Date("2026-06-15T00:30:00.000Z")

    expect(isDueDateAllowed("2026-06-14", justAfterMidnight)).toBe(true)
    expect(isDueDateAllowed("2026-06-13", justAfterMidnight)).toBe(false)
  })
})
