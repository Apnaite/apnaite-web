import type { Metadata } from "next";

import { DesignSample } from "@/features/templates/sample";
import { rosewaterDesign } from "@/features/invitations/rosewater/content";
import { RosewaterInvitation } from "@/features/invitations/rosewater/invitation";

const description =
  "Open the illustrated wedding scroll, see the celebrations, and send the couple your wishes.";

export const metadata: Metadata = {
  title: rosewaterDesign.title,
  description,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: {
    title: "You’re invited · Apnaite",
    description,
    type: "website",
    images: [
      {
        url: `${rosewaterDesign.images}/bouquet.webp`,
        alt: "Apricot flowers and brass vessels painted on warm cotton paper",
      },
    ],
  },
};

export default function RosewaterPage() {
  return (
    <DesignSample slug={rosewaterDesign.id} format="ANIMATED">
      <RosewaterInvitation />
    </DesignSample>
  );
}
