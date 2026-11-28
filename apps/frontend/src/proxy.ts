import { signedInHintCookieName } from "@bw-todo/domain"
import { NextResponse, type NextRequest } from "next/server"
import { guestOnlyRoutes, routes, type Route } from "@/lib/routes"

function redirectTo(route: Route, request: NextRequest) {
  return NextResponse.redirect(new URL(route, request.url))
}

export function proxy(request: NextRequest) {
  const isSignedIn = request.cookies.has(signedInHintCookieName)
  const isGuestOnlyRoute = guestOnlyRoutes.has(request.nextUrl.pathname)

  if (isGuestOnlyRoute && isSignedIn) {
    return redirectTo(routes.home, request)
  }

  if (!isGuestOnlyRoute && !isSignedIn) {
    return redirectTo(routes.signIn, request)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api/|_next/static|_next/image|.*\\..*).*)"],
}
