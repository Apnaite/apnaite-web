import { Link } from "@/components/ui/link";

import { routes } from "@/config/routes";

import type { DraftStatus } from "./use-draft";

const messages: Record<Exclude<DraftStatus, "off">, string> = {
  ready: "Your details are saved to your dashboard as you type.",
  restored: "We brought back the draft you saved.",
  saving: "Saving draft…",
  saved: "Draft saved.",
  failed: "The draft couldn’t be saved. It will try again when you type.",
};

/** One line under an editor's fields: whether the draft is saved, and a way to start over. */
export function DraftNote({
  status,
  hasDraft,
  onStartOver,
  className,
}: {
  status: DraftStatus;
  hasDraft: boolean;
  onStartOver: () => void;
  className?: string;
}) {
  if (status === "off") return null;
  const linkClasses = "font-bold text-primary underline underline-offset-4";

  return (
    <p role="status" className={"text-sm text-muted-foreground " + (className ?? "")}>
      {messages[status]}{" "}
      {(status === "saved" || status === "restored") && (
        <Link href={routes.dashboard} className={linkClasses}>
          Dashboard
        </Link>
      )}
      {hasDraft && status !== "saving" && (
        <>
          {" · "}
          <button type="button" onClick={onStartOver} className={linkClasses}>
            Start over
          </button>
        </>
      )}
    </p>
  );
}
