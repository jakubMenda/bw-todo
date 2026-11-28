"use client"

import { Calendar03Icon, Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { Button } from "@/components/Button/Button"
import { Calendar } from "@/components/Calendar/Calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/Popover/Popover"
import { formatDisplayDate, parseIsoDate, toIsoDate } from "@/lib/dates"

type DueDatePickerProps = {
  id: string
  value: string
  onChange: (value: string) => void
  earliestDate?: string | undefined
  errorId?: string | undefined
}

function toDate(value: string) {
  return value === "" ? undefined : parseIsoDate(value)
}

export function DueDatePicker({ id, value, onChange, earliestDate, errorId }: DueDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const selectedDate = toDate(value)
  const hasError = errorId !== undefined

  return (
    <div className="flex gap-2">
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            className="flex-1 justify-start font-normal"
            aria-invalid={hasError}
            aria-describedby={errorId}
          >
            <HugeiconsIcon icon={Calendar03Icon} strokeWidth={2} data-icon="inline-start" />
            {selectedDate === undefined ? "No due date" : formatDisplayDate(selectedDate)}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            {...(selectedDate === undefined ? {} : { selected: selectedDate, defaultMonth: selectedDate })}
            {...(earliestDate === undefined ? {} : { disabled: { before: parseIsoDate(earliestDate) } })}
            onSelect={(date) => {
              onChange(date === undefined ? "" : toIsoDate(date))
              setIsOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
      {selectedDate !== undefined && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Clear due date"
          title="Clear due date"
          onClick={() => {
            onChange("")
          }}
        >
          <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
        </Button>
      )}
    </div>
  )
}
