import type { LightMyRequestResponse } from "fastify"

export function findCookie(response: LightMyRequestResponse, name: string) {
  return response.cookies.find((cookie) => cookie.name === name)
}

export function getCookieValue(response: LightMyRequestResponse, name: string) {
  const cookie = findCookie(response, name)
  
  if (!cookie) {
    throw new Error(`Cookie ${name} was not set`)
  }
  return cookie.value
}
