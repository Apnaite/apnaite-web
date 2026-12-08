"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ComponentProps } from "react";

import { cn } from "@/lib/utils";

type DialogProps = Omit<ComponentProps<"dialog">, "open"> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Label of the close button for screen readers. */
  closeLabel?: string;
};

/**
 * Modal built on the native <dialog>: focus is trapped, Esc closes it, and focus goes back
 * to the button that opened it. Controlled with `open` / `onOpenChange`.
 */
export function Dialog({
  open,
  onOpenChange,
  closeLabel = "Close",
  className,
  children,
  ...props
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={() => onOpenChange(false)}
      onClick={(event) => {
        // Clicking the dimmed backdrop closes the dialog
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
      className={cn(
        "scope-default m-auto max-h-[calc(100%-1.625rem)] w-[min(calc(100%-1.625rem),30.625rem)] rounded-lg border border-border bg-surface-subtle p-0 text-foreground shadow-float",
        "backdrop:bg-inverse/80",
        className,
      )}
      {...props}
    >
      <div className="relative">
        <button
          type="button"
          aria-label={closeLabel}
          onClick={() => onOpenChange(false)}
          className="absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full border border-border-strong/60 bg-surface-subtle text-foreground transition-colors hover:bg-tint"
        >
          <X aria-hidden className="size-5" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
