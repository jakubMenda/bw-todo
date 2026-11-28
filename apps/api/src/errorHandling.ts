import { STATUS_CODES } from "node:http"
import type { ErrorResponse } from "@bw-todo/domain"
import type { FastifyInstance } from "fastify"
import { ApplicationError } from "./errors"

const internalServerErrorStatusCode = 500

function getReasonPhrase(statusCode: number) {
  return STATUS_CODES[statusCode] ?? "Error"
}

function createGenericErrorResponse(statusCode: number): ErrorResponse {
  const reasonPhrase = getReasonPhrase(statusCode)

  return { statusCode, error: reasonPhrase, message: reasonPhrase }
}

function hasNumericStatusCode(error: unknown): error is { statusCode: number } {
  return typeof error === "object" && error !== null && "statusCode" in error && typeof error.statusCode === "number"
}

function getClientErrorStatusCode(error: unknown) {
  const isErrorWithStatusCode = hasNumericStatusCode(error)

  if (!isErrorWithStatusCode) {
    return undefined
  }

  const isClientError = error.statusCode >= 400 && error.statusCode < 500

  return isClientError ? error.statusCode : undefined
}

export function toErrorResponse(error: unknown): ErrorResponse {
  if (error instanceof ApplicationError) {
    return { statusCode: error.statusCode, error: getReasonPhrase(error.statusCode), message: error.message }
  }

  const clientErrorStatusCode = getClientErrorStatusCode(error)

  if (clientErrorStatusCode !== undefined) {
    return createGenericErrorResponse(clientErrorStatusCode)
  }

  return createGenericErrorResponse(internalServerErrorStatusCode)
}

export function registerErrorHandling(app: FastifyInstance) {
  app.setErrorHandler((error, request, reply) => {
    const errorResponse = toErrorResponse(error)
    const isServerError = errorResponse.statusCode >= internalServerErrorStatusCode

    if (isServerError) {
      request.log.error({ err: error }, "Request failed with an unexpected error")
    }

    return reply.code(errorResponse.statusCode).send(errorResponse)
  })

  app.setNotFoundHandler((_request, reply) => reply.code(404).send(createGenericErrorResponse(404)))
}
