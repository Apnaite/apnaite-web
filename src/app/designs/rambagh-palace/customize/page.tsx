import type { Metadata } from "next";

import { BloomEditor } from "@/features/invitations/bloom/editor";
import { rambaghDesign, rambaghSample } from "@/features/invitations/rambagh/content";

export const metadata: Metadata = {
  title: "Customize Rambagh Palace",
  description: "Create a shareable version of the Rambagh Palace invitation.",
  robots: { index: false, follow: false },
};

export default function RambaghCustomizePage() {
  return <BloomEditor design={rambaghDesign} sample={rambaghSample} />;
}
