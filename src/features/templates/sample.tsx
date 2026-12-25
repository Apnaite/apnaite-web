import { SampleUse } from "./sample-use";
import { TemplateMusic } from "@/features/invitations/components/music-context";
import type { ReactNode } from "react";
import { RecordDesignView } from "@/features/dashboard/record-view";
import { ExistingPreview } from "./existing-preview";
import { getCatalogue } from "./server";

/** Published /i/<token> invitations are resolved separately, even after a design is retired. */
export async function DesignSample({
  slug,
  format,
  children,
}: {
  slug: string;
  format: "ANIMATED" | "TWO_PAGE";
  children: ReactNode;
}) {
  const templates = await getCatalogue();
  const template = templates?.find((row) => row.slug === slug && row.format === format);
  if (!template) return <ExistingPreview>{children}</ExistingPreview>;
  return (
    <>
      <RecordDesignView slug={slug} design={template.id} />
      <SampleUse id={template.id} slug={slug} title={template.title} format={format} />
      <TemplateMusic value={template.audioTracks}>{children}</TemplateMusic>
    </>
  );
}
