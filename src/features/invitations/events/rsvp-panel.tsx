"use client";

import { ChevronRight, Download, RefreshCw, UsersRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { getRsvps, InvitationApiError } from "./api";
import { downloadRsvps } from "./rsvp-export";
import { HouseholdList } from "./rsvp-households";
import { functionTime, householdStatus, summarizeFunction, type RsvpFilter } from "./rsvp-summary";
import type { GuestListFunction, RsvpDashboard } from "./types";
import s from "./rsvp.module.css";

const refreshMs = 10_000;

function useRsvps(eventId: string, manageToken: string) {
  const [snapshot, setSnapshot] = useState<{ data: RsvpDashboard; time: Date }>();
  const [error, setError] = useState("");
  const [manual, setManual] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let request: AbortController | undefined;
    let timer: number;
    let stopped = false;

    async function load() {
      window.clearTimeout(timer);
      if (stopped || document.hidden || request) return;
      request = new AbortController();
      const controller = request;
      const timeout = window.setTimeout(() => controller.abort(), 15000);
      try {
        const data = await getRsvps(eventId, manageToken, controller.signal);
        if (stopped) return;
        setSnapshot({ data, time: new Date() });
        setError("");
      } catch (err) {
        if (stopped) return;
        if (err instanceof InvitationApiError && [401, 403, 404].includes(err.status)) {
          setSnapshot(undefined);
          setError(
            "This link can’t access the replies. Open the invitation with your host account or private edit link.",
          );
          stopped = true;
          setManual(false);
          return;
        }
        setError("Couldn’t refresh replies. Check your connection and try again.");
      } finally {
        window.clearTimeout(timeout);
        request = undefined;
        if (!stopped) {
          setManual(false);
          if (!document.hidden) timer = window.setTimeout(load, refreshMs);
        }
      }
    }

    void load();
    document.addEventListener("visibilitychange", load);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      request?.abort();
      document.removeEventListener("visibilitychange", load);
    };
  }, [eventId, manageToken, attempt]);

  function refresh() {
    setManual(true);
    setAttempt((n) => n + 1);
  }

  return { snapshot, error, refresh, manual };
}

function Overview({
  data,
  onChoose,
}: {
  data: RsvpDashboard;
  onChoose: (status: RsvpFilter) => void;
}) {
  const total = data.households.length;
  const counts = { attending: 0, declined: 0, pending: 0 };
  for (const row of data.households) counts[householdStatus(row)]++;
  const replied = total - counts.pending;
  // The number of people who received a shared URL is unknown, so a percentage would mislead.
  const shared = data.households.filter((row) => row.kind !== "PERSONAL").length;
  const percent = total ? Math.round((100 * replied) / total) : 0;
  return (
    <section className={s.summary} aria-label="Household overview">
      <div className={s.rate}>
        {shared ? (
          <UsersRound size={44} aria-hidden className="text-accent" />
        ) : (
          <div className={s.meter} aria-hidden>
            <svg viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="45" stroke="currentColor" opacity=".18" strokeWidth="7" />
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="var(--accent)"
                strokeWidth="7"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray={percent + " 100"}
              />
            </svg>
            <span>{percent}%</span>
          </div>
        )}
        <div>
          <p>Household replies</p>
          <strong>{shared ? replied : replied + " of " + total}</strong>
          {shared > 0 && <span className={s.shared}>{shared} via shared links</span>}
        </div>
      </div>
      <div className={s.responses}>
        {(["attending", "declined", "pending"] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => onChoose(status)}
            aria-label={"View " + counts[status] + " " + status + " households"}
          >
            <span>{status[0].toUpperCase() + status.slice(1)}</span>
            <strong>{counts[status]}</strong>
          </button>
        ))}
      </div>
    </section>
  );
}

function functionArt(item: GuestListFunction) {
  const kind = item.kind + " " + item.name;
  if (/mehe?ndi|henna/i.test(kind)) return "mehendi";
  if (/sangeet|music|dance/i.test(kind)) return "sangeet";
  if (/reception|party|dinner/i.test(kind)) return "reception";
  if (/wedding|shaadi|vivah|phera/i.test(kind)) return "wedding";
  return /engagement|ring/i.test(kind) ? "rings" : "palace";
}

