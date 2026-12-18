import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (pathname.startsWith("/manager")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (session.role !== "manager") {
      return NextResponse.redirect(new URL("/employee", request.url));
    }
  }

  if (pathname.startsWith("/employee")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (session.role !== "employee") {
      return NextResponse.redirect(new URL("/manager", request.url));
    }
  }

  if (pathname === "/login" && session) {
    const dest = session.role === "manager" ? "/manager" : "/employee";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/manager/:path*", "/employee/:path*", "/login"],
};
