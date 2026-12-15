import type { ReactNode } from "react";

import { routes } from "@/config/routes";
import { SiteFooter } from "@/components/layout";

/** Homepage frame: the hero draws its own header over the photo, so only the footer is shared. */
export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <main id="main">{children}</main>
      <SiteFooter
        links={[
          { label: "How it works", href: routes.howItWorks },
          { label: "All designs", href: routes.allInvitations },
          { label: "FAQ", href: "#faq" },
        ]}
      />
    </>
  );
}
