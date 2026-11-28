import type { z } from "zod"

export class ApiError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`API request failed with status ${String(status)}`)
    this.name = "ApiError"
    this.status = status
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  body?: unknown
}

const unauthorizedStatus = 401
const authenticationPathPrefix = "/api/auth/"
const refreshTokenPath = "/api/auth/refresh-token"
const refreshLockName = "bw-todo-token-refresh"

let pendingRefresh: Promise<boolean> | undefined

function createRequestInit({ method = "GET", body }: RequestOptions): RequestInit {
  if (body === undefined) {
    return { method }
  }

  return { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) }
}

async function requestRefresh() {
  const response = await fetch(refreshTokenPath, { method: "POST" })

  return response.ok
}

function refreshAcrossTabs() {
  return navigator.locks.request(refreshLockName, requestRefresh)
}

function clearPendingRefresh() {
  pendingRefresh = undefined
}

function refreshSession() {
  if (pendingRefresh !== undefined) {
    return pendingRefresh
  }

  const refresh = refreshAcrossTabs().finally(clearPendingRefresh)
  pendingRefresh = refresh

  return refresh
}

function canRefreshAfter(response: Response, path: string) {
  return response.status === unauthorizedStatus && !path.startsWith(authenticationPathPrefix)
}

async function fetchWithRefresh(path: string, requestInit: RequestInit) {
  const response = await fetch(path, requestInit)
  const shouldRefresh = canRefreshAfter(response, path)

  if (!shouldRefresh) {
    return response
  }

  const isRefreshed = await refreshSession()

  return isRefreshed ? fetch(path, requestInit) : response
}

export async function fetchWithoutContent(path: string, options: RequestOptions = {}): Promise<void> {
  const response = await fetchWithRefresh(path, createRequestInit(options))

  if (!response.ok) {
    throw new ApiError(response.status)
  }
}

export async function fetchJson<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  options: RequestOptions = {},
): Promise<z.output<Schema>> {
  const response = await fetchWithRefresh(path, createRequestInit(options))

  if (!response.ok) {
    throw new ApiError(response.status)
  }

  const body: unknown = await response.json()

  return schema.parse(body)
}
