import type { TaskSummaryResponse } from "@bw-todo/domain"
import { cn } from "cn"

type TaskOverviewProps = {
  summary: TaskSummaryResponse
}

type OverviewTile = {
  label: string
  count: number
  className: string
}

function toTiles(summary: TaskSummaryResponse): OverviewTile[] {
  return [
    { label: "Total", count: summary.total, className: "bg-card" },
    { label: "Active", count: summary.active, className: "bg-primary/40" },
    { label: "Done", count: summary.done, className: "bg-priority-low/50" },
    {
      label: "Overdue",
      count: summary.expired,
      className: summary.expired > 0 ? "bg-priority-high/50 text-priority-high-foreground" : "bg-card",
    },
  ]
}

export function TaskOverview({ summary }: TaskOverviewProps) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {toTiles(summary).map((tile) => (
        <div key={tile.label} className={cn("flex flex-col gap-1 rounded-2xl p-4 shadow-sm", tile.className)}>
          <dt className="text-sm font-medium opacity-80">{tile.label}</dt>
          <dd className="text-3xl font-semibold">{tile.count}</dd>
        </div>
      ))}
    </dl>
  )
}
