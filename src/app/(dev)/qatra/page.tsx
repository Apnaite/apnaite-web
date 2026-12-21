import type { Metadata } from "next";
import { QatraInvitation } from "@/features/invitations/qatra/invitation";
import { qatraSample } from "@/features/invitations/qatra/content";

export const metadata: Metadata = {
  title: "Qatra · Aanya & Vihaan",
  robots: { index: false, follow: false },
};

export default function QatraPreview() {
  return <QatraInvitation saved={qatraSample} />;
}
