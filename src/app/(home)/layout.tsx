import type { ReactNode } from "react";

import { SiteFooter } from "@/components/layout";

/** Homepage frame: the hero draws its own header over the photo, so only the footer is shared. */
export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
