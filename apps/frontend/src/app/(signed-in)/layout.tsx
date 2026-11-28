import type { ReactNode } from "react"
import { AppHeader } from "@/components/AppHeader/AppHeader"
import { SignOutButton } from "@/components/SignOutButton/SignOutButton"

export default function SignedInLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader actions={<SignOutButton />} />
      {children}
    </div>
  )
}
