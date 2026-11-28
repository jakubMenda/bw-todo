import type { TaskResponse } from "@bw-todo/domain"
import { Accordion } from "@/components/Accordion/Accordion"
import { TaskListItem } from "@/components/TaskListItem/TaskListItem"

type TaskListProps = {
  tasks: TaskResponse[]
  onDoneChange: (taskId: string, isDone: boolean) => void
  updatingDoneTaskId: string | undefined
}

export function TaskList({ tasks, onDoneChange, updatingDoneTaskId }: TaskListProps) {
  return (
    <Accordion type="multiple" className="gap-3 overflow-visible rounded-none border-0">
      {tasks.map((task) => (
        <TaskListItem
          key={task.id}
          task={task}
          onDoneChange={(isDone) => {
            onDoneChange(task.id, isDone)
          }}
          isUpdatingDone={updatingDoneTaskId === task.id}
        />
      ))}
    </Accordion>
  )
}
