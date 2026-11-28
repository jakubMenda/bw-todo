"use client"

import type { TaskPriority } from "@bw-todo/domain"
import { Input } from "@/components/Input/Input"
import { PriorityFilter } from "@/components/PriorityFilter/PriorityFilter"

type TaskFiltersProps = {
  search: string
  onSearchChange: (search: string) => void
  priority: TaskPriority | null
  onPriorityChange: (priority: TaskPriority | null) => void
}

export function TaskFilters({ search, onSearchChange, priority, onPriorityChange }: TaskFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Input
        type="search"
        aria-label="Search tasks by name"
        placeholder="Search by name…"
        value={search}
        onChange={(event) => {
          onSearchChange(event.target.value)
        }}
        className="flex-1"
      />
      <PriorityFilter value={priority} onChange={onPriorityChange} />
    </div>
  )
}
