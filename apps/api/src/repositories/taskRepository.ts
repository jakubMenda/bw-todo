import type { Task, TaskPriority, TaskStatus } from "@bw-todo/domain"
import { escapeLikePattern } from "@bw-todo/utils"
import { and, count, desc, eq, gte, ilike, isNotNull, isNull, lt, or, sql, type SQL } from "drizzle-orm"
import type { Database } from "../database/database"
import { taskTable } from "../database/schema"

type TaskRow = typeof taskTable.$inferSelect

export type CreateTaskInput = {
  userId: string
  name: string
  description: string | null
  priority: TaskPriority
  dueDate: string | null
}

type ChangeableTaskField = "name" | "description" | "priority" | "dueDate" | "completedAt"

export type TaskChanges = { [Field in ChangeableTaskField]?: Task[Field] | undefined }

export type TaskFilters = {
  status?: TaskStatus | undefined
  priority?: TaskPriority | undefined
  search?: string | undefined
}

export type FindTasksInput = {
  userId: string
  filters: TaskFilters
  today: string
  limit: number
  offset: number
}

export type TaskCountsByStatus = {
  total: number
  active: number
  expired: number
  done: number
}

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    description: row.description,
    priority: row.priority,
    dueDate: row.dueDate,
    completedAt: row.completedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export function createStatusCondition(status: TaskStatus, today: string): SQL | undefined {
  const statusConditions: Record<TaskStatus, SQL | undefined> = {
    DONE: isNotNull(taskTable.completedAt),
    EXPIRED: and(isNull(taskTable.completedAt), lt(taskTable.dueDate, today)),
    ACTIVE: and(isNull(taskTable.completedAt), or(isNull(taskTable.dueDate), gte(taskTable.dueDate, today))),
  }
  return statusConditions[status]
}

function createFilterCondition(userId: string, { status, priority, search }: TaskFilters, today: string) {
  const statusCondition = status === undefined ? undefined : createStatusCondition(status, today)
  const priorityCondition = priority === undefined ? undefined : eq(taskTable.priority, priority)
  const searchCondition = search === undefined ? undefined : ilike(taskTable.name, `%${escapeLikePattern(search)}%`)

  return and(eq(taskTable.userId, userId), statusCondition, priorityCondition, searchCondition)
}

function countWhere(condition: SQL | undefined) {
  return sql<number>`count(*) filter (where ${condition})`.mapWith(Number)
}

function isOwnTask(id: string, userId: string) {
  return and(eq(taskTable.id, id), eq(taskTable.userId, userId))
}

export function createTaskRepository(database: Database) {
  return {
    async create(input: CreateTaskInput): Promise<Task> {
      const [row] = await database.insert(taskTable).values(input).returning()

      if (!row) {
        throw new Error("Inserting a task returned no row")
      }

      return toTask(row)
    },

    async findByIdForUser(id: string, userId: string): Promise<Task | undefined> {
      const [row] = await database.select().from(taskTable).where(isOwnTask(id, userId))

      return row && toTask(row)
    },

    async findManyForUser({ userId, filters, today, limit, offset }: FindTasksInput) {
      const condition = createFilterCondition(userId, filters, today)
      const [rows, [countRow]] = await Promise.all([
        database
          .select()
          .from(taskTable)
          .where(condition)
          .orderBy(desc(taskTable.createdAt), desc(taskTable.id))
          .limit(limit)
          .offset(offset),
        database.select({ totalCount: count() }).from(taskTable).where(condition),
      ])

      return { items: rows.map(toTask), totalCount: countRow?.totalCount ?? 0 }
    },

    async updateForUser(id: string, userId: string, changes: TaskChanges): Promise<Task | undefined> {
      const [row] = await database.update(taskTable).set(changes).where(isOwnTask(id, userId)).returning()

      return row && toTask(row)
    },

    async deleteForUser(id: string, userId: string): Promise<boolean> {
      const deletedRows = await database.delete(taskTable).where(isOwnTask(id, userId)).returning({ id: taskTable.id })

      return deletedRows.length > 0
    },

    async countByStatusForUser(userId: string, today: string): Promise<TaskCountsByStatus> {
      const [counts] = await database
        .select({
          total: count(),
          active: countWhere(createStatusCondition("ACTIVE", today)),
          expired: countWhere(createStatusCondition("EXPIRED", today)),
          done: countWhere(createStatusCondition("DONE", today)),
        })
        .from(taskTable)
        .where(eq(taskTable.userId, userId))

      return counts ?? { total: 0, active: 0, expired: 0, done: 0 }
    },
  }
}

export type TaskRepository = ReturnType<typeof createTaskRepository>
