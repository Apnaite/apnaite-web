import { TemplateMusic } from "@/features/invitations/components/music-context";
import { findScene } from "@/features/invitations/scenes/content";
import { SceneInvitation } from "@/features/invitations/scenes/invitation";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { ComponentType } from "react";

import { DesignSample } from "@/features/templates/sample";
import type { BloomInvitation } from "@/features/invitations/bloom/content";
import { BloomInvitationPage } from "@/features/invitations/bloom/invitation";
import { eventToBloom, eventToCard } from "@/features/invitations/events/adapters";
import { findDesign, isLinkToken, previewImage } from "@/features/invitations/events/designs";
import { GuestRsvp } from "@/features/invitations/events/guest-rsvp";
import { GuestArrival } from "@/features/invitations/events/guest-arrival";
import { NoFunctionsYet } from "@/features/invitations/events/no-functions";
import { getInvitation } from "@/features/invitations/events/server";
import { findJaipur } from "@/features/invitations/jaipur/content";
import { JaipurInvitation } from "@/features/invitations/jaipur/invitation";
import { KashtiInvitation } from "@/features/invitations/kashti/invitation";
import { QatraInvitation } from "@/features/invitations/qatra/invitation";
import { RambaghInvitation } from "@/features/invitations/rambagh/invitation";
import { RosewaterInvitation } from "@/features/invitations/rosewater/invitation";
import { SheeshMahalInvitation } from "@/features/invitations/sheesh-mahal/invitation";
import { ShubhVivahInvitation } from "@/features/invitations/shubh-vivah/invitation";
import { findCardDesign } from "@/features/invitations/two-page/content";
import { CardInvitation } from "@/features/invitations/two-page/invitation";

/**
 * /i/<card design id> shows that two-page design's sample (or an old #details= link).
 * /i/<link token> shows a saved invitation. Some animated samples have their own fixed routes.
 */
type Props = { params: Promise<{ design: string }> };

const animatedPages: Record<string, ComponentType<{ saved?: BloomInvitation }>> = {
  "bloom-and-brass": BloomInvitationPage,
  kashti: KashtiInvitation,
  qatra: QatraInvitation,
  "rambagh-palace": RambaghInvitation,
  "rosewater-folio": RosewaterInvitation,
  "sheesh-mahal": SheeshMahalInvitation,
  "shubh-vivah": ShubhVivahInvitation,
};

// No generateStaticParams: this route also serves saved invitations, which must render on every
// visit (guests see the host's latest edits). In a pre-built route that per-visit render fails in
// production with DYNAMIC_SERVER_USAGE, so the samples render per visit too.

async function savedInvitation(token: string) {
  if (!isLinkToken(token)) notFound();
  await connection(); // Render on every visit: guests must see the host's latest edits.
  const view = await getInvitation(token);
  const entry = view && findDesign(view.template.slug);
  if (!view || !entry) notFound();
  return { view, entry };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { design: segment } = await params;
  const scene = findScene(segment) ?? findJaipur(segment);
  if (scene)
    return {
      title: scene.title,
      description: scene.description,
      robots: { index: false, follow: false },
      referrer: "no-referrer",
      openGraph: { images: [{ url: "/images/invitation-previews/" + scene.id + ".webp" }] },
    };
  const card = findCardDesign(segment);
  if (card) {
    return {
      title: card.title,
      description: card.description,
      referrer: "no-referrer",
      robots: { index: false, follow: false },
      openGraph: {
        title: "You’re invited · Apnaite",
        description: card.occasion + " invitation",
        type: "website",
        images: [{ url: card.artwork, alt: card.title + " invitation artwork" }],
      },
    };
  }

  const { entry } = await savedInvitation(segment);
  // Link previews show only the design: names, dates and places stay inside the invitation.
  return {
    title: "You’re invited",
    description: "Open your invitation on Apnaite.",
    referrer: "no-referrer",
    robots: { index: false, follow: false },
    openGraph: {
      title: "You’re invited · Apnaite",
      description: "Open your invitation to see the celebrations and venue.",
      type: "website",
      images: [{ url: previewImage(entry), alt: entry.design.title + " invitation" }],
    },
  };
}

export default async function InvitationPage({ params }: Props) {
  const { design: segment } = await params;
  const card = findCardDesign(segment);
  const scene = findScene(segment);
  // Samples are remembered for the signed-in host's dashboard. Guests' invitations are not.
  if (scene)
    return (
      <DesignSample slug={scene.id} format="ANIMATED">
        <SceneInvitation scene={scene} />
      </DesignSample>
    );
  const jaipur = findJaipur(segment);
  if (jaipur)
    return (
      <DesignSample slug={jaipur.id} format="ANIMATED">
        <JaipurInvitation design={jaipur} />
      </DesignSample>
    );
  if (card)
    return (
      <DesignSample slug={card.id} format="TWO_PAGE">
        <CardInvitation design={card} />
      </DesignSample>
    );

  const { view, entry } = await savedInvitation(segment);
  return (
    <>
      {/* The no-functions page greets the guest itself. */}
      <GuestArrival linkToken={segment} viewer={view.functions.length ? view.viewer : null} />
      <GuestRsvp
        link={{
          token: segment,
          title: view.title,
          viewer: view.viewer,
          // The invitation API always includes stable IDs on published functions.
          functions: view.functions.map(({ id, name, date, startTime }) => ({
            id: id!,
            name,
            date,
            startTime,
          })),
        }}
      >
        <TemplateMusic value={view.audioTracks}>{savedPage(segment, view, entry)}</TemplateMusic>
      </GuestRsvp>
    </>
  );
}

/** The design with the guest's invitation, showing only the functions their link may see. */
function savedPage(
  segment: string,
  view: Awaited<ReturnType<typeof savedInvitation>>["view"],
  entry: Awaited<ReturnType<typeof savedInvitation>>["entry"],
) {
  if (view.functions.length === 0) {
    return <NoFunctionsYet title={view.title} greeting={view.viewer?.greeting} />;
  }
  if (entry.kind === "card") {
    const saved = eventToCard(view);
    if (!saved) throw new Error(`Invitation ${segment} doesn't fit ${entry.design.id}.`);
    return <CardInvitation design={entry.design} saved={saved} />;
  }

  const saved = eventToBloom(view, entry.sample);
  const savedScene = findScene(entry.design.id);
  if (savedScene && saved) return <SceneInvitation scene={savedScene} saved={saved} />;
  const jaipur = findJaipur(entry.design.id);
  if (jaipur && saved) return <JaipurInvitation design={jaipur} saved={saved} />;
  const Page = animatedPages[entry.design.id];
  if (!saved || !Page) throw new Error(`Invitation ${segment} doesn't fit ${entry.design.id}.`);
  return <Page saved={saved} />;
}
