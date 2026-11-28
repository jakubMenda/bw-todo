import { CurrentUserContainer } from "@/components/CurrentUserContainer/CurrentUserContainer"

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <h1 className="text-3xl font-semibold">Your account</h1>
      <CurrentUserContainer />
    </main>
  )
}
