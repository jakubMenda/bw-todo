"use client"

import { passwordMinimumLength } from "@bw-todo/domain"
import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { Button } from "@/components/Button/Button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/Card/Card"
import { FormField } from "@/components/FormField/FormField"
import { signUpFormSchema, type SignUpFormValues } from "@/lib/signUpFormSchema"
import { routes } from "@/lib/routes"

type SignUpFormProps = {
  onSubmit: (values: SignUpFormValues) => void
  isSubmitting: boolean
}

export function SignUpForm({ onSubmit, isSubmitting }: SignUpFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signUpFormSchema) })

  return (
    <Card className="w-full max-w-sm shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Create an account</CardTitle>
        <CardDescription>Hop on board and start organizing your tasks.</CardDescription>
      </CardHeader>
      <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate>
        <CardContent className="flex flex-col gap-4">
          <FormField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register("email")}
          />
          <FormField
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <p className="-mt-2 text-xs text-muted-foreground">
            At least {passwordMinimumLength} characters with an uppercase and a lowercase letter, a digit and a symbol.
          </p>
          <FormField
            id="password-confirmation"
            label="Repeat password"
            type="password"
            autoComplete="new-password"
            error={errors.passwordConfirmation?.message}
            {...register("passwordConfirmation")}
          />
        </CardContent>
        <CardFooter className="flex flex-col gap-4 pt-6">
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Creating account…" : "Create account"}
          </Button>
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href={routes.signIn} className="font-medium text-foreground underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
