import { redirect } from "next/navigation";

import { routes } from "@/config/routes";

/** The old address of the dashboard, kept for links hosts saved. */
export default function MyInvitationsPage() {
  redirect(routes.dashboard);
}
