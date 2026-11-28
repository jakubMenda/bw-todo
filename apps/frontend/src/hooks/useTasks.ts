import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { listTasks, taskQueryKeys, type TaskListParameters } from "@/lib/taskApi"

export function useTasks(parameters: TaskListParameters) {
  return useQuery({
    queryKey: taskQueryKeys.list(parameters),
    queryFn: () => listTasks(parameters),
    placeholderData: keepPreviousData,
  })
}
