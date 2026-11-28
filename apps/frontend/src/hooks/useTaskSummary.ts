import { useQuery } from "@tanstack/react-query"
import { getTaskSummary, taskQueryKeys } from "@/lib/taskApi"

export function useTaskSummary() {
  return useQuery({
    queryKey: taskQueryKeys.summary,
    queryFn: getTaskSummary,
  })
}
