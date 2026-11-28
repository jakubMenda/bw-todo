import { ApiError } from "./apiClient"

export const genericErrorMessage = "Something went wrong. Please try again."

type MessagesByStatus = Partial<Record<number, string>>

export function getErrorMessage(error: unknown, messagesByStatus: MessagesByStatus) {
  const isApiError = error instanceof ApiError

  if (!isApiError) {
    return genericErrorMessage
  }

  return messagesByStatus[error.status] ?? genericErrorMessage
}

export const signInErrorMessages: MessagesByStatus = {
  400: "Please check the email and password you entered.",
  404: "Invalid email or password.",
}

export const signUpErrorMessages: MessagesByStatus = {
  400: "Please check the email and password you entered.",
  409: "An account with this email already exists.",
}

export const taskMutationErrorMessages: MessagesByStatus = {
  400: "Please check the task details you entered.",
}

export const taskUpdateErrorMessages: MessagesByStatus = {
  ...taskMutationErrorMessages,
  404: "This task no longer exists.",
}
