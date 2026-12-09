import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

/** Title row shared by dashboard pages, with the demo-access badge on small screens. */
export function DashboardHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        {children}
        <h1 className="text-3xl font-extrabold break-words sm:text-4xl">{title}</h1>
      </div>
      <div className="flex items-center gap-2 lg:hidden">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-adey-400/25 px-3 py-1 text-sm font-semibold text-ink-900">
          <ShieldCheck aria-hidden="true" className="size-4" /> Demo access
        </span>
      </div>
    </header>
  );
}
