import { cn } from "@/lib/utils";

import styles from "./palace.module.css";

/** A thin gold line with a lotus in the middle, above a heading. */
export function LotusLine({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 150 20"
      fill="none"
      stroke="currentColor"
      aria-hidden
      className={cn(styles.lotus, className)}
    >
      <path d="M0 10H52M98 10H150M75 17Q64 9 75 1Q86 9 75 17ZM72 16Q60 15 57 6Q66 7 70 12M78 16Q90 15 93 6Q84 7 80 12" />
      <path d="M55 10h.01M95 10h.01" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}
