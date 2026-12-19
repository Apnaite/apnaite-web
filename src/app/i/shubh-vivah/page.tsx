import type { Metadata } from "next";

import { RecordDesignView } from "@/features/dashboard/record-view";
import { shubhVivahDesign } from "@/features/invitations/shubh-vivah/content";
import { ShubhVivahInvitation } from "@/features/invitations/shubh-vivah/invitation";

const description = "Open a cream wedding envelope and enter a marigold-lined courtyard.";

export const metadata: Metadata = {
  title: shubhVivahDesign.title,
  description,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: {
    title: "You’re invited · Apnaite",
    description,
    type: "website",
    images: [
      {
        url: "/images/invitation-previews/shubh-vivah.webp",
        alt: "Shubh Vivah wedding invitation",
      },
    ],
  },
};

export default function ShubhVivahPage() {
  return (
    <>
      <RecordDesignView design={shubhVivahDesign.id} />
      <ShubhVivahInvitation />
    </>
  );
}
