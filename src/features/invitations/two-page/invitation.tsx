"use client";

import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui";
import { routes } from "@/config/routes";

import { InvitationMusic } from "../components/invitation-music";
import { useSharedInvitationDetails } from "../components/use-invitation-details";
import type { CardDesign } from "./content";
import { validateCardDetails, type CardDetails } from "./details";
import { CardSheets } from "./sheets";

export function CardInvitation({ design, saved }: { design: CardDesign; saved?: CardDetails }) {
  const { invitation, isSample, pending, unsupported } = useSharedInvitationDetails<CardDetails>(
    design.sample,
    validateCardDetails,
    saved,
  );

  return (
    <main id="main" className="min-h-dvh bg-surface-subtle px-4 py-4 sm:px-8 sm:py-8 lg:py-12">
      <div className="mx-auto max-w-[64rem]">
        {isSample && (
          <header className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:mb-7">
            <Button href={routes.twoPageInvitations} variant="link" className="min-h-11">
              <ArrowLeft aria-hidden /> All designs
            </Button>
            <Button href={design.editor} shape="pill">
              Use this design <ArrowUpRight aria-hidden />
            </Button>
          </header>
        )}
        {pending ? (
          <p role="status" className="py-16 text-center text-sm text-muted-foreground">
            Opening invitation…
          </p>
        ) : invitation ? (
          <>
            <InvitationMusic design={design.id} choice={invitation.music} sample={isSample} />
            <CardSheets design={design} details={invitation} />
          </>
        ) : (
          <section
            className="mx-auto mt-12 max-w-md rounded-xl border bg-surface p-6"
            aria-labelledby="open-error"
          >
            <h1 id="open-error" className="font-serif text-3xl">
              This invitation couldn’t open.
            </h1>
            <p className="mt-3 text-muted-foreground">
              {unsupported
                ? "Try opening the link in another browser."
                : "Ask the host to send the complete invitation link again."}
            </p>
            <a
              href={design.guest}
              className={buttonVariants({ variant: "outline", className: "mt-5" })}
            >
              View sample invitation
            </a>
          </section>
        )}
      </div>
    </main>
  );
}
