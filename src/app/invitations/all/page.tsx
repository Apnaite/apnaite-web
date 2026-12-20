import { getCatalogue } from "@/features/templates/server";
import { CatalogueNotice } from "@/features/templates/catalogue-notice";
import type { Metadata } from "next";
import { InvitationCollection } from "@/features/invitations/collection/collection";

export const metadata: Metadata = {
  title: "Every invitation",
  description:
    "Explore video invitations, animated invitations and two-page cards, preview a design and make it your own.",
};

export default async function AllInvitationsPage({ searchParams }: PageProps<"/invitations/all">) {
  const [{ format }, templates] = await Promise.all([searchParams, getCatalogue()]);
  if (!templates?.length) return <CatalogueNotice unavailable={!templates} />;
  const initialFormat =
    format === "video" || format === "animated" || format === "paper" ? format : "all";
  return (
    <main id="main">
      <InvitationCollection
        templates={templates}
        key={initialFormat}
        initialFormat={initialFormat}
      />
    </main>
  );
}
