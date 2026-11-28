import { taskPriorityValues } from "@bw-todo/domain"
import { sql } from "drizzle-orm"
import { date, index, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core"

export const userTable = pgTable(
  "user",
  {
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    email: text().notNull(),
    passwordHash: text().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("user_email_unique").on(sql`lower(${table.email})`)],
)

export const refreshTokenTable = pgTable(
  "refresh_token",
  {
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: uuid()
      .notNull()
      .references(() => userTable.id, { onDelete: "cascade" }),
    tokenHash: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    revokedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("refresh_token_token_hash_unique").on(table.tokenHash),
    index("refresh_token_user_id_index").on(table.userId),
  ],
)

export const taskPriorityEnum = pgEnum("task_priority", taskPriorityValues)

export const taskTable = pgTable(
  "task",
  {
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: uuid()
      .notNull()
      .references(() => userTable.id, { onDelete: "cascade" }),
    name: text().notNull(),
    description: text(),
    priority: taskPriorityEnum().notNull().default("MEDIUM"),
    dueDate: date({ mode: "string" }),
    completedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("task_user_id_created_at_index").on(table.userId, table.createdAt.desc())],
)
