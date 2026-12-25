"use client";

import { useSyncExternalStore } from "react";

/** Below Tailwind's `md`. The phone styles in arrival.module.css use the same width. */
export const PHONE_QUERY = "(width < 48rem)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(PHONE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True on phone widths. False while rendering on the server. */
export function usePhone() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false,
  );
}
