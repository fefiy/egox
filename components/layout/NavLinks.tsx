"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { DASHBOARD_NAV, PRIMARY_NAV, isActivePath } from "@/lib/navigation";

type NavLinksProps = {
  layout: "row" | "stack";
  onNavigate?: () => void;
};

/**
 * Primary nav links with the current page marked via aria-current (and an underline, not color alone).
 * On dynamic routes (e.g. /trees/[code]) the pathname is only known at request time, so the active
 * marking streams in behind a Suspense boundary; the fallback renders the same links unmarked.
 */
export function NavLinks(props: NavLinksProps) {
  return (
    <Suspense fallback={<NavLinkList {...props} pathname={null} />}>
      <ActiveNavLinks {...props} />
    </Suspense>
  );
}

function ActiveNavLinks(props: NavLinksProps) {
  const pathname = usePathname();
  return <NavLinkList {...props} pathname={pathname} />;
}

function NavLinkList({ layout, onNavigate, pathname }: NavLinksProps & { pathname: string | null }) {
  const isRow = layout === "row";
  const isActive = (href: string) => (pathname ? isActivePath(pathname, href) : false);

  return (
    <ul className={isRow ? "flex items-center gap-1" : "flex flex-col gap-1"}>
      {PRIMARY_NAV.map((item) => {
        const active = isActive(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-full px-4 font-medium transition-colors hover:bg-mint-100 hover:text-forest-800 ${
                active ? "bg-mint-100 font-semibold text-forest-800 underline decoration-leaf-500 decoration-2 underline-offset-[6px]" : "text-stone-600"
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
          aria-current={isActive(DASHBOARD_NAV.href) ? "page" : undefined}
          className={`flex min-h-11 items-center justify-center rounded-full bg-forest-800 px-5 font-semibold text-white transition-colors hover:bg-forest-600 ${
            isRow ? "" : "text-lg"
          }`}
        >
          {DASHBOARD_NAV.label}
        </Link>
      </li>
    </ul>
  );
}
