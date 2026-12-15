import type { Metadata } from "next";

import { BloomEditor } from "@/features/invitations/bloom/editor";
import { shubhVivahDesign, shubhVivahSample } from "@/features/invitations/shubh-vivah/content";

export const metadata: Metadata = {
  title: `Customize ${shubhVivahDesign.title}`,
  description:
    "Personalize the Shubh Vivah wedding invitation with your names, schedule and venue.",
  robots: { index: false, follow: false },
};

export default function CustomizeShubhVivahPage() {
  return (
    <BloomEditor
      design={shubhVivahDesign}
      sample={shubhVivahSample}
      previewInstruction="Tap the envelope or scroll inside to enter the wedding courtyard."
    />
  );
}
