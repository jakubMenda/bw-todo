export const routes = {
  home: "/",
  signIn: "/sign-in",
  signUp: "/sign-up",
} as const

export type Route = (typeof routes)[keyof typeof routes]

export const guestOnlyRoutes: ReadonlySet<string> = new Set<Route>([routes.signIn, routes.signUp])
