import { NextResponse, type NextRequest } from "next/server";
import { DEMO_COOKIE, DEMO_COOKIE_VALUE } from "@/lib/demo-access";

/** Sends visitors without demo access to the login screen, remembering where they were going. */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/dashboard/login") return NextResponse.next();

  if (request.cookies.get(DEMO_COOKIE)?.value === DEMO_COOKIE_VALUE) return NextResponse.next();

  const login = new URL("/dashboard/login", request.url);
  login.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*"],
};
