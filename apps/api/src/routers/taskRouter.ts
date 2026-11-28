import {
  createTaskRequestSchema,
  listTasksQuerySchema,
  taskIdParametersSchema,
  taskListResponseSchema,
  taskResponseSchema,
  taskSummaryResponseSchema,
  updateTaskRequestSchema,
} from "@bw-todo/domain"
import type { FastifyPluginCallbackZod } from "fastify-type-provider-zod"
import { z } from "zod"
import { authenticate } from "../auth/accessToken"
import type { TaskService } from "../tasks/taskService"

export type TaskRouterOptions = {
  taskService: TaskService
}

const tags = ["tasks"]
const security = [{ accessTokenCookie: [] }]

export const taskRouter: FastifyPluginCallbackZod<TaskRouterOptions> = (app, { taskService }, done) => {
  app.addHook("onRequest", authenticate)

  app.post(
    "",
    {
      schema: {
        tags,
        security,
        summary: "Create a task",
        body: createTaskRequestSchema,
        response: { 201: taskResponseSchema },
      },
    },
    async (request, reply) => {
      const task = await taskService.create(request.user.id, request.body)

      return reply.code(201).send(task)
    },
  )

  app.get(
    "",
    {
      schema: {
        tags,
        security,
        summary: "List the signed-in user's tasks",
        querystring: listTasksQuerySchema,
        response: { 200: taskListResponseSchema },
      },
    },
    (request) => taskService.list(request.user.id, request.query),
  )

  app.get(
    "/summary",
    {
      schema: {
        tags,
        security,
        summary: "Count the signed-in user's tasks by status",
        response: { 200: taskSummaryResponseSchema },
      },
    },
    (request) => taskService.getSummary(request.user.id),
  )

  app.get(
    "/:id",
    {
      schema: {
        tags,
        security,
        summary: "Get a task",
        params: taskIdParametersSchema,
        response: { 200: taskResponseSchema },
      },
    },
    (request) => taskService.get(request.user.id, request.params.id),
  )

  app.patch(
    "/:id",
    {
      schema: {
        tags,
        security,
        summary: "Update a task",
        params: taskIdParametersSchema,
        body: updateTaskRequestSchema,
        response: { 200: taskResponseSchema },
      },
    },
    (request) => taskService.update(request.user.id, request.params.id, request.body),
  )

  app.delete(
    "/:id",
    {
      schema: {
        tags,
        security,
        summary: "Delete a task",
        params: taskIdParametersSchema,
        response: { 204: z.null() },
      },
    },
    async (request, reply) => {
      await taskService.delete(request.user.id, request.params.id)

      return reply.code(204).send(null)
    },
  )

  done()
}
