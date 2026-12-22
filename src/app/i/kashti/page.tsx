import type { Metadata } from "next";
import { DesignSample } from "@/features/templates/sample";
import { kashtiDesign } from "@/features/invitations/kashti/content";
import { KashtiInvitation } from "@/features/invitations/kashti/invitation";

export const metadata: Metadata = {
  title: kashtiDesign.title,
  description: "Sail across Lake Pichola for a wedding filled with music and light.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: {
    images: [{ url: "/images/invitation-previews/kashti.webp", alt: "Kashti wedding invitation" }],
  },
};

export default function KashtiPage() {
  return (
    <DesignSample slug={kashtiDesign.id} format="ANIMATED">
      <KashtiInvitation />
    </DesignSample>
  );
}
