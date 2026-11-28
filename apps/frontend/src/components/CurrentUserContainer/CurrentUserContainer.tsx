"use client"

import Link from "next/link"
import { CurrentUserDetails } from "@/components/CurrentUserDetails/CurrentUserDetails"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { routes } from "@/lib/routes"

export function CurrentUserContainer() {
  const { data: user, isPending, isError } = useCurrentUser()

  if (isPending) {
    return <p className="text-muted-foreground">Loading…</p>
  }

  if (isError) {
    return (
      <p>
        You are not signed in.{" "}
        <Link href={routes.signIn} className="font-medium underline underline-offset-4">
          Sign in
        </Link>
      </p>
    )
  }

  return <CurrentUserDetails user={user} />
}
