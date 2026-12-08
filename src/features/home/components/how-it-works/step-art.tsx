import { cn } from "@/lib/utils";

import { howItWorks } from "../../content";
import styles from "./step-art.module.css";

export type StepArtKind = (typeof howItWorks.steps)[number]["art"];

/** Decorative illustration above a "How it works" step. */
export function StepArt({ kind }: { kind: StepArtKind }) {
  const { art } = howItWorks;

  if (kind === "invite") {
    return (
      <div aria-hidden className={cn(styles.frame, styles.invite)}>
        <div className={styles.paper}>
          <span className={styles.label}>{art.invite.date}</span>
          <strong>{art.invite.title}</strong>
          <span className={styles.label}>{art.invite.functions}</span>
        </div>
      </div>
    );
  }

  if (kind === "share") {
    return (
      <div aria-hidden className={cn(styles.frame, styles.share)}>
        <div className={styles.bubble}>
          <strong>{art.share.title}</strong>
          <span>{art.share.message}</span>
          <small>
            {art.share.link} <i>↗</i>
          </small>
        </div>
      </div>
    );
  }

  return (
    <div aria-hidden className={cn(styles.frame, styles.countsFrame)}>
      <div className={styles.counts}>
        <span className={styles.label}>{art.counts.label}</span>
        {art.counts.rows.map((row) => (
          <p key={row.name}>
            {row.name} <b>{row.count}</b>
          </p>
        ))}
      </div>
    </div>
  );
}
