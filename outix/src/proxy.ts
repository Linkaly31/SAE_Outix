import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Accessible pages without authentication
const PUBLIC_ROUTES = ["/connexion", "/inscription", "/informations"];

// Cookie-only check : real session and role checks are done server-side
export function proxy(request: NextRequest) {
  const hasSession = getSessionCookie(request);
  const isPublicPage = PUBLIC_ROUTES.includes(request.nextUrl.pathname);

  if (!hasSession && !isPublicPage) {
    return NextResponse.redirect(new URL("/connexion", request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Everything except the API, Next internals and static files
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};