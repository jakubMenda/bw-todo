"use client"

import { ApiHealthBadge, type ApiHealthState } from "@/components/ApiHealthBadge/ApiHealthBadge"
import { useApiHealth } from "@/hooks/useApiHealth"

const statesByQueryStatus = {
  pending: "checking",
  success: "online",
  error: "offline",
} as const satisfies Record<ReturnType<typeof useApiHealth>["status"], ApiHealthState>

export function ApiHealthStatus() {
  const { status } = useApiHealth()

  return <ApiHealthBadge state={statesByQueryStatus[status]} />
}
