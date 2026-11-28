"use client"

import { TaskOverview } from "@/components/TaskOverview/TaskOverview"
import { useTaskSummary } from "@/hooks/useTaskSummary"

export function TaskOverviewContainer() {
  const { data: summary } = useTaskSummary()

  if (summary === undefined) {
    return null
  }

  return <TaskOverview summary={summary} />
}
