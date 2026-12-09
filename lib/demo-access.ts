/**
 * Demo access for the dashboard. This is NOT real authentication: the passcode is printed on the
 * login screen so reviewers are never blocked. It only keeps casual visitors out of the write tools.
 * Shared by proxy.ts (redirects) and the Server Actions (which must check again, because an action
 * is a public POST endpoint that the proxy matcher doesn't cover).
 */
export const DEMO_PASSCODE = "egox-demo";
export const DEMO_COOKIE = "egox_demo_access";
export const DEMO_COOKIE_VALUE = "granted";

/** Only allow returning to a dashboard page, so the login form can't be used as an open redirect. */
export function safeDashboardPath(value: unknown): string {
  return typeof value === "string" && /^\/dashboard(\/[A-Za-z0-9\-/]*)?(\?[A-Za-z0-9=&\-]*)?$/.test(value) &&
    !value.startsWith("/dashboard/login")
    ? value
    : "/dashboard";
}
