"use client"

import type { TaskStatus } from "@bw-todo/domain"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/Tabs/Tabs"
import { TaskFilters } from "@/components/TaskFilters/TaskFilters"
import { TaskListContainer } from "@/components/TaskListContainer/TaskListContainer"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import { useTaskFilters } from "@/hooks/useTaskFilters"

const searchDebounceInMilliseconds = 300

const tabsInOrder: readonly TaskStatus[] = ["ACTIVE", "DONE", "EXPIRED"]

const tabLabels: Record<TaskStatus, string> = {
  ACTIVE: "Active",
  DONE: "Done",
  EXPIRED: "Overdue",
}

function findStatus(value: string) {
  return tabsInOrder.find((status) => status === value)
}

export function TaskTabsContainer() {
  const { status, priority, search, page, changeStatus, changePriority, changeSearch, changePage } = useTaskFilters()
  const debouncedSearch = useDebouncedValue(search, searchDebounceInMilliseconds)
  const effectiveSearch = search === "" ? "" : debouncedSearch.trim()

  return (
    <Tabs
      value={status}
      onValueChange={(value) => {
        const selectedStatus = findStatus(value)

        if (selectedStatus !== undefined) {
          changeStatus(selectedStatus)
        }
      }}
      className="flex flex-col gap-4"
    >
      <TabsList className="w-full">
        {tabsInOrder.map((taskStatus) => (
          <TabsTrigger key={taskStatus} value={taskStatus} className="flex-1">
            {tabLabels[taskStatus]}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={status} className="flex flex-col gap-4">
        <TaskFilters
          search={search}
          onSearchChange={changeSearch}
          priority={priority}
          onPriorityChange={changePriority}
        />
        <TaskListContainer
          status={status}
          priority={priority}
          search={effectiveSearch}
          page={page}
          onPageChange={changePage}
        />
      </TabsContent>
    </Tabs>
  )
}
