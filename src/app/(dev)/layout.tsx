import { notFound } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Pages in the (dev) folder (like /ui) are tools for building the app.
 * They only exist while running `npm run dev`; the live site shows a 404 instead.
 */
export default function DevOnlyLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV !== "development") notFound();
  return children;
}
