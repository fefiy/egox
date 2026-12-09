import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-cream-50/85 backdrop-blur-md supports-[backdrop-filter]:bg-cream-50/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden md:block">
          <NavLinks layout="row" />
        </nav>
        <MobileNav />
      </div>
    </header>
  );
}
