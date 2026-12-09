"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NavLinks } from "./NavLinks";

/**
 * Disclosure-style mobile menu: the panel pushes content down instead of covering it,
 * so no focus trap is needed. Closes on Esc (returning focus to the button) and on navigation.
 */
export function MobileNav({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex size-11 items-center justify-center rounded-lg transition-colors ${
          tone === "light" ? "text-white hover:bg-white/10" : "text-forest-800 hover:bg-mint-50"
        }`}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      <nav
        id="mobile-nav"
        aria-label="Main"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-stone-200 bg-cream-50 px-4 pt-2 pb-4 shadow-sm"
      >
        <NavLinks layout="stack" onNavigate={() => setOpen(false)} />
      </nav>
    </div>
  );
}
