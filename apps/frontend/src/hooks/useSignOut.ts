import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { signOut } from "@/lib/authApi"
import { genericErrorMessage } from "@/lib/errorMessages"
import { routes } from "@/lib/routes"

export function useSignOut() {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.clear()
      router.replace(routes.signIn)
    },
    onError: () => {
      toast.error(genericErrorMessage)
    },
  })
}
