"use client"

import { SignInForm } from "@/components/SignInForm/SignInForm"
import { useSignIn } from "@/hooks/useSignIn"

export function SignInContainer() {
  const signInMutation = useSignIn()

  return (
    <SignInForm
      onSubmit={(values) => {
        signInMutation.mutate(values)
      }}
      isSubmitting={signInMutation.isPending || signInMutation.isSuccess}
    />
  )
}
