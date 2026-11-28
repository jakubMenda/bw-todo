import { CreateTaskDialog } from "@/components/CreateTaskDialog/CreateTaskDialog"
import { TaskListContainer } from "@/components/TaskListContainer/TaskListContainer"

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Your tasks</h1>
        <CreateTaskDialog />
      </div>
      <TaskListContainer />
    </main>
  )
}
