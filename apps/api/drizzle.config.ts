import { defineConfig } from "drizzle-kit"
import { parseConfig } from "./src/config"

const config = parseConfig(process.env)

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/database/schema.ts",
  out: "./drizzle",
  casing: "snake_case",
  dbCredentials: { url: config.databaseUrl },
})
