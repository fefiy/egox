"use client";

import { FolderKanban, LayoutDashboard, LogOut, Plus, ShieldCheck, Trees } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { leaveDemo } from "@/app/dashboard/actions";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, match: (p: string) => p === "/dashboard" },
  {
    href: "/dashboard/projects",
    label: "Projects",
    icon: FolderKanban,
    match: (p: string) => p.startsWith("/dashboard/projects"),
  },
  {
    href: "/dashboard/trees",
    label: "Trees",
    icon: Trees,
    match: (p: string) => p.startsWith("/dashboard/trees"),
  },
] as const;

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // Keep the login gate clean without the admin sidebar.
  if (pathname === "/dashboard/login") {
    return <>{children}</>;
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row">
      {/* Mobile / tablet compact admin bar */}
      <div className="border-b border-stone-200 bg-mint-50/60 px-4 py-3 sm:px-6 lg:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav aria-label="Dashboard navigation">
            <ul className="flex flex-wrap items-center gap-1.5">
              {NAV_ITEMS.map(({ href, label, icon: Icon, match }) => {
                const active = match(pathname);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition-colors ${
                        active
                          ? "bg-forest-950 text-white"
                          : "bg-white text-ink-900 ring-1 ring-stone-200 hover:bg-mint-50"
                      }`}
                    >
                      <Icon aria-hidden="true" className="size-4" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <Link
            href="/dashboard/projects/new"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-forest-600 px-3 text-sm font-semibold text-white hover:bg-forest-800"
          >
            <Plus aria-hidden="true" className="size-4" /> New project
          </Link>
        </div>
      </div>

      {/* Desktop sticky admin sidebar */}
      <aside
        aria-label="Dashboard sidebar"
        className="hidden w-60 shrink-0 border-r border-stone-200 bg-mint-50/40 lg:block"
      >
        <div className="sticky top-0 flex h-[calc(100vh-4rem)] flex-col justify-between p-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-adey-400/25 px-3 py-1 text-xs font-semibold text-ink-900">
              <ShieldCheck aria-hidden="true" className="size-3.5" /> Demo access
            </div>

            <nav aria-label="Dashboard navigation" className="mt-5">
              <ul className="space-y-1">
                {NAV_ITEMS.map(({ href, label, icon: Icon, match }) => {
                  const active = match(pathname);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-semibold transition-colors ${
                          active
                            ? "bg-forest-950 text-white"
                            : "text-ink-900 hover:bg-mint-100/70 hover:text-forest-800"
                        }`}
                      >
                        <Icon aria-hidden="true" className="size-4 shrink-0" />
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-6 border-t border-stone-200 pt-5">
              <Link
                href="/dashboard/projects/new"
                className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-forest-600 px-3 text-sm font-semibold text-white hover:bg-forest-800"
              >
                <Plus aria-hidden="true" className="size-4" /> New project
              </Link>
            </div>
          </div>

          <form action={leaveDemo} className="border-t border-stone-200 pt-4">
            <button
              type="submit"
              className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm font-semibold text-stone-600 hover:bg-stone-200/50 hover:text-ink-900"
            >
              <LogOut aria-hidden="true" className="size-4" /> Leave demo
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-1 px-4 py-8 sm:px-8 sm:py-10">{children}</div>
    </div>
  );
}
