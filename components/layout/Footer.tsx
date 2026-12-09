import Link from "next/link";
import { DASHBOARD_NAV, PRIMARY_NAV } from "@/lib/navigation";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer data-surface="dark" className="mt-auto bg-forest-950 text-mint-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <Logo tone="light" />
          <p className="max-w-md text-sm leading-relaxed">
            Ethiopia Green Opportunity Exchange: making environmental action visible, accessible and
            traceable.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
            {[...PRIMARY_NAV, { href: "#assistant", label: "Assistant" }, DASHBOARD_NAV, { href: "/about", label: "About" }].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center underline-offset-4 hover:text-white hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm sm:px-6">
          <strong className="font-semibold text-adey-400">Demo prototype.</strong> All projects, trees,
          people and records are fictional and illustrative: not official, not verified, and not
          endorsed by any institution.
        </p>
      </div>
    </footer>
  );
}
