import type { Metadata } from "next";

import { DesignSample } from "@/features/templates/sample";
import { sheeshMahalDesign } from "@/features/invitations/sheesh-mahal/content";
import { SheeshMahalInvitation } from "@/features/invitations/sheesh-mahal/invitation";

const description = "Open the Sheesh Mahal wedding invitation to see the celebrations and venue.";

export const metadata: Metadata = {
  title: sheeshMahalDesign.title,
  description,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: {
    title: "You’re invited · Apnaite",
    description,
    type: "website",
    images: [
      {
        url: `/images/invitation-previews/${sheeshMahalDesign.id}.webp`,
        alt: "Sheesh Mahal wedding invitation",
      },
    ],
  },
};

export default function SheeshMahalPage() {
  return (
    <DesignSample slug={sheeshMahalDesign.id} format="ANIMATED">
      <SheeshMahalInvitation />
    </DesignSample>
  );
}
