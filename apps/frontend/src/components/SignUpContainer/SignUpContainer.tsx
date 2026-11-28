"use client"

import { SignUpForm } from "@/components/SignUpForm/SignUpForm"
import { useSignUp } from "@/hooks/useSignUp"

export function SignUpContainer() {
  const signUpMutation = useSignUp()

  return (
    <SignUpForm
      onSubmit={({ email, password }) => {
        signUpMutation.mutate({ email, password })
      }}
      isSubmitting={signUpMutation.isPending || signUpMutation.isSuccess}
    />
  )
}
