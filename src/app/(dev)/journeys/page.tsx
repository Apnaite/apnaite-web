import {
  scenes,
  devotionalPlaces,
  journeyPlaces,
  thirdPlaces,
  journeyFor,
} from "@/features/invitations/scenes/content";
import { SceneInvitation } from "@/features/invitations/scenes/invitation";
import Link from "next/link";
export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ design?: string; group?: string }>;
}) {
  const { design, group: requested } = await searchParams;
  const groups: readonly (readonly string[])[] = [journeyPlaces, devotionalPlaces, thirdPlaces];
  const selected = journeyFor(scenes.find((s) => s.id === design));
  const batch = selected
    ? groups.findIndex((places) => places.includes(selected))
    : requested === "3"
      ? 2
      : requested === "2"
        ? 1
        : 0;
  const group = scenes.filter((s) => groups[batch].includes(journeyFor(s) ?? ""));
  const link = (i: number) => (i === 0 ? "/journeys" : "/journeys?group=" + (i + 1));
  const index = link(batch);
  const current = group.find((s) => s.id === design);
  if (current)
    return (
      <SceneInvitation
        key={current.id}
        scene={current}
        previewNav={
          <>
            <Link href={index}>← All five</Link>
            <Link
              href={"/journeys?design=" + group[(group.indexOf(current) + 1) % group.length].id}
            >
              Next design →
            </Link>
          </>
        }
      />
    );
  return (
    <main style={{ padding: "6vw", color: "#173e36", background: "#fff9e9", minHeight: "100svh" }}>
      <p style={{ letterSpacing: 4, fontSize: 12 }}>APNAITE · LOCAL PREVIEW</p>
      <h1 className="my-6 font-serif text-5xl">
        {
          ["Five wedding journeys", "Five devotional invitations", "Courtyards, silk and snow"][
            batch
          ]
        }
      </h1>
      <p>Scroll once to play the opening, then continue down through the invitation.</p>
      <nav className="my-5 flex flex-wrap gap-6" aria-label="Invitation groups">
        {["Designs 01–05", "Designs 06–10", "Designs 11–15"].map((title, i) => (
          <Link
            href={link(i)}
            key={title}
            aria-current={i === batch ? "page" : undefined}
            className={i === batch ? "font-bold underline underline-offset-4" : ""}
          >
            {title}
          </Link>
        ))}
      </nav>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,210px),1fr))",
          gap: 18,
          marginTop: 30,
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
