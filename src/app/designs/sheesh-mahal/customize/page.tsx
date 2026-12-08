import type { Metadata } from "next";

import { BloomEditor } from "@/features/invitations/bloom/editor";
import { sheeshMahalDesign, sheeshMahalSample } from "@/features/invitations/sheesh-mahal/content";

export const metadata: Metadata = {
  title: `Customize ${sheeshMahalDesign.title}`,
  description:
    "Personalize the Sheesh Mahal wedding invitation with your names, schedule and venue.",
  robots: { index: false, follow: false },
};

export default function CustomizeSheeshMahalPage() {
  return (
    <BloomEditor
      design={sheeshMahalDesign}
      sample={sheeshMahalSample}
      previewInstruction="Scroll inside to light the lamp and open the invitation."
    />
  );
}
