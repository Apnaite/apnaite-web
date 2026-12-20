import { notFound } from "next/navigation";

import { TemplateMusic } from "@/features/invitations/components/music-context";
import { BloomEditor } from "@/features/invitations/bloom/editor";
import { findDesign } from "@/features/invitations/events/designs";
import { CardEditor } from "@/features/invitations/two-page/editor";
import { requireTemplate } from "./server";

/** Slugs select a renderer and keep bookmarked routes working. Writes always use the DB id. */
export async function CustomizeDesign({ slug }: { slug: string }) {
  const entry = findDesign(slug);
  if (!entry) notFound();
  const template = await requireTemplate(slug, entry.kind === "animated" ? "ANIMATED" : "TWO_PAGE");
  return (
    <TemplateMusic value={template.audioTracks}>
      {entry.kind === "card" ? (
        <CardEditor templateId={template.id} design={{ ...entry.design, title: template.title }} />
      ) : (
        <BloomEditor
          templateId={template.id}
          design={{ id: slug, title: template.title, guest: entry.design.guest }}
          sample={entry.sample}
          previewInstruction={entry.previewInstruction}
        />
      )}
    </TemplateMusic>
  );
}
