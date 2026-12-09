"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 16);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const onDarkHero = pathname === "/" && !scrolled;

  return (
    <header
      data-surface={onDarkHero ? "dark" : undefined}
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        onDarkHero
          ? "border-transparent bg-forest-950 text-white"
          : "border-stone-200/80 bg-cream-50/85 backdrop-blur-md supports-[backdrop-filter]:bg-cream-50/70"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo tone={onDarkHero ? "light" : "dark"} />
        <nav aria-label="Main" className="hidden md:block">
          <NavLinks layout="row" tone={onDarkHero ? "light" : "dark"} />
        </nav>
        <MobileNav tone={onDarkHero ? "light" : "dark"} />
      </div>
    </header>
  );
}
