import Link from "next/link";

type LogoProps = {
  /** Use "light" on dark backgrounds (hero, footer). */
  tone?: "dark" | "light";
};

/** E-GOX mark: a leaf inside tree growth rings, plus the wordmark. */
export function Logo({ tone = "dark" }: LogoProps) {
  const ring = tone === "dark" ? "#2c6a48" : "#e9f1e7";
  const text = tone === "dark" ? "text-forest-800" : "text-white";

  return (
    <Link
      href="/"
      className={`inline-flex min-h-11 items-center gap-2 rounded-md font-display text-lg font-extrabold tracking-tight ${text}`}
    >
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="none" stroke={ring} strokeWidth="1.5" opacity="0.35" />
        <circle cx="16" cy="16" r="11" fill="none" stroke={ring} strokeWidth="1.5" opacity="0.6" />
        <path
          d="M16 23c-4-2-6-5.5-5-10 4.5-.5 8 1.5 9.5 5.5M16 23c.5-4 2-7.5 5-9.5"
          fill="none"
          stroke="#3d8056"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span>E-GOX</span>
    </Link>
  );
}
