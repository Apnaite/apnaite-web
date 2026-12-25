"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Container } from "./container";

/** The menu on phones. A native <details>, so it opens without JavaScript. */
export function PhoneMenu({
  icon,
  children,
  className,
}: {
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <details
      className={cn("group md:hidden", className)}
      // Links to a section of this page don't load a new one, so close the menu ourselves.
      onClick={(event) => {
        if ((event.target as Element).closest("a")) event.currentTarget.open = false;
      }}
    >
      <summary
        aria-label="Menu"
        className="grid size-11 cursor-pointer list-none place-items-center rounded-md text-foreground hover:bg-inverse-hover [&::-webkit-details-marker]:hidden"
      >
        <span className="group-open:hidden">{icon}</span>
        <X aria-hidden className="hidden size-5 group-open:block" />
      </summary>
      <nav
        aria-label="Main"
        className="absolute inset-x-0 top-16 z-50 border-b border-border bg-inverse shadow-popover"
      >
        <Container as="ul" className="flex flex-col gap-1 py-4">
          {children}
        </Container>
      </nav>
    </details>
  );
}
