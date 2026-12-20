import type { Metadata } from "next";

import { CustomizeDesign } from "@/features/templates/customize";

export const metadata: Metadata = {
  title: "Customize Rambagh Palace",
  description: "Create a shareable version of the Rambagh Palace invitation.",
  robots: { index: false, follow: false },
};

export default function RambaghCustomizePage() {
  return <CustomizeDesign slug="rambagh-palace" />;
}
