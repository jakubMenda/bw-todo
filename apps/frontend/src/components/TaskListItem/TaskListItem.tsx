"use client"

import type { TaskResponse } from "@bw-todo/domain"
import { Calendar03Icon, Delete02Icon, Edit02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "cn"
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/Accordion/Accordion"
import { Button } from "@/components/Button/Button"
import { Checkbox } from "@/components/Checkbox/Checkbox"
import { formatDisplayDate, parseIsoDate } from "@/lib/dates"
import { taskPriorityDetails } from "@/lib/taskPriorities"

type TaskListItemProps = {
  task: TaskResponse
  onDoneChange?: ((isDone: boolean) => void) | undefined
  isUpdatingDone?: boolean
  onEdit?: (() => void) | undefined
  onDelete?: (() => void) | undefined
}

function TaskDueDate({ dueDate, isExpired }: { dueDate: string; isExpired: boolean }) {
  return (
    <p className={cn("flex items-center gap-2 font-medium", isExpired ? "text-destructive" : "text-muted-foreground")}>
      <HugeiconsIcon icon={Calendar03Icon} strokeWidth={2} className="size-4" aria-hidden />
      Due {formatDisplayDate(parseIsoDate(dueDate))}
      {isExpired && <span>(overdue)</span>}
    </p>
  )
}

export function TaskListItem({ task, onDoneChange, isUpdatingDone = false, onEdit, onDelete }: TaskListItemProps) {
  const priority = taskPriorityDetails[task.priority]
  const priorityTitle = `${priority.label} priority`

  return (
    <AccordionItem value={task.id} className="rounded-2xl border bg-card shadow-sm not-last:border-b">
      <div className="flex items-center gap-3 pl-3">
        <span title={priorityTitle} className={cn("w-1.5 self-stretch rounded-full my-3", priority.swatchClassName)}>
          <span className="sr-only">{priorityTitle}</span>
        </span>
        <Checkbox
          checked={task.isDone}
          disabled={onDoneChange === undefined || isUpdatingDone}
          onCheckedChange={(checked) => onDoneChange?.(checked === true)}
          aria-label={task.isDone ? `Mark "${task.name}" as not done` : `Mark "${task.name}" as done`}
          className="size-6"
        />
        <div className="min-w-0 flex-1">
          <AccordionTrigger className="px-1 text-base">
            <span className={cn("min-w-0 break-words", task.isDone && "text-muted-foreground line-through")}>
              {task.name}
            </span>
          </AccordionTrigger>
        </div>
        <div className="flex pr-2">
          <Button
            variant="ghost"
            size="icon"
            disabled={onEdit === undefined}
            onClick={onEdit}
            aria-label={`Edit "${task.name}"`}
            title="Edit"
          >
            <HugeiconsIcon icon={Edit02Icon} strokeWidth={2} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            disabled={onDelete === undefined}
            onClick={onDelete}
            aria-label={`Delete "${task.name}"`}
            title="Delete"
          >
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
          </Button>
        </div>
      </div>
      <AccordionContent className="flex flex-col gap-3 pl-14">
        {task.dueDate !== null && <TaskDueDate dueDate={task.dueDate} isExpired={task.status === "EXPIRED"} />}
        <p className={cn("whitespace-pre-wrap", task.description === null && "text-muted-foreground italic")}>
          {task.description ?? "No description"}
        </p>
      </AccordionContent>
    </AccordionItem>
  )
}
