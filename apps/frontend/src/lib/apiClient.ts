import type { z } from "zod"

export class ApiError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`API request failed with status ${String(status)}`)
    this.name = "ApiError"
    this.status = status
  }
}

export async function fetchJson<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  init?: RequestInit,
): Promise<z.output<Schema>> {
  const response = await fetch(path, init)

  if (!response.ok) {
    throw new ApiError(response.status)
  }

  const body: unknown = await response.json()

  return schema.parse(body)
}
