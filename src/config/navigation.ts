import { routes } from "./routes";

export type NavLink = { label: string; href: string };

/** Links in the public site header. */
export const mainNav: NavLink[] = [
  { label: "How it works", href: routes.howItWorks },
  { label: "Invitations", href: routes.catalogue("header") },
];

/** Links in the public site footer. */
export const footerNav: NavLink[] = [
  { label: "Privacy", href: routes.privacy },
  { label: "Terms", href: routes.terms },
  { label: "Help", href: routes.help },
];
