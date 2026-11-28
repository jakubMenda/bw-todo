import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { getErrorMessage, taskUpdateErrorMessages } from "@/lib/errorMessages"
import { taskQueryKeys, updateTask } from "@/lib/taskApi"

type SetTaskDoneVariables = {
  taskId: string
  isDone: boolean
}

export function useSetTaskDone() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, isDone }: SetTaskDoneVariables) => updateTask(taskId, { isDone }),
    onSuccess: async (_task, { isDone }) => {
      toast.success(isDone ? "Task marked as done" : "Task reopened")
      await queryClient.invalidateQueries({ queryKey: taskQueryKeys.all })
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, taskUpdateErrorMessages))
    },
  })
}
