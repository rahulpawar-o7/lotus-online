import { NextResponse, type NextRequest } from "next/server";

// Fast cookie gate for /admin routes (0ms — no duplicate remote Supabase Auth call in middleware).
// Real JWT verification and active-admin authorisation run once per request in requireAdmin()
// (memoized with React cache()) AND are enforced by PostgreSQL Row-Level Security on every table.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/login" || pathname === "/admin/forgot" || pathname === "/admin/set-password") {
    return NextResponse.next();
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const login = new URL("/admin/login", req.url);
  if (!url || !key) return NextResponse.redirect(login);

  const hasSessionCookie = req.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));
  if (!hasSessionCookie) return NextResponse.redirect(login);

  const res = NextResponse.next({ request: req });
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/admin/:path*"] };
