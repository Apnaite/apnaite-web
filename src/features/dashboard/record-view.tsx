"use client";

import { useEffect } from "react";

import { signedInHint } from "@/features/auth/auth-provider";

import { reportViewed } from "./api";

/**
 * On a design's sample or editor page: remembers the design for the signed-in host's dashboard.
 * Guests and signed-out visitors send nothing.
 */
export function RecordDesignView({ design }: { design: string }) {
  useEffect(() => {
    // The editor's live preview is the same page in a frame; the editor reports for itself.
    if (window.self !== window.top) return;
    try {
      if (!window.localStorage.getItem(signedInHint)) return;
    } catch {
      return;
    }
    reportViewed(design);
  }, [design]);

  return null;
}
