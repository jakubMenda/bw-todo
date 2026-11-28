"use client"

import { useState } from "react"
import { TaskList } from "@/components/TaskList/TaskList"
import { TaskPagination } from "@/components/TaskPagination/TaskPagination"
import { useTasks } from "@/hooks/useTasks"

const pageSize = 10

export function TaskListContainer() {
  const [page, setPage] = useState(1)
  const { data, isPending, isError } = useTasks({ page, pageSize })

  if (isPending) {
    return <p className="text-muted-foreground">Loading your tasks…</p>
  }

  if (isError) {
    return <p className="text-destructive">Your tasks couldn&apos;t be loaded. Please try again later.</p>
  }

  if (data.totalCount === 0) {
    return <p className="text-muted-foreground">No tasks yet. Create your first one!</p>
  }

  return (
    <div className="flex flex-col gap-6">
      <TaskList tasks={data.items} />
      {data.totalPages > 1 && <TaskPagination page={page} totalPages={data.totalPages} onPageChange={setPage} />}
    </div>
  )
}
