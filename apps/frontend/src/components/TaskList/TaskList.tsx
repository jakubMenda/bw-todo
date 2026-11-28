import type { TaskResponse } from "@bw-todo/domain"
import { Accordion } from "@/components/Accordion/Accordion"
import { TaskListItem } from "@/components/TaskListItem/TaskListItem"

type TaskListProps = {
  tasks: TaskResponse[]
}

export function TaskList({ tasks }: TaskListProps) {
  return (
    <Accordion type="multiple" className="gap-3 overflow-visible rounded-none border-0">
      {tasks.map((task) => (
        <TaskListItem key={task.id} task={task} />
      ))}
    </Accordion>
  )
}
