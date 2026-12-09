"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { buttonBase, buttonStyles, type ButtonVariant } from "./ButtonLink";

/** Submit button that disables itself and says "Saving…" while its form is pending (no double submits). */
export function SubmitButton({
  children,
  pendingLabel = "Saving…",
  variant = "primary",
  className = "",
}: {
  children: ReactNode;
  pendingLabel?: string;
  variant?: ButtonVariant;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className={`${buttonBase} ${buttonStyles[variant]} ${className}`}>
      {pending ? pendingLabel : children}
    </button>
  );
}
