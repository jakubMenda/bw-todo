import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@/components/Button/Button"

type TaskPaginationProps = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function TaskPagination({ page, totalPages, onPageChange }: TaskPaginationProps) {
  const isFirstPage = page <= 1
  const isLastPage = page >= totalPages

  return (
    <nav aria-label="Task pages" className="flex items-center justify-between gap-4">
      <Button
        variant="outline"
        disabled={isFirstPage}
        onClick={() => {
          onPageChange(page - 1)
        }}
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} data-icon="inline-start" />
        Previous
      </Button>
      <span className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      <Button
        variant="outline"
        disabled={isLastPage}
        onClick={() => {
          onPageChange(page + 1)
        }}
      >
        Next
        <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} data-icon="inline-end" />
      </Button>
    </nav>
  )
}
