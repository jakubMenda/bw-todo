import { migrate } from "drizzle-orm/node-postgres/migrator"
import { Client } from "pg"
import { createDatabase } from "../database/database"
import { getTestDatabaseUrl } from "./testDatabase"

async function recreateDatabase(testDatabaseUrl: string) {
  const testDatabaseName = new URL(testDatabaseUrl).pathname.slice(1)
  const maintenanceUrl = new URL(testDatabaseUrl)
  maintenanceUrl.pathname = "/postgres"

  const client = new Client({ connectionString: maintenanceUrl.toString() })
  await client.connect()

  try {
    const escapedName = client.escapeIdentifier(testDatabaseName)
    await client.query(`DROP DATABASE IF EXISTS ${escapedName} WITH (FORCE)`)
    await client.query(`CREATE DATABASE ${escapedName}`)
  } finally {
    await client.end()
  }
}

export default async function setup() {
  const testDatabaseUrl = getTestDatabaseUrl()
  await recreateDatabase(testDatabaseUrl)

  const { database, pool } = createDatabase(testDatabaseUrl)
  
  try {
    await migrate(database, { migrationsFolder: "./drizzle" })
  } finally {
    await pool.end()
  }
}
