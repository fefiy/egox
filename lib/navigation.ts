export type NavItem = {
  href: string;
  label: string;
};

/** Primary public navigation, in the order users meet the experiences. */
export const PRIMARY_NAV: NavItem[] = [
  { href: "/projects", label: "Projects" },
  { href: "/map", label: "Map" },
  { href: "/trees", label: "Trees" },
  { href: "#assistant", label: "Assistant" }, // opens the chat bubble,
];

/** Separate from public nav: it is a demo admin tool, styled as a secondary action. */
export const DASHBOARD_NAV: NavItem = { href: "/dashboard", label: "Dashboard" };

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
