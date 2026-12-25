"use client";

import { useEffect } from "react";

import { signedInHint } from "@/features/auth/auth-provider";

import { rememberTemplate } from "@/features/auth/login-template";
import { reportViewed } from "./api";

/**
 * On a design's sample or editor page: remembers the design for the signed-in host's dashboard.
 * Guests and signed-out visitors send nothing.
 */
export function RecordDesignView({ design, slug }: { design: string; slug: string }) {
  useEffect(() => {
    // The editor's live preview is the same page in a frame; the editor reports for itself.
    if (window.self !== window.top) return;
    rememberTemplate(slug);
    try {
      if (!window.localStorage.getItem(signedInHint)) return;
    } catch {
      return;
    }
    reportViewed(design);
  }, [design, slug]);

  return null;
}
