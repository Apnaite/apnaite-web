import type { Metadata } from "next";

import { BloomEditor } from "@/features/invitations/bloom/editor";
import { rosewaterDesign, rosewaterSample } from "@/features/invitations/rosewater/content";

export const metadata: Metadata = {
  title: "Customize Rosewater Folio",
  description:
    "Personalize the illustrated wedding invitation with your family, schedule and venue.",
  robots: { index: false, follow: false },
};

export default function CustomizeRosewaterPage() {
  return <BloomEditor design={rosewaterDesign} sample={rosewaterSample} />;
}
