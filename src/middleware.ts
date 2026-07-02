import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "auth_token";
const PROTECTED_PAGE_PREFIXES = ["/dashboard"];

/**
 * This is a fast, edge-level gate for pages only - it just checks whether
 * the auth cookie is present so logged-out users get redirected to /login
 * before the page even renders. It deliberately does NOT verify the JWT
 * signature (jsonwebtoken relies on Node's crypto module, which the edge
 * runtime does not support by default). Real authorization - verifying
 * the signature and checking the role - always happens again inside each
 * API route via requireAuth/requireRole, which is what actually protects
 * the data.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtectedPage = PROTECTED_PAGE_PREFIXES.some((p) =>
    pathname.startsWith(p)
  );

  if (!isProtectedPage) return NextResponse.next();

  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
