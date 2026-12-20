import type { Metadata } from "next";

import { DesignSample } from "@/features/templates/sample";
import { bloomDesign } from "@/features/invitations/bloom/content";
import { BloomInvitationPage } from "@/features/invitations/bloom/invitation";

const description = "Open the wedding scroll for the celebrations, venue and RSVP.";

export const metadata: Metadata = {
  title: bloomDesign.title,
  description,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: {
    title: "You’re invited · Apnaite",
    description,
    type: "website",
    images: [
      {
        url: `${bloomDesign.images}/salon.webp`,
        width: 1440,
        height: 960,
        alt: "A painted wedding pavilion lit by candles",
      },
    ],
  },
};

export default function BloomGuestPage() {
  return (
    <DesignSample slug={bloomDesign.id} format="ANIMATED">
      <BloomInvitationPage />
    </DesignSample>
  );
}
