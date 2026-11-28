import { taskDescriptionSchema, taskNameSchema, taskPrioritySchema } from "@bw-todo/domain"
import { z } from "zod"

function toNullWhenEmpty(value: string) {
  return value === "" ? null : value
}

function isOnOrAfter(earliestDueDate: string | undefined) {
  return (dueDate: string) => earliestDueDate === undefined || dueDate === "" || dueDate >= earliestDueDate
}

export function createTaskFormSchema(earliestDueDate?: string) {
  return z.object({
    name: taskNameSchema,
    description: taskDescriptionSchema.transform(toNullWhenEmpty),
    priority: taskPrioritySchema,
    dueDate: z
      .union([z.iso.date(), z.literal("")])
      .refine(isOnOrAfter(earliestDueDate), "Due date can't be in the past")
      .transform(toNullWhenEmpty),
  })
}

type TaskFormSchema = ReturnType<typeof createTaskFormSchema>

export type TaskFormValues = z.input<TaskFormSchema>
export type TaskFormResult = z.output<TaskFormSchema>

export const emptyTaskFormValues: TaskFormValues = {
  name: "",
  description: "",
  priority: "MEDIUM",
  dueDate: "",
}
