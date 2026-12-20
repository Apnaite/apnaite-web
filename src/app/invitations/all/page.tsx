import type { Metadata } from "next";
import { InvitationCollection } from "@/features/invitations/collection/collection";

export const metadata: Metadata = {
  title: "Every invitation",
  description:
    "Explore video invitations, animated invitations and two-page cards, preview a design and make it your own.",
};

export default async function AllInvitationsPage({ searchParams }: PageProps<"/invitations/all">) {
  const { format } = await searchParams;
  const initialFormat =
    format === "video" || format === "animated" || format === "paper" ? format : "all";
  return (
    <main id="main">
      <InvitationCollection key={initialFormat} initialFormat={initialFormat} />
    </main>
  );
}
