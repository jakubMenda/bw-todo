"use client"

import { signInRequestSchema, type SignInRequest } from "@bw-todo/domain"
import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { Button } from "@/components/Button/Button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/Card/Card"
import { FormField } from "@/components/FormField/FormField"
import { routes } from "@/lib/routes"

type SignInFormProps = {
  onSubmit: (values: SignInRequest) => void
  isSubmitting: boolean
}

export function SignInForm({ onSubmit, isSubmitting }: SignInFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signInRequestSchema) })

  return (
    <Card className="w-full max-w-sm shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Sign in</CardTitle>
        <CardDescription>Welcome back! Your tasks are waiting.</CardDescription>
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
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
        </CardContent>
        <CardFooter className="flex flex-col gap-4 pt-6">
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Signing in…" : "Sign in"}
          </Button>
          <p className="text-sm text-muted-foreground">
            New here?{" "}
            <Link href={routes.signUp} className="font-medium text-foreground underline underline-offset-4">
              Create an account
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
