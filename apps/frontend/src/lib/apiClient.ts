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

function createRequestInit({ method = "GET", body }: RequestOptions): RequestInit {
  if (body === undefined) {
    return { method }
  }

  return { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) }
}

export async function fetchJson<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  options: RequestOptions = {},
): Promise<z.output<Schema>> {
  const response = await fetch(path, createRequestInit(options))

  if (!response.ok) {
    throw new ApiError(response.status)
  }

  const body: unknown = await response.json()

  return schema.parse(body)
}
