import { Fragment, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import type { InvitationTemplate, InvitationTemplateId } from "../templates";
import styles from "./invitation-art.module.css";

/** Turns "Ira turns\n*eight!*" into two lines with "eight!" in italics. */
export function renderTitle(title: string): ReactNode {
  return title.split("\n").map((line, lineIndex) => (
    <Fragment key={lineIndex}>
      {lineIndex > 0 ? <br /> : null}
      {line
        .split(/(\*[^*]+\*)/)
        .map((part, partIndex) =>
          part.startsWith("*") && part.endsWith("*") ? (
            <em key={partIndex}>{part.slice(1, -1)}</em>
          ) : (
            part
          ),
        )}
    </Fragment>
  ));
}

/** The drawn invitation card for one design (gallery thumbnail). Decorative only. */
export function InvitationArt({
  template,
  className,
}: {
  template: InvitationTemplate;
  className?: string;
}) {
  return (
    <div aria-hidden className={cn(styles.art, styles[template.id], className)}>
      <div className={styles.sheet}>
        <span className={styles.small}>{template.art.overline}</span>
        <strong className={styles.title}>{renderTitle(template.art.title)}</strong>
        <span className={styles.small}>{template.art.date}</span>
      </div>
    </div>
  );
}

/** Background colours of the invitation "paper" in the preview dialog, per design. */
export function invitationPaperClass(id: InvitationTemplateId) {
  return cn(styles.paper, styles[id]);
}
