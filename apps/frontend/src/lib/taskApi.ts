import {
  taskListResponseSchema,
  taskResponseSchema,
  taskSummaryResponseSchema,
  type CreateTaskRequest,
  type TaskPriority,
  type TaskStatus,
  type UpdateTaskRequest,
} from "@bw-todo/domain"
import { fetchJson } from "./apiClient"

export type TaskListParameters = {
  status: TaskStatus
  priority: TaskPriority | null
  search: string
  page: number
  pageSize: number
}

export const taskQueryKeys = {
  all: ["tasks"] as const,
  list: (parameters: TaskListParameters) => ["tasks", "list", parameters] as const,
  summary: ["tasks", "summary"] as const,
}

function toQueryString({ status, priority, search, page, pageSize }: TaskListParameters) {
  const optionalEntries = [
    ...(priority === null ? [] : [["priority", priority]]),
    ...(search === "" ? [] : [["search", search]]),
  ]

  return new URLSearchParams([
    ["status", status],
    ["page", String(page)],
    ["pageSize", String(pageSize)],
    ...optionalEntries,
  ]).toString()
}

export function listTasks(parameters: TaskListParameters) {
  return fetchJson(`/api/tasks?${toQueryString(parameters)}`, taskListResponseSchema)
}

export function getTaskSummary() {
  return fetchJson("/api/tasks/summary", taskSummaryResponseSchema)
}

export function createTask(request: CreateTaskRequest) {
  return fetchJson("/api/tasks", taskResponseSchema, { method: "POST", body: request })
}

export function updateTask(id: string, request: UpdateTaskRequest) {
  return fetchJson(`/api/tasks/${encodeURIComponent(id)}`, taskResponseSchema, { method: "PATCH", body: request })
}
