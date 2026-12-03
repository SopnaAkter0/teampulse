import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: requireUser() verifies the session on every page and server action.
export function proxy(request: NextRequest) {
  if (!request.cookies.has("tp_session")) {
    return NextResponse.redirect(new URL("/signin", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/projects/:path*"],
};
