import type { Metadata } from "next";

import { ManageInvitation } from "@/features/invitations/events/manage-invitation";

type Props = { params: Promise<{ event: string }>; searchParams: Promise<{ tab?: string }> };

export const metadata: Metadata = {
  title: "Edit your invitation",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** The private edit link: /manage/<event id>#key=<manage token>. */
export default async function ManageInvitationPage({ params, searchParams }: Props) {
  const { event } = await params;
  const { tab } = await searchParams;
  return (
    <ManageInvitation
      key={event}
      eventId={event}
      initialTab={tab === "rsvps" || tab === "guests" ? tab : "invitation"}
    />
  );
}
