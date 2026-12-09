/**
 * Reads a required environment variable and fails with a clear message when it's missing,
 * instead of letting Supabase throw a vague error later.
 */
export function requireEnv(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env.local and fill it in (see README).`,
    );
  }
  return value;
}

/** Absolute site URL used in QR codes; must be the live URL in production so phone scans work. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
