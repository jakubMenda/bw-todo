"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { Button } from "@/components/Button/Button"
import { DueDatePicker } from "@/components/DueDatePicker/DueDatePicker"
import { FormField } from "@/components/FormField/FormField"
import { Label } from "@/components/Label/Label"
import { PrioritySelect } from "@/components/PrioritySelect/PrioritySelect"
import { Textarea } from "@/components/Textarea/Textarea"
import {
  createTaskFormSchema,
  emptyTaskFormValues,
  type TaskFormResult,
  type TaskFormValues,
} from "@/lib/taskFormSchema"

type TaskFormProps = {
  defaultValues?: TaskFormValues
  earliestDueDate?: string | undefined
  submitLabel: string
  isSubmitting: boolean
  onSubmit: (values: TaskFormResult) => void
}

export function TaskForm({
  defaultValues = emptyTaskFormValues,
  earliestDueDate,
  submitLabel,
  isSubmitting,
  onSubmit,
}: TaskFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(createTaskFormSchema(earliestDueDate)), defaultValues })

  const dueDateError = errors.dueDate?.message

  const descriptionError = errors.description?.message

  return (
    <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="flex flex-col gap-4">
      <FormField id="task-name" label="Name" autoComplete="off" error={errors.name?.message} {...register("name")} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="task-description">Description</Label>
        <Textarea
          id="task-description"
          rows={4}
          aria-invalid={descriptionError !== undefined}
          aria-describedby={descriptionError === undefined ? undefined : "task-description-error"}
          {...register("description")}
        />
        {descriptionError !== undefined && (
          <p id="task-description-error" className="text-sm text-destructive">
            {descriptionError}
          </p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="task-priority">Priority</Label>
          <Controller
            name="priority"
            control={control}
            render={({ field }) => <PrioritySelect id="task-priority" value={field.value} onChange={field.onChange} />}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="task-due-date">Due date</Label>
          <Controller
            name="dueDate"
            control={control}
            render={({ field }) => (
              <DueDatePicker
                id="task-due-date"
                value={field.value}
                onChange={field.onChange}
                earliestDate={earliestDueDate}
                errorId={dueDateError === undefined ? undefined : "task-due-date-error"}
              />
            )}
          />
          {dueDateError !== undefined && (
            <p id="task-due-date-error" className="text-sm text-destructive">
              {dueDateError}
            </p>
          )}
        </div>
      </div>
      <Button type="submit" size="lg" className="mt-2 w-full" disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : submitLabel}
      </Button>
    </form>
  )
}
