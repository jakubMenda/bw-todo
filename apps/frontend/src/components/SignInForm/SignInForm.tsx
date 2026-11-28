"use client"

import type { SubmitEvent } from "react"
import { Button } from "@/components/Button/Button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/Card/Card"
import { Input } from "@/components/Input/Input"
import { Label } from "@/components/Label/Label"

function preventSubmission(event: SubmitEvent<HTMLFormElement>) {
  event.preventDefault()
}

export function SignInForm() {
  return (
    <Card className="w-full max-w-sm shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Sign in</CardTitle>
        <CardDescription>Welcome back! Your tasks are waiting.</CardDescription>
      </CardHeader>
      <form onSubmit={preventSubmission} noValidate>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" autoComplete="current-password" />
          </div>
        </CardContent>
        <CardFooter className="pt-6">
          <Button type="submit" size="lg" className="w-full">
            Sign in
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
