import type { ReactNode } from "react";

import { SiteFooter, SiteHeader } from "@/components/layout";

/** Shared frame for public pages (home, invitations, legal): header, page, footer. */
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
