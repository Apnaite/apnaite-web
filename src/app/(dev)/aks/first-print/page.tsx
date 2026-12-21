import type { Metadata } from "next";
import { JaipurInvitation } from "@/features/invitations/jaipur/invitation";
import { findJaipur } from "@/features/invitations/jaipur/content";

const design = findJaipur("first-print")!;
export const metadata: Metadata = {
  title: design.title + " · Sahiba & Armaan",
  robots: { index: false, follow: false },
};

export default function Preview() {
  return <JaipurInvitation design={design} />;
}
