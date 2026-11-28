import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { getErrorMessage, taskMutationErrorMessages } from "@/lib/errorMessages"
import { createTask, taskQueryKeys } from "@/lib/taskApi"

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createTask,
    onSuccess: async () => {
      toast.success("Task created")
      await queryClient.invalidateQueries({ queryKey: taskQueryKeys.all })
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, taskMutationErrorMessages))
    },
  })
}
