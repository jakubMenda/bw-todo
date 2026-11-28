import { taskPriorityValues, taskStatusValues, type TaskPriority, type TaskStatus } from "@bw-todo/domain"
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"

const taskFilterParsers = {
  status: parseAsStringLiteral(taskStatusValues).withDefault("ACTIVE"),
  priority: parseAsStringLiteral(taskPriorityValues),
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(1),
}

export function useTaskFilters() {
  const [filters, setFilters] = useQueryStates(taskFilterParsers)

  return {
    status: filters.status,
    priority: filters.priority,
    search: filters.search,
    page: Math.max(filters.page, 1),
    changeStatus: (status: TaskStatus) => {
      void setFilters({ status, priority: null, search: null, page: null })
    },
    changePriority: (priority: TaskPriority | null) => {
      void setFilters({ priority, page: null })
    },
    changeSearch: (search: string) => {
      void setFilters({ search: search === "" ? null : search, page: null })
    },
    changePage: (page: number) => {
      void setFilters({ page })
    },
  }
}
