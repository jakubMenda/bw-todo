import type { ReactNode } from "react"
import { ApiHealthStatus } from "@/components/ApiHealthStatus/ApiHealthStatus"

type SplashScreenProps = {
  children: ReactNode
}

export function SplashScreen({ children }: SplashScreenProps) {
  return (
    <main className="flex min-h-dvh flex-col bg-[linear-gradient(to_bottom,var(--primary)_0_40%,var(--background)_40%)]">
      <header className="flex flex-col items-center gap-2 px-6 pt-16 pb-10 text-center text-primary-foreground">
        <span className="rounded-full bg-secondary px-4 py-1 text-sm font-medium text-secondary-foreground">
          est. 1960-something
        </span>
        <h1 className="text-5xl font-semibold tracking-tight">BindWorks ToDo</h1>
        <p className="text-lg opacity-80">Keep your tasks rolling.</p>
        <ApiHealthStatus />
      </header>
      <div className="flex flex-1 justify-center px-4 pb-12">{children}</div>
    </main>
  )
}
