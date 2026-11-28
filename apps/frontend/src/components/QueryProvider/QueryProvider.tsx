"use client"

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState, type ReactNode } from "react"
import { ApiError } from "@/lib/apiClient"
import { routes } from "@/lib/routes"

type QueryProviderProps = {
  children: ReactNode
}

function isSessionExpired(error: unknown) {
  return error instanceof ApiError && error.status === 401
}

function createQueryClient(onSessionExpired: () => void) {
  const client = new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
  })

  function handleError(error: unknown) {
    const hasSessionExpired = isSessionExpired(error)

    if (hasSessionExpired) {
      client.clear()
      onSessionExpired()
    }
  }

  return client
}

export function QueryProvider({ children }: QueryProviderProps) {
  const router = useRouter()
  const [queryClient] = useState(() =>
    createQueryClient(() => {
      router.replace(routes.signIn)
    }),
  )

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
