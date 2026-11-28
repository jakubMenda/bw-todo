import Link from "next/link"
import type { ReactNode } from "react"
import { routes } from "@/lib/routes"

type AppHeaderProps = {
  actions: ReactNode
}

export function AppHeader({ actions }: AppHeaderProps) {
  return (
    <header className="bg-primary text-primary-foreground shadow-sm">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-4 py-3">
        <Link href={routes.home} className="shrink-0 text-xl font-semibold tracking-tight whitespace-nowrap">
          BindWorks ToDo
        </Link>
        {actions}
      </div>
    </header>
  )
}
