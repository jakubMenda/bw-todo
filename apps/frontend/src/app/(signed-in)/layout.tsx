import type { ReactNode } from "react"
import { AppHeader } from "@/components/AppHeader/AppHeader"
import { CurrentUserEmail } from "@/components/CurrentUserEmail/CurrentUserEmail"
import { SignOutButton } from "@/components/SignOutButton/SignOutButton"

export default function SignedInLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader
        actions={
          <div className="flex min-w-0 items-center gap-3">
            <CurrentUserEmail />
            <SignOutButton />
          </div>
        }
      />
      {children}
    </div>
  )
}
