import type { UserResponse } from "@bw-todo/domain"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { signUp } from "@/lib/authApi"
import { getErrorMessage, signUpErrorMessages } from "@/lib/errorMessages"
import { currentUserQueryKey } from "./useCurrentUser"
import { routes } from "@/lib/routes"

export function useSignUp() {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: signUp,
    onSuccess: (user: UserResponse) => {
      queryClient.setQueryData(currentUserQueryKey, user)
      router.push(routes.home)
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, signUpErrorMessages))
    },
  })
}
