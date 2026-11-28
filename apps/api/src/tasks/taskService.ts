import {
  toTaskResponse,
  type CreateTaskRequest,
  type ListTasksQuery,
  type Task,
  type TaskListResponse,
  type TaskResponse,
  type TaskSummaryResponse,
  type UpdateTaskRequest,
} from "@bw-todo/domain"
import { toIsoDateInUtc } from "@bw-todo/utils"
import { subDays } from "date-fns"
import { BadRequestError, NotFoundError } from "../errors"
import type { TaskChanges, TaskRepository } from "../repositories/taskRepository"

export type TaskServiceDependencies = {
  taskRepository: TaskRepository
  currentDate: () => Date
}

const taskNotFoundMessage = "Task not found"
const dueDateInPastMessage = "Due date can't be in the past"

export function toTaskChanges(request: UpdateTaskRequest, existingTask: Task, currentDate: Date): TaskChanges {
  const { isDone, ...fields } = request

  if (isDone === undefined) {
    return fields
  }

  const completedAt = isDone ? (existingTask.completedAt ?? currentDate) : null

  return { ...fields, completedAt }
}

export function getEarliestAllowedDueDate(currentDate: Date) {
  return toIsoDateInUtc(subDays(currentDate, 1))
}

export function isDueDateAllowed(dueDate: string | null, currentDate: Date) {
  return dueDate === null || dueDate >= getEarliestAllowedDueDate(currentDate)
}

export function toPageWindow(page: number, pageSize: number) {
  return { limit: pageSize, offset: (page - 1) * pageSize }
}

export function calculateTotalPages(totalCount: number, pageSize: number) {
  return Math.ceil(totalCount / pageSize)
}

export function createTaskService({ taskRepository, currentDate }: TaskServiceDependencies) {
  function getToday() {
    return toIsoDateInUtc(currentDate())
  }

  async function getOwnTask(id: string, userId: string) {
    const task = await taskRepository.findByIdForUser(id, userId)

    if (!task) {
      throw new NotFoundError(taskNotFoundMessage)
    }

    return task
  }

  return {
    async create(userId: string, request: CreateTaskRequest): Promise<TaskResponse> {
      const isDueDateValid = isDueDateAllowed(request.dueDate, currentDate())

      if (!isDueDateValid) {
        throw new BadRequestError(dueDateInPastMessage)
      }

      const task = await taskRepository.create({ userId, ...request })

      return toTaskResponse(task, getToday())
    },

    async get(userId: string, id: string): Promise<TaskResponse> {
      const task = await getOwnTask(id, userId)

      return toTaskResponse(task, getToday())
    },

    async list(userId: string, query: ListTasksQuery): Promise<TaskListResponse> {
      const { page, pageSize, ...filters } = query
      const today = getToday()
      const { items, totalCount } = await taskRepository.findManyForUser({
        userId,
        filters,
        today,
        ...toPageWindow(page, pageSize),
      })

      return {
        items: items.map((task) => toTaskResponse(task, today)),
        page,
        pageSize,
        totalCount,
        totalPages: calculateTotalPages(totalCount, pageSize),
      }
    },

    async update(userId: string, id: string, request: UpdateTaskRequest): Promise<TaskResponse> {
      const existingTask = await getOwnTask(id, userId)
      const changes = toTaskChanges(request, existingTask, currentDate())
      const updatedTask = await taskRepository.updateForUser(id, userId, changes)

      if (!updatedTask) {
        throw new NotFoundError(taskNotFoundMessage)
      }

      return toTaskResponse(updatedTask, getToday())
    },

    async delete(userId: string, id: string): Promise<void> {
      const wasDeleted = await taskRepository.deleteForUser(id, userId)

      if (!wasDeleted) {
        throw new NotFoundError(taskNotFoundMessage)
      }
    },

    async getSummary(userId: string): Promise<TaskSummaryResponse> {
      return taskRepository.countByStatusForUser(userId, getToday())
    },
  }
}

export type TaskService = ReturnType<typeof createTaskService>
