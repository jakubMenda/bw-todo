import { cn } from "cn"

export type ApiHealthState = "checking" | "online" | "offline"

const labels: Record<ApiHealthState, string> = {
  checking: "Checking API…",
  online: "API online",
  offline: "API unreachable",
}

const dotColors: Record<ApiHealthState, string> = {
  checking: "bg-muted-foreground animate-pulse",
  online: "bg-emerald-500",
  offline: "bg-destructive",
}

type ApiHealthBadgeProps = {
  state: ApiHealthState
}

export function ApiHealthBadge({ state }: ApiHealthBadgeProps) {
  return (
    <span
      role="status"
      className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-sm text-card-foreground shadow-sm"
    >
      <span aria-hidden className={cn("size-2 rounded-full", dotColors[state])} />
      {labels[state]}
    </span>
  )
}
