"use client";

import { useEffect } from "react";
import { routes } from "@/config/routes";
import { track } from "@/lib/analytics";

// Sample designs render their own Use links, sometimes in portals or in several sections.
// Match only this published template's editor. Never read invitation text or URL fragments.
export function SampleUse({
  id,
  slug,
  title,
  format,
}: {
  id: string;
  slug: string;
  title: string;
  format: "TWO_PAGE" | "ANIMATED";
}) {
  useEffect(() => {
    function clicked(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a");
      if (link?.origin === location.origin && link.pathname === routes.customizeInvitation(slug)) {
        track("Clicked Use", {
          source: "sample",
          template_id: id,
          template_name: title,
          template_slug: slug,
          template_type: format === "TWO_PAGE" ? "paper" : "animated",
        });
      }
    }
    document.addEventListener("click", clicked, true);
    return () => document.removeEventListener("click", clicked, true);
  }, [id, slug, title, format]);
  return null;
}
