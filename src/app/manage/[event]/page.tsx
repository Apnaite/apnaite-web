import type { Metadata } from "next";

import { ManageInvitation } from "@/features/invitations/events/manage-invitation";

type Props = { params: Promise<{ event: string }> };

export const metadata: Metadata = {
  title: "Edit your invitation",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** The private edit link: /manage/<event id>#key=<manage token>. */
export default async function ManageInvitationPage({ params }: Props) {
  const { event } = await params;
  return <ManageInvitation eventId={event} />;
}
