import type { ComponentProps } from "react"
import { Input } from "@/components/Input/Input"
import { Label } from "@/components/Label/Label"

type FormFieldProps = ComponentProps<typeof Input> & {
  id: string
  label: string
  error?: string | undefined
}

export function FormField({ id, label, error, ...inputProps }: FormFieldProps) {
  const errorId = `${id}-error`
  const hasError = error !== undefined

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} aria-invalid={hasError} aria-describedby={hasError ? errorId : undefined} {...inputProps} />
      {hasError && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
