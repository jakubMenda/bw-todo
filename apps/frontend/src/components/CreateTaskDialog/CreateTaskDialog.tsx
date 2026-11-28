"use client"

import { Add01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { Button } from "@/components/Button/Button"
import { TaskForm } from "@/components/TaskForm/TaskForm"
import { TaskFormDialog } from "@/components/TaskFormDialog/TaskFormDialog"
import { useCreateTask } from "@/hooks/useCreateTask"
import { toIsoDate } from "@/lib/dates"

export function CreateTaskDialog() {
  const [isOpen, setIsOpen] = useState(false)
  const createTaskMutation = useCreateTask()

  return (
    <>
      <Button
        size="lg"
        onClick={() => {
          setIsOpen(true)
        }}
      >
        <HugeiconsIcon icon={Add01Icon} strokeWidth={2} data-icon="inline-start" />
        New task
      </Button>
      <TaskFormDialog isOpen={isOpen} onOpenChange={setIsOpen} title="New task" description="What needs to get done?">
        <TaskForm
          earliestDueDate={toIsoDate(new Date())}
          submitLabel="Create task"
          isSubmitting={createTaskMutation.isPending}
          onSubmit={(values) => {
            createTaskMutation.mutate(values, {
              onSuccess: () => {
                setIsOpen(false)
              },
            })
          }}
        />
      </TaskFormDialog>
    </>
  )
}
