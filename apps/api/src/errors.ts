export class ApplicationError extends Error {
  readonly statusCode: number

  constructor(statusCode: number, message: string) {
    super(message)
    this.name = new.target.name
    this.statusCode = statusCode
  }
}

export class BadRequestError extends ApplicationError {
  constructor(message: string) {
    super(400, message)
  }
}

export class UnauthorizedError extends ApplicationError {
  constructor(message = "Unauthorized") {
    super(401, message)
  }
}

export class NotFoundError extends ApplicationError {
  constructor(message: string) {
    super(404, message)
  }
}

export class ConflictError extends ApplicationError {
  constructor(message: string) {
    super(409, message)
  }
}
