import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { DEMO_COOKIE, DEMO_COOKIE_VALUE } from "@/lib/demo-access";
import { normalizeTreeCode } from "@/lib/tree-code";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/projects/")) return projectExists(request);
  if (pathname.startsWith("/trees/")) return treeExists(request);
  return dashboardGate(request);
}

/** Sends visitors without demo access to the login screen, remembering where they were going. */
function dashboardGate(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/dashboard/login") return NextResponse.next();

  if (request.cookies.get(DEMO_COOKIE)?.value === DEMO_COOKIE_VALUE) return NextResponse.next();

  const login = new URL("/dashboard/login", request.url);
  login.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(login);
}

/**
 * With Cache Components the project page streams its shell before it looks the slug up, so a
 * notFound() there can only send a 200. Checking here, before rendering starts, lets an unknown
 * slug get a real 404 (rewritten to a path no route matches, which renders app/not-found.tsx).
 * Only a cheap existence check: if the lookup itself fails, let the page handle the error.
 */
async function projectExists(request: NextRequest) {
  const slug = decodeURIComponent(request.nextUrl.pathname.slice("/projects/".length));
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!slug || slug.includes("/") || !url || !key) return NextResponse.next();

  const { count, error } = await createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    .from("projects")
    .select("slug", { count: "exact", head: true })
    .eq("slug", slug);
  if (error || count !== 0) return NextResponse.next();

  return notFound(request);
}

/**
 * Same as projectExists, for tree pages (the URL a QR tag opens): an unknown or malformed code gets a
 * real 404. Loosely typed codes that exist ("egx-tr-1") pass through, and the page redirects them.
 */
async function treeExists(request: NextRequest) {
  const raw = decodeURIComponent(request.nextUrl.pathname.slice("/trees/".length));
  if (!raw || raw.includes("/")) return NextResponse.next();
  const code = normalizeTreeCode(raw);
  if (!code) return notFound(request);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next();

  const { count, error } = await createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    .from("trees")
    .select("code", { count: "exact", head: true })
    .eq("code", code);
  if (error || count !== 0) return NextResponse.next();

  return notFound(request);
}

/** Rewrites to a path no route matches, which renders app/not-found.tsx with status 404. */
function notFound(request: NextRequest) {
  return NextResponse.rewrite(new URL("/__not-found", request.url));
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/projects/:slug", "/trees/:code"],
};
