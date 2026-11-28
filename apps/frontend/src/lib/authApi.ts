import { userResponseSchema, type SignInRequest, type SignUpRequest } from "@bw-todo/domain"
import { fetchJson } from "./apiClient"

export function signIn(request: SignInRequest) {
  return fetchJson("/api/auth/sign-in", userResponseSchema, { method: "POST", body: request })
}

export function signUp(request: SignUpRequest) {
  return fetchJson("/api/auth/sign-up", userResponseSchema, { method: "POST", body: request })
}

export function getCurrentUser() {
  return fetchJson("/api/users/me", userResponseSchema)
}
