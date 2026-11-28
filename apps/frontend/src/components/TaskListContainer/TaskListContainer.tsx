"use client"

import type { TaskPriority, TaskStatus } from "@bw-todo/domain"
import { TaskList } from "@/components/TaskList/TaskList"
import { TaskPagination } from "@/components/TaskPagination/TaskPagination"
import { useSetTaskDone } from "@/hooks/useSetTaskDone"
import { useTasks } from "@/hooks/useTasks"

const pageSize = 10

const emptyMessages: Record<TaskStatus, string> = {
  ACTIVE: "No active tasks. Enjoy the ride!",
  DONE: "No finished tasks yet.",
  EXPIRED: "No overdue tasks. Nice!",
}

type TaskListContainerProps = {
  status: TaskStatus
  priority: TaskPriority | null
  search: string
  page: number
  onPageChange: (page: number) => void
}

export function TaskListContainer({ status, priority, search, page, onPageChange }: TaskListContainerProps) {
  const { data, isPending, isError } = useTasks({ status, priority, search, page, pageSize })
  const setTaskDoneMutation = useSetTaskDone()
  const hasFilters = priority !== null || search !== ""
  const updatingDoneTaskId = setTaskDoneMutation.isPending ? setTaskDoneMutation.variables.taskId : undefined

  if (isPending) {
    return <p className="text-muted-foreground">Loading your tasks…</p>
  }

  if (isError) {
    return <p className="text-destructive">Your tasks couldn&apos;t be loaded. Please try again later.</p>
  }

  if (data.totalCount === 0) {
    return (
      <p className="text-muted-foreground">{hasFilters ? "No tasks match your filters." : emptyMessages[status]}</p>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <TaskList
        tasks={data.items}
        onDoneChange={(taskId, isDone) => {
          setTaskDoneMutation.mutate({ taskId, isDone })
        }}
        updatingDoneTaskId={updatingDoneTaskId}
      />
      {data.totalPages > 1 && <TaskPagination page={page} totalPages={data.totalPages} onPageChange={onPageChange} />}
    </div>
  )
}
