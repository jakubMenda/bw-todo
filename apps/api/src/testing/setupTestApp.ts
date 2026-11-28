import { buildApp } from "../app"

export function setupTestApp() {
  return buildApp({ logLevel: "silent", logFormat: "json" })
}
