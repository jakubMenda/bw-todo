import { healthResponseSchema } from "@bw-todo/domain"
import { useQuery } from "@tanstack/react-query"
import { fetchJson } from "@/lib/apiClient"

export const apiHealthQueryKey = ["api-health"] as const

export function useApiHealth() {
  return useQuery({
    queryKey: apiHealthQueryKey,
    queryFn: () => fetchJson("/api/health", healthResponseSchema),
    retry: 1,
  })
}
