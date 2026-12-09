"use client";

import { Printer } from "lucide-react";
import { buttonBase, buttonStyles } from "@/components/ui/ButtonLink";

/** Opens the browser print dialog; the print stylesheet prints only the tree tag card. */
export function PrintTagButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      data-print-hide
      className={`${buttonBase} ${buttonStyles.secondary} w-full`}
    >
      <Printer aria-hidden="true" className="size-4" /> Print tag
    </button>
  );
}
