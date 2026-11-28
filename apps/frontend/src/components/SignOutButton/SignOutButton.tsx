"use client"

import { Logout03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@/components/Button/Button"
import { useSignOut } from "@/hooks/useSignOut"

export function SignOutButton() {
  const signOutMutation = useSignOut()
  const isSigningOut = signOutMutation.isPending || signOutMutation.isSuccess

  return (
    <Button
      variant="secondary"
      onClick={() => {
        signOutMutation.mutate()
      }}
      disabled={isSigningOut}
    >
      <HugeiconsIcon icon={Logout03Icon} strokeWidth={2} data-icon="inline-start" />
      {isSigningOut ? "Signing out…" : "Sign out"}
    </Button>
  )
}
