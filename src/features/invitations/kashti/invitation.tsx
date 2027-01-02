"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Flower2, Menu, X } from "lucide-react";
import { Link } from "@/components/ui/link";
import { routes } from "@/config/routes";
import type { BloomInvitation } from "../bloom/content";
import { useInvitationDetails } from "../components/use-invitation-details";
import { useIsInvitationFrame } from "../components/editor-preview";
import { InvitationMusic } from "../components/invitation-music";
import { HeritageJourney } from "../scenes/heritage-journey";
import { kashtiDesign, kashtiSample, chaptersFor, type Chapter } from "./content";
import type { voyage } from "./voyage";
import s from "./invitation.module.css";

export function KashtiInvitation({
  saved,
  previewNav,
}: {
  saved?: BloomInvitation;
  previewNav?: ReactNode;
}) {
  const { invitation, isSample, payload, pending, unsupported } = useInvitationDetails(
    kashtiSample,
    saved,
  );
  if (!invitation)
    return (
      <main className={s.loading} role="status">
        {pending
          ? "Opening the invitation…"
          : unsupported
            ? "Please use an up-to-date browser."
            : "Ask your hosts for the complete invitation link."}
      </main>
    );
  return (
    <Lake
      key={payload}
      inv={invitation}
      sample={isSample}
      editing={payload === "preview"}
      previewNav={previewNav}
    />
  );
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
function CoverText({ inv }: { inv: BloomInvitation }) {
  const { names, events, venue, weddingDate } = inv;
  const date = (iso: string) => new Date(iso + "T00:00:00Z");
  const days = [weddingDate, ...events.map((e) => e.date)].sort();
  // Browser and server date formatters can disagree on spacing around the range dash.
  const range = dateFormat
    .formatRange(date(days[0]), date(days[days.length - 1]))
    .replace(/\s*–\s*/g, "–");
  const together = names.join(" & ");
  return (
    <>
      <div className={s.flourish}>
        <Flower2 size={30} />
      </div>
      <div className={s.kicker}>The wedding of</div>
      <h1
        style={{
          fontSize: "calc(" + Math.min(19.4, 268 / Math.max(1, together.length)) + " * var(--u))",
        }}
      >
        {names[0]} <span>&amp;</span> {names[1]}
      </h1>
      <p>{range}</p>
      <div className={s.locale}>{venue}</div>
    </>
  );
}

function Lake({
  inv,
  sample,
  editing,
  previewNav,
}: {
  inv: BloomInvitation;
  sample: boolean;
  editing: boolean;
  previewNav?: ReactNode;
}) {
  const framed = useIsInvitationFrame();
  const stops = chaptersFor(inv);
  const [status, setStatus] = useState<boolean | null>(null);
  const [arrived, setArrived] = useState(false);
  const locked = !editing && !arrived && status !== false;
  const canvas = useRef<HTMLCanvasElement>(null);
  const grain = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const controller = useRef<ReturnType<typeof voyage> | null>(null);
  const skipped = useRef(false);

  useEffect(() => {
    let removed = false;
    void import("./voyage")
      .then(({ voyage }) => {
        if (removed) return;
        controller.current = voyage(canvas.current!, grain.current!, book.current!, setStatus, () =>
          setArrived(true),
        );
        if (skipped.current) controller.current.finish();
      })
      .catch(() => {
        if (!removed) setStatus(false);
      });
    return () => {
      removed = true;
      controller.current?.dispose();
      controller.current = null;
    };
  }, []);

  function skip() {
    skipped.current = true;
    controller.current?.finish();
    setArrived(true);
  }

  function replay() {
    menu.current?.close();
    window.scrollTo({ top: 0, behavior: "instant" });
    skipped.current = false;
    controller.current?.replay();
    setArrived(false);
  }

  function go(stop?: Chapter) {
    menu.current?.close();
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    if (stop?.section === "cover") {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const root = book.current?.querySelector("#journey");
    if (!root) return;
    const events = root.querySelectorAll('[data-editor-section~="functions"]');
    const node = stop?.event
      ? events[inv.events.indexOf(stop.event)]
      : stop?.act
        ? root.querySelector('[data-act="' + stop.act + '"]')
        : stop
          ? root.querySelector('[data-editor-section~="' + stop.section + '"]')
          : root;
    (node?.closest("[data-act]") ?? node ?? root).scrollIntoView({ behavior, block: "start" });
  }

  return (
    <main
      ref={book}
      className={s.book}
      data-sample-frame={(framed && sample) || undefined}
      data-loaded={status ?? undefined}
      onClick={(event) => {
        if (
          locked ||
          event.clientY < innerHeight * 0.715 ||
          (event.target as Element).closest("dialog,button,a,input,label,textarea,select")
        )
          return;
        controller.current?.lamp(event.clientX, event.clientY);
      }}
    >
      <div className={s.backdrop} aria-hidden="true">
        <canvas className={s.lake} ref={canvas} />
        <div className={s.grain} ref={grain} />
      </div>
      <InvitationMusic design={kashtiDesign.id} choice={inv.music} />
      <section className={s.cover} data-editor-section="cover" data-locked={locked || undefined}>
        <header>
          {!locked && (
            <button
              type="button"
              className={s.round}
              aria-label="Invitation menu"
              onClick={() => menu.current?.showModal()}
            >
              <Menu />
            </button>
          )}
          {sample && !editing && !framed && (
            <nav className={s.sample} aria-label="Sample invitation">
              {previewNav ?? (
                <>
                  <Link href={routes.catalogue("sample")}>All designs</Link>
                  <Link href={kashtiDesign.editor}>Use this design ↗</Link>
                </>
              )}
            </nav>
          )}
        </header>
        <div className={s.chapter}>
          <CoverText inv={inv} />
        </div>
        <nav className={s.nav} aria-label="Invitation navigation">
          {locked ? (
            <button type="button" className={s.pill} data-open-invitation onClick={skip}>
              Skip opening <ArrowRight />
            </button>
          ) : (
            <>
              <button type="button" className={s.pill} data-open-invitation onClick={() => go()}>
                Open invitation <ArrowRight />
              </button>
              <div className={s.hint}>Or scroll to set sail</div>
            </>
          )}
        </nav>
      </section>
      <div className={s.pages} hidden={locked}>
        <HeritageJourney design="kashti" invitation={inv} sample={sample} replay={replay} />
      </div>
      <dialog ref={menu} className={s.dialog} aria-label="Invitation menu">
        <button
          type="button"
          className={s.close}
          aria-label="Close"
          onClick={() => menu.current?.close()}
        >
          <X />
        </button>
        <h2>Our celebration</h2>
        {stops.map((item, i) => (
          <button key={i} type="button" className={s.item} onClick={() => go(item)}>
            {item.label}
            <ArrowRight />
          </button>
        ))}
        <button
          type="button"
          className={s.action}
          onClick={() => {
            menu.current?.close();
            controller.current?.lamp(innerWidth * 0.5, innerHeight * 0.84);
          }}
        >
          Float a diya for the couple
        </button>
        <button type="button" className={s.action} onClick={replay}>
          Replay from the start
        </button>
      </dialog>
    </main>
  );
}
