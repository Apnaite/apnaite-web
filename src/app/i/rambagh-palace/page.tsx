import type { Metadata } from "next";

import { DesignSample } from "@/features/templates/sample";
import { rambaghDesign } from "@/features/invitations/rambagh/content";
import { RambaghInvitation } from "@/features/invitations/rambagh/invitation";

export const metadata: Metadata = {
  title: "Rambagh Palace Invitation",
  description: "Open the wedding scroll to see the celebrations, photo gallery and venue.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: {
    title: "Wedding invitation",
    description: "Open the wedding scroll for the celebrations and venue.",
    images: [
      {
        url: `${rambaghDesign.images}/scroll-art.webp`,
        alt: "Cream wedding stationery framed by pink peonies",
      },
    ],
  },
};

export default function RambaghPage() {
  return (
    <DesignSample slug={rambaghDesign.id} format="ANIMATED">
      <RambaghInvitation />
    </DesignSample>
  );
}
