import type { UserResponse } from "@bw-todo/domain"

type CurrentUserDetailsProps = {
  user: UserResponse
}

export function CurrentUserDetails({ user }: CurrentUserDetailsProps) {
  return (
    <pre className="overflow-x-auto rounded-2xl bg-card p-6 text-sm text-card-foreground shadow-sm">
      {JSON.stringify(user, null, 2)}
    </pre>
  )
}