function Headcounts({ data, onChoose }: { data: RsvpDashboard; onChoose: (id: string) => void }) {
  return (
    <section aria-labelledby="headcounts">
      <h2 id="headcounts">Headcount by function</h2>
      <div className={s.table}>
        <div className={s.columns} aria-hidden>
          <span>Function</span>
          <span>Confirmed guests</span>
          <span>Attending</span>
          <span>Declined</span>
          <span>Pending</span>
        </div>
        {data.functions.map((item) => {
          const counts = summarizeFunction(data.households, item.id);
          return (
            <button
              type="button"
              key={item.id}
              className={s.functionRow}
              onClick={() => onChoose(item.id)}
            >
              <span className={s.functionName}>
                <span
                  className={s.art}
                  aria-hidden
                  style={{
                    backgroundImage:
                      "url(/images/invitation-templates/jaipur/" + functionArt(item) + ".webp)",
                  }}
                />
                <span>
                  <b>{item.name}</b>
                  <small>{functionTime(item)}</small>
                </span>
              </span>
              <span className={s.headcount}>
                <b>{counts.adults + counts.children}</b>
                <small>
                  {counts.adults} {counts.adults === 1 ? "adult" : "adults"} · {counts.children}{" "}
                  {counts.children === 1 ? "child" : "children"}
                </small>
              </span>
              <span className={s.count}>
                {counts.attending}
                <span> attending</span>
              </span>
              <span className={s.count}>
                {counts.declined}
                <span> declined</span>
              </span>
              <span className={s.count}>
                {counts.pending}
                <span> pending</span>
              </span>
              <ChevronRight size={17} aria-hidden />
            </button>
          );
        })}
      </div>
      <p className={s.caption}>
        Guest totals include adults and children. Attending, declined and pending count households.
      </p>
    </section>
  );
}

type Props = {
  eventId: string;
  manageToken: string;
  title: string;
  onManageGuests: () => void;
};

export function RsvpPanel({ eventId, manageToken, title, onManageGuests }: Props) {
  const { snapshot, error, refresh, manual } = useRsvps(eventId, manageToken);
  const data = snapshot?.data;
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const [filter, setFilter] = useState({ id: "", status: "all" as RsvpFilter, version: 0 });
  const list = useRef<HTMLElement>(null);

  async function download() {
    if (!data) return;
    setDownloading(true);
    setDownloadError(false);
    try {
      await downloadRsvps(title, data);
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  }

  function showReplies(id: string, status: RsvpFilter = "all") {
    setFilter((old) => ({ id, status, version: old.version + 1 }));
    list.current?.focus({ preventScroll: true });
    list.current?.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <main id="main" className={s.dashboard} aria-labelledby="rsvp-title">
      <header className={s.toolbar}>
        <div>
          <p className={s.eyebrow}>RSVP dashboard</p>
          <h1 id="rsvp-title">{title}</h1>
        </div>
        <div className={s.controls}>
          {snapshot && (
            <span
              className={s.sync}
              data-error={!!error || undefined}
              title="Updates every 10 seconds while this tab is visible"
            >
              {error ? "Last synced" : "Updated"}{" "}
              {snapshot.time.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
            </span>
          )}
          <Button
            variant="outline"
            size="icon"
            aria-label="Refresh replies"
            title="Refresh replies"
            onClick={refresh}
            disabled={manual}
          >
            <RefreshCw aria-hidden className={manual ? "motion-safe:animate-spin" : undefined} />
          </Button>
          <Button
            className="h-10 px-4"
            disabled={!data || downloading || !!error}
            onClick={download}
          >
            <Download aria-hidden /> {downloading ? "Exporting…" : "Export Excel"}
          </Button>
        </div>
      </header>
      {error && (
        <p role="alert" className={s.alert}>
          {error} {data && "Showing the last saved totals."}{" "}
          <button type="button" onClick={refresh}>
            Retry
          </button>
        </p>
      )}
      {downloadError && (
        <p role="alert" className={s.alert}>
          The spreadsheet could not be downloaded. Please try exporting again.
        </p>
      )}
      {!data && !error && <p role="status">Loading replies…</p>}
      {data && (
        <>
          <Overview data={data} onChoose={(status) => showReplies("", status)} />
          <Headcounts data={data} onChoose={showReplies} />
          <section ref={list} aria-labelledby="households" tabIndex={-1} className={s.households}>
            <div className={s.sectionHeading}>
              <h2 id="households">Household replies</h2>
              <Button variant="ghost" size="sm" onClick={onManageGuests}>
                <UsersRound aria-hidden /> Manage guests
              </Button>
            </div>
            {data.households.length ? (
              <HouseholdList
                data={data}
                title={title}
                key={filter.version}
                initialFunctionId={filter.id}
                initialStatus={filter.status}
              />
            ) : (
              <div className={s.empty}>
                <h3>No households yet</h3>
                <p>
                  Add a household to start tracking pending replies. Responses from shared
                  invitation links will also appear here.
                </p>
                <Button onClick={onManageGuests}>Add guests</Button>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
