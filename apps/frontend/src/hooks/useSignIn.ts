import type { UserResponse } from "@bw-todo/domain"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { signIn } from "@/lib/authApi"
import { getErrorMessage, signInErrorMessages } from "@/lib/errorMessages"
import { currentUserQueryKey } from "./useCurrentUser"

export function useSignIn() {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: signIn,
    onSuccess: (user: UserResponse) => {
      queryClient.setQueryData(currentUserQueryKey, user)
      router.push("/")
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, signInErrorMessages))
    },
  })
}
