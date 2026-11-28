import { taskListResponseSchema, taskResponseSchema, type CreateTaskRequest } from "@bw-todo/domain"
import { fetchJson } from "./apiClient"

export type TaskListParameters = {
  page: number
  pageSize: number
}

export const taskQueryKeys = {
  all: ["tasks"] as const,
  list: (parameters: TaskListParameters) => ["tasks", "list", parameters] as const,
}

function toQueryString(parameters: TaskListParameters) {
  return new URLSearchParams({ page: String(parameters.page), pageSize: String(parameters.pageSize) }).toString()
}

export function listTasks(parameters: TaskListParameters) {
  return fetchJson(`/api/tasks?${toQueryString(parameters)}`, taskListResponseSchema)
}

export function createTask(request: CreateTaskRequest) {
  return fetchJson("/api/tasks", taskResponseSchema, { method: "POST", body: request })
}
