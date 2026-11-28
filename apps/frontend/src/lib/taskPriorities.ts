import { taskPriorityValues, type TaskPriority } from "@bw-todo/domain"

type TaskPriorityDetails = {
  label: string
  swatchClassName: string
}

export const taskPriorityDetails: Record<TaskPriority, TaskPriorityDetails> = {
  LOW: { label: "Low", swatchClassName: "bg-priority-low" },
  MEDIUM: { label: "Medium", swatchClassName: "bg-priority-medium" },
  HIGH: { label: "High", swatchClassName: "bg-priority-high" },
}

export const taskPrioritiesInOrder: readonly TaskPriority[] = taskPriorityValues
