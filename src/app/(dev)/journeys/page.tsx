import { shubhVivahDesign, shubhVivahSample } from "@/features/invitations/shubh-vivah/content";
import { ShubhVivahInvitation } from "@/features/invitations/shubh-vivah/invitation";
import { sheeshMahalDesign, sheeshMahalSample } from "@/features/invitations/sheesh-mahal/content";
import { SheeshMahalInvitation } from "@/features/invitations/sheesh-mahal/invitation";
import { jaipurDesigns, jaipurSample } from "@/features/invitations/jaipur/content";
import { JaipurInvitation } from "@/features/invitations/jaipur/invitation";
import { qatraDesign, qatraSample } from "@/features/invitations/qatra/content";
import { QatraInvitation } from "@/features/invitations/qatra/invitation";
import { rambaghDesign, rambaghSample } from "@/features/invitations/rambagh/content";
import { RambaghInvitation } from "@/features/invitations/rambagh/invitation";
import { rosewaterDesign, rosewaterSample } from "@/features/invitations/rosewater/content";
import { RosewaterInvitation } from "@/features/invitations/rosewater/invitation";
import { kashtiDesign, kashtiSample } from "@/features/invitations/kashti/content";
import { KashtiInvitation } from "@/features/invitations/kashti/invitation";
import { bloomDesign, bloomSample } from "@/features/invitations/bloom/content";
import { BloomInvitationPage } from "@/features/invitations/bloom/invitation";
import {
  scenes,
  devotionalPlaces,
  journeyPlaces,
  thirdPlaces,
  fourthPlaces,
  fifthPlaces,
  sixthPlaces,
} from "@/features/invitations/scenes/content";
import { SceneInvitation } from "@/features/invitations/scenes/invitation";
import Link from "next/link";
import { DesignScroll } from "./design-scroll";

const heritage = [
  { ...qatraDesign, sample: qatraSample, component: QatraInvitation },
  { ...rambaghDesign, sample: rambaghSample, component: RambaghInvitation },
  { ...rosewaterDesign, sample: rosewaterSample, component: RosewaterInvitation },
  { ...kashtiDesign, sample: kashtiSample, component: KashtiInvitation },
  { ...bloomDesign, sample: bloomSample, component: BloomInvitationPage },
];
const jaipurPreviews = jaipurDesigns.map((jaipur) => ({ ...jaipur, jaipur, sample: jaipurSample }));
const indigo = jaipurPreviews.filter((d) => d.id === "neel");
const palace = [
  { ...shubhVivahDesign, sample: shubhVivahSample, component: ShubhVivahInvitation },
  { ...sheeshMahalDesign, sample: sheeshMahalSample, component: SheeshMahalInvitation },
  ...jaipurPreviews.filter((d) => d.id !== "neel"),
];
const groups = [
  ...[journeyPlaces, devotionalPlaces, thirdPlaces, fourthPlaces, fifthPlaces, sixthPlaces].map(
    (places) => places.map((place) => scenes.find((s) => s.place === place)!),
  ),
  heritage,
  palace,
  indigo,
];
const designs = groups.flat();

function renderDesign(current: (typeof designs)[number], previewNav: React.ReactNode) {
  if ("jaipur" in current) {
    return <JaipurInvitation key={current.id} design={current.jaipur} previewNav={previewNav} />;
  }
  if ("component" in current) {
    const Invitation = current.component;
    return <Invitation key={current.id} previewNav={previewNav} />;
  }
  return <SceneInvitation key={current.id} scene={current} previewNav={previewNav} />;
}

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ design?: string; group?: string }>;
}) {
  const { design, group: requested } = await searchParams;
  if (requested === "all") {
    return (
      <DesignScroll
        start={Math.max(
          0,
          designs.findIndex((item) => item.id === design),
        )}
        designs={designs.map((item) => ({
          id: item.id,
          title: item.title,
          invitation: renderDesign(item, false),
        }))}
      />
    );
  }
  const batch = Math.max(
    0,
    groups.findIndex((group, i) =>
      design ? group.some((s) => s.id === design) : requested === String(i + 1),
    ),
  );
  const group = groups[batch];
  const link = (i: number) => (i === 0 ? "/journeys" : "/journeys?group=" + (i + 1));
  const index = link(batch);
  const current = group.find((s) => s.id === design);
  if (current) {
    const next = (group.findIndex((s) => s.id === design) + 1) % group.length;
    const previewNav =
      group === indigo ? (
        <>
          <Link href={link(batch - 1)}>← Designs 36–40</Link>
          <Link href={index}>All groups</Link>
        </>
      ) : (
        <>
          <Link href={index}>← All five</Link>
          <Link href={"/journeys?design=" + group[next].id}>Next design →</Link>
        </>
      );
    return renderDesign(current, previewNav);
  }
  return (
    <main style={{ padding: "6vw", color: "#173e36", background: "#fff9e9", minHeight: "100svh" }}>
      <p style={{ letterSpacing: 4, fontSize: 12 }}>APNAITE · LOCAL PREVIEW</p>
      <h1 className="my-6 font-serif text-5xl">
        {
          [
            "Five wedding journeys",
            "Five devotional invitations",
            "Courtyards, silk and snow",
            "From the ghats to the backwaters",
            "From vinyl to a sky of kites",
            "Courtyard colours and lantern light",
            "From the lake to the palace gardens",
            "Letters, light and keepsakes",
            "Neel · Indigo block print",
          ][batch]
        }
      </h1>
      <p>
        {group === heritage || group === palace || group === indigo
          ? "Tap or scroll to open. Once both names appear, scroll through the full invitation."
          : "Scroll once to play the opening, then continue down through the invitation."}
      </p>
      <nav className="my-5 flex flex-wrap gap-6" aria-label="Invitation groups">
        <Link className="font-bold underline underline-offset-4" href="/journeys?group=all">
          Scroll through all {designs.length} designs ↓
        </Link>
        {groups.map((items, i) => (
          <Link
            href={link(i)}
            key={i}
            aria-current={i === batch ? "page" : undefined}
            className={i === batch ? "font-bold underline underline-offset-4" : ""}
          >
            {items.length === 1 ? (
              "Design " + (i * 5 + 1) + " · " + items[0].title
            ) : (
              <>
                Designs {String(i * 5 + 1).padStart(2, "0")}–
                {String(i * 5 + items.length).padStart(2, "0")}
              </>
            )}
          </Link>
        ))}
      </nav>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,210px),1fr))",
          gap: 18,
          marginTop: 30,
          maxWidth: group.length === 1 ? 275 : undefined,
        }}
      >
        {group.map((s) => (
          <Link
            key={s.id}
            href={"/journeys?design=" + s.id}
            style={{
              background:
                "linear-gradient(transparent 50%,#0d191cf5), url(/images/" +
                (batch !== 0
                  ? "invitation-previews/" + s.id
                  : "invitation-templates/scenes/" + s.id + "-mobile") +
                ".webp) center/cover",
              minHeight: 370,
              borderRadius: "140px 140px 5px 5px",
              color: "white",
              padding: 22,
              display: "flex",
              flexDirection: "column",
              justifyContent: "end",
            }}
          >
            <span className="font-serif text-2xl">{s.title}</span>
            {s.sample.names.join(" & ")} ↗
          </Link>
        ))}
      </div>
    </main>
  );
}
