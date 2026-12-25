"use client";

import { ArrowUpRight } from "lucide-react";
import { Link } from "@/components/ui/link";

import { routes } from "@/config/routes";

import type { BloomInvitation } from "../bloom/content";
import { InvitationMusic } from "../components/invitation-music";
import { useInvitationDetails } from "../components/use-invitation-details";
import { getStationeryUrl, shubhVivahDesign, shubhVivahSample } from "./content";

export function ShubhVivahInvitation({ saved }: { saved?: BloomInvitation } = {}) {
  const { payload, invitation, isSample, pending, unsupported } = useInvitationDetails(
    shubhVivahSample,
    saved,
  );

  if (pending) {
    return (
      <main className="grid min-h-dvh place-content-center bg-[#fffbf1] px-5 text-center text-[#343b28]">
        <p role="status">Opening the invitation…</p>
      </main>
    );
  }

  if (!invitation) {
    return (
      <main className="grid min-h-dvh place-content-center gap-3 bg-[#fffbf1] px-5 text-center text-[#343b28]">
        <h1 className="font-serif text-3xl">
          {unsupported
            ? "Open this invitation in another browser"
            : "This invitation link is incomplete"}
        </h1>
        <p>
          {unsupported
            ? "Copy the link into an up-to-date browser."
            : "Ask the hosts to send you the full link."}
        </p>
        <Link href={shubhVivahDesign.guest} className="font-semibold underline underline-offset-4">
          View the sample
        </Link>
      </main>
    );
  }

  const stationeryUrl = getStationeryUrl(isSample ? undefined : invitation);

  return (
    <main className="flex h-dvh flex-col bg-[#fffbf1] text-[#343b28]">
      <InvitationMusic design={shubhVivahDesign.id} choice={invitation.music} sample={isSample} />
      {isSample && (
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#d8c49c] px-4 text-xs font-bold sm:px-8 sm:text-sm">
          <Link href={routes.invitations} className="inline-flex min-h-11 items-center">
            All designs
          </Link>
          <Link
            href={shubhVivahDesign.editor}
            className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4"
          >
            Use this design <ArrowUpRight size={14} aria-hidden />
          </Link>
        </header>
      )}
      <iframe
        // The stationery reads its details once, so new details need a fresh frame. In the
        // editor's preview the payload never changes, so the address stands in for it.
        key={payload === "preview" ? stationeryUrl : (payload ?? "sample")}
        title={invitation.names.join(" & ") + " wedding invitation"}
        data-invitation-frame
        src={stationeryUrl}
        className="min-h-0 w-full flex-1 border-0"
        referrerPolicy="no-referrer"
      />
    </main>
  );
}
