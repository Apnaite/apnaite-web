"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { refreshCampaign } from "@/lib/campaign";
import { routes } from "@/config/routes";
import { captureCampaign, landingSource, track } from "@/lib/analytics";

export function PageAnalytics() {
  const path = usePathname();
  const params = useSearchParams();
  const previous = useRef<string | null>(null);
  useEffect(() => {
    window.addEventListener("storage", refreshCampaign);
    return () => window.removeEventListener("storage", refreshCampaign);
  }, []);
  useEffect(() => {
    captureCampaign();
    if (previous.current === path) return;
    const internal = previous.current !== null;
    previous.current = path;
    if (path === routes.home)
      track("Viewed Home Page", { source: internal ? "internal" : landingSource() });
    if (path === routes.allInvitations) {
      const format = params.get("format");
      track("Viewed Catalogue", {
        source: landingSource(true),
        format: format === "video" || format === "animated" || format === "paper" ? format : "all",
        has_preview: params.has("preview"),
      });
    }
  }, [path, params]);
  return null;
}
