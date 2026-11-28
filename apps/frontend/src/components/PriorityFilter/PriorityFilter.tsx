"use client"

import type { TaskPriority } from "@bw-todo/domain"
import { cn } from "cn"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/Select/Select"
import { taskPrioritiesInOrder, taskPriorityDetails } from "@/lib/taskPriorities"

const allPrioritiesValue = "ALL"

type PriorityFilterProps = {
  value: TaskPriority | null
  onChange: (priority: TaskPriority | null) => void
}

function findPriority(value: string) {
  return taskPrioritiesInOrder.find((priority) => priority === value) ?? null
}

export function PriorityFilter({ value, onChange }: PriorityFilterProps) {
  return (
    <Select
      value={value ?? allPrioritiesValue}
      onValueChange={(selectedValue) => {
        onChange(findPriority(selectedValue))
      }}
    >
      <SelectTrigger aria-label="Filter by priority" className="w-full sm:w-48">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={allPrioritiesValue}>All priorities</SelectItem>
        {taskPrioritiesInOrder.map((priority) => (
          <SelectItem key={priority} value={priority}>
            <span aria-hidden className={cn("size-3 rounded-full", taskPriorityDetails[priority].swatchClassName)} />
            {taskPriorityDetails[priority].label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
