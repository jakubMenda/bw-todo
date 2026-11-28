const uniqueViolationCode = "23505"

type PostgresError = Error & { code: string; constraint?: string }

function isPostgresError(error: unknown): error is PostgresError {
  return error instanceof Error && "code" in error && typeof error.code === "string"
}

function findPostgresError(error: unknown): PostgresError | undefined {
  const isErrorFromPostgres = isPostgresError(error)

  if (isErrorFromPostgres) {
    return error
  }

  if (error instanceof Error && error.cause !== undefined) {
    return findPostgresError(error.cause)
  }

  return undefined
}

export function isUniqueViolation(error: unknown, constraintName: string) {
  const postgresError = findPostgresError(error)
  
  return postgresError?.code === uniqueViolationCode && postgresError.constraint === constraintName
}
