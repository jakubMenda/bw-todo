"use client"

import { useCurrentUser } from "@/hooks/useCurrentUser"

export function CurrentUserEmail() {
  const { data: user } = useCurrentUser()

  if (user === undefined) {
    return null
  }

  return (
    <span title={user.email} className="min-w-0 truncate text-sm font-medium">
      {user.email}
    </span>
  )
}
