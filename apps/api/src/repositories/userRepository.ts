import type { User, UserWithPasswordHash } from "@bw-todo/domain"
import { eq, sql } from "drizzle-orm"
import type { Database } from "../database/database"
import { isUniqueViolation } from "../database/databaseErrors"
import { userTable } from "../database/schema"
import { ConflictError } from "../errors"

type UserRow = typeof userTable.$inferSelect

export type CreateUserInput = {
  email: string
  passwordHash: string
}

function toUser(row: UserRow): User {
  return { id: row.id, email: row.email, createdAt: row.createdAt }
}

function toUserWithPasswordHash(row: UserRow): UserWithPasswordHash {
  return { ...toUser(row), passwordHash: row.passwordHash }
}

export function createUserRepository(database: Database) {
  return {
    async create(input: CreateUserInput): Promise<User> {
      try {
        const [row] = await database.insert(userTable).values(input).returning()
        
        if (!row) {
          throw new Error("Inserting a user returned no row")
        }

        return toUser(row)
      } catch (error) {
        const isEmailAlreadyRegistered = isUniqueViolation(error, "user_email_unique")
        
        if (isEmailAlreadyRegistered) {
          throw new ConflictError("Email is already registered")
        }

        throw error
      }
    },

    async findById(id: string): Promise<User | undefined> {
      const [row] = await database.select().from(userTable).where(eq(userTable.id, id))
      
      return row && toUser(row)
    },

    async findWithPasswordHashByEmail(email: string): Promise<UserWithPasswordHash | undefined> {
      const [row] = await database
        .select()
        .from(userTable)
        .where(eq(sql`lower(${userTable.email})`, email.toLowerCase()))
      
        return row && toUserWithPasswordHash(row)
    },
  }
}

export type UserRepository = ReturnType<typeof createUserRepository>
