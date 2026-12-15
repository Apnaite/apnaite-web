import type { Metadata } from "next";

import { SiteHeader } from "@/components/layout";
import { InvitationCollection } from "@/features/invitations/collection/collection";

export const metadata: Metadata = {
  title: "Every invitation",
  description:
    "Every Apnaite invitation in one place: animated designs and two-page cards, grouped by setting.",
};

export default function AllInvitationsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="scope-inverse">
        <InvitationCollection />
      </main>
    </>
  );
}
