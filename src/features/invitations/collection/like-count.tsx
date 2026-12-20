import { useEffect, useState } from "react";

const exact = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function likeDescription(total: number, starter = 0) {
  const suffix = starter ? " (includes " + exact.format(starter) + " starter likes)" : "";
  return exact.format(total) + (total === 1 ? " like" : " likes") + suffix;
}

// Show the individual change briefly, even when both totals round to the same K label.
export function LikeCount({ total }: { total: number }) {
  const [settled, setSettled] = useState(total);
  useEffect(() => {
    if (settled === total) return;
    const timer = window.setTimeout(() => setSettled(total), 1600);
    return () => window.clearTimeout(timer);
  }, [settled, total]);
  return (
    <span className="tabular-nums" data-like-count={total} aria-live="polite">
      {settled === total ? compact.format(total) : exact.format(total)}
    </span>
  );
}
