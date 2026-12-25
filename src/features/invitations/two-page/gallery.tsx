"use client";
import { track } from "@/lib/analytics";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/components/ui/link";
import { routes } from "@/config/routes";

import { Button } from "@/components/ui";

import type { CardDesign } from "./content";
import { CardCover } from "./cover";
import styles from "./paper.module.css";

export function CardGallery({ designs }: { designs: (CardDesign & { templateId: string })[] }) {
  return (
    <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-10">
      {designs.map((design) => (
        <li key={design.id} className="min-w-0">
          <Link
            href={routes.templateReel(design.id, "invitations_paper")}
            prefetch={false}
            className={styles.sampleStage}
            data-design={design.id}
            aria-label={"Preview " + design.title}
          >
            <div className={styles.sampleCover} aria-hidden>
              <CardCover design={design} details={design.sample} titleAs="span" thumbnail />
            </div>
            <span className={styles.sampleAction}>
              Preview <ArrowUpRight size={14} aria-hidden />
            </span>
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2 pt-3">
            <div>
              <p className="text-xs font-bold text-muted-foreground">{design.occasion}</p>
              <h2 className="mt-0.5 font-serif text-[clamp(1.4rem,2.1vw,1.8rem)] leading-tight tracking-tight">
                <Link href={routes.templateReel(design.id, "invitations_paper")} prefetch={false}>
                  {design.title}
                </Link>
              </h2>
            </div>
            <Button
              onClick={() =>
                track("Clicked Use", {
                  source: "invitations_paper",
                  template_id: design.templateId,
                  template_name: design.title,
                  template_slug: design.id,
                  template_type: "paper",
                })
              }
              href={design.editor}
              variant="outline"
              shape="pill"
              size="sm"
              className="min-h-10"
              aria-label={"Use " + design.title + " design"}
            >
              Use this design
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
