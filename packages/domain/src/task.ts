import { z } from "zod"

export const taskPriorityValues = ["LOW", "MEDIUM", "HIGH"] as const
export const taskPrioritySchema = z.enum(taskPriorityValues)
export type TaskPriority = z.infer<typeof taskPrioritySchema>

export const taskStatusValues = ["ACTIVE", "EXPIRED", "DONE"] as const
export const taskStatusSchema = z.enum(taskStatusValues)
export type TaskStatus = z.infer<typeof taskStatusSchema>

export const taskNameMaximumLength = 200
export const taskDescriptionMaximumLength = 2000

export const taskNameSchema = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(taskNameMaximumLength, `Name must be at most ${String(taskNameMaximumLength)} characters`)

export const taskDescriptionSchema = z
  .string()
  .trim()
  .max(taskDescriptionMaximumLength, `Description must be at most ${String(taskDescriptionMaximumLength)} characters`)
const isoDateSchema = z.iso.date()

export const taskSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  name: taskNameSchema,
  description: taskDescriptionSchema.nullable(),
  priority: taskPrioritySchema,
  dueDate: isoDateSchema.nullable(),
  completedAt: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export type Task = z.infer<typeof taskSchema>

export function getTaskStatus(task: Pick<Task, "dueDate" | "completedAt">, today: string): TaskStatus {
  if (task.completedAt !== null) {
    return "DONE"
  }
  if (task.dueDate !== null && task.dueDate < today) {
    return "EXPIRED"
  }
  return "ACTIVE"
}

export const createTaskRequestSchema = z.object({
  name: taskNameSchema,
  description: taskDescriptionSchema.nullable().default(null),
  priority: taskPrioritySchema.default("MEDIUM"),
  dueDate: isoDateSchema.nullable().default(null),
})

export type CreateTaskRequest = z.infer<typeof createTaskRequestSchema>

export const updateTaskRequestSchema = z
  .object({
    name: taskNameSchema,
    description: taskDescriptionSchema.nullable(),
    priority: taskPrioritySchema,
    dueDate: isoDateSchema.nullable(),
    isDone: z.boolean(),
  })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, { error: "At least one field must be provided" })

export type UpdateTaskRequest = z.infer<typeof updateTaskRequestSchema>

export const taskIdParametersSchema = z.object({
  id: z.uuid(),
})

export const maximumTaskPageSize = 100

export const listTasksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(maximumTaskPageSize).default(20),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  search: z.string().trim().min(1).max(taskNameMaximumLength).optional(),
})

export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>

export const taskResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  priority: taskPrioritySchema,
  dueDate: isoDateSchema.nullable(),
  isDone: z.boolean(),
  completedAt: z.iso.datetime().nullable(),
  status: taskStatusSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export type TaskResponse = z.infer<typeof taskResponseSchema>

export function toTaskResponse(task: Task, today: string): TaskResponse {
  return {
    id: task.id,
    name: task.name,
    description: task.description,
    priority: task.priority,
    dueDate: task.dueDate,
    isDone: task.completedAt !== null,
    completedAt: task.completedAt?.toISOString() ?? null,
    status: getTaskStatus(task, today),
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  }
}

export const taskListResponseSchema = z.object({
  items: z.array(taskResponseSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  totalCount: z.number().int(),
  totalPages: z.number().int(),
})

export type TaskListResponse = z.infer<typeof taskListResponseSchema>

export const taskSummaryResponseSchema = z.object({
  total: z.number().int(),
  active: z.number().int(),
  expired: z.number().int(),
  done: z.number().int(),
})

export type TaskSummaryResponse = z.infer<typeof taskSummaryResponseSchema>
