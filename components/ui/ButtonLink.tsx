import Link from "next/link";
import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "accent" | "secondary" | "inverse";

/** Shared button look, so <Button> and <ButtonLink> stay visually identical. */
export const buttonStyles: Record<ButtonVariant, string> = {
  primary: "bg-forest-800 text-white shadow-sm hover:bg-forest-600",
  /** For dark backgrounds (hero): yellow with dark text. */
  accent: "bg-adey-400 text-ink-900 hover:brightness-95",
  secondary: "border border-stone-200 bg-white text-forest-800 hover:border-forest-600 hover:bg-mint-50",
  inverse: "border border-white/40 text-white hover:bg-white/10",
};

export const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant };

/** Navigation styled as a button. Use a real <button> for actions. */
export function ButtonLink({ variant = "primary", className = "", ...props }: ButtonLinkProps) {
  return <Link className={`${buttonBase} ${buttonStyles[variant]} ${className}`} {...props} />;
}
