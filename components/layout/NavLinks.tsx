"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DASHBOARD_NAV, PRIMARY_NAV, isActivePath } from "@/lib/navigation";

type NavLinksProps = {
  layout: "row" | "stack";
  onNavigate?: () => void;
};

/** Primary nav links with the current page marked via aria-current (not color alone: it also gets an underline). */
export function NavLinks({ layout, onNavigate }: NavLinksProps) {
  const pathname = usePathname();
  const isRow = layout === "row";

  return (
    <ul className={isRow ? "flex items-center gap-1" : "flex flex-col gap-1"}>
      {PRIMARY_NAV.map((item) => {
        const active = isActivePath(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-lg px-3 font-medium transition-colors hover:bg-mint-50 hover:text-forest-800 ${
                active ? "text-forest-800 underline decoration-2 underline-offset-8" : "text-stone-600"
              } ${isRow ? "" : "text-lg"}`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
      <li className={isRow ? "ml-2" : "mt-2"}>
        <Link
          href={DASHBOARD_NAV.href}
          onClick={onNavigate}
          aria-current={isActivePath(pathname, DASHBOARD_NAV.href) ? "page" : undefined}
          className={`flex min-h-11 items-center justify-center rounded-lg border border-forest-600 px-4 font-semibold text-forest-600 transition-colors hover:bg-forest-600 hover:text-white ${
            isRow ? "" : "text-lg"
          }`}
        >
          {DASHBOARD_NAV.label}
        </Link>
      </li>
    </ul>
  );
}
