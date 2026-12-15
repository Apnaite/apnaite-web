import { useEffect, useRef, useState } from "react";
import { useScrollOpening } from "./use-scroll-opening";

export function useInvitationReveal(holdMs: number, afterCover = false) {
  const [tapped, setTapped] = useState(false);
  const stage = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const waiting = useScrollOpening(tapped ? 0 : holdMs, afterCover ? stage : undefined);

  useEffect(() => {
    if (tapped) title.current?.focus({ preventScroll: true });
  }, [tapped]);

  return { open: !waiting, openFromTap: () => setTapped(true), stage, title };
}
