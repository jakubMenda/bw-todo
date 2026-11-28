import { sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

export function createDatabase(databaseUrl: string) {
  const pool = new Pool({ connectionString: databaseUrl })
  const database = drizzle({ client: pool, casing: "snake_case" })
  return { database, pool }
}

export type Database = ReturnType<typeof createDatabase>["database"]

export async function verifyDatabaseConnection(database: Database) {
  await database.execute(sql`select 1`)
}
