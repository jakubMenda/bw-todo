"use client"

import type { TaskPriority } from "@bw-todo/domain"
import { cn } from "cn"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/Select/Select"
import { taskPrioritiesInOrder, taskPriorityDetails } from "@/lib/taskPriorities"

type PrioritySelectProps = {
  id: string
  value: TaskPriority
  onChange: (priority: TaskPriority) => void
}

function findPriority(value: string) {
  return taskPrioritiesInOrder.find((priority) => priority === value)
}

export function PrioritySelect({ id, value, onChange }: PrioritySelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(selectedValue) => {
        const selectedPriority = findPriority(selectedValue)

        if (selectedPriority !== undefined) {
          onChange(selectedPriority)
        }
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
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
