import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronDown,
  Cloud,
  CloudCheck,
  CloudOff,
  Heart,
  ExternalLink,
  Images,
  MapPin,
  Maximize2,
  Minimize2,
  Music2,
  Pencil,
  Plus,
  RotateCcw,
  ScrollText,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

import { Logo } from "@/components/brand/logo";
import { Link } from "@/components/ui/link";
import { routes } from "@/config/routes";
import type { DraftStatus } from "@/features/dashboard/use-draft";
import { editorPreviewQuery } from "../components/editor-preview";
import { devotionalPlaces, findScene } from "../scenes/content";
import { weddingDateLabel, scheduleTime } from "./calendar";
import type { BloomInvitation } from "./content";
import type { InvitingSide } from "./family-order";
import s from "./guided-editor.module.css";

const steps = ["Couple & date", "Celebrations", "Preview & share"];
const titles = ["Who’s inviting?", "Your celebrations", "Review your invitation"];
type Stage = 1 | 2 | 3;
type Store = { status: DraftStatus; hasDraft: boolean; loadFailed: boolean };

const draftStatus = {
  ready: "Auto-save on",
  saving: "Saving…",
  saved: "Draft saved",
  restored: "Draft restored",
  failed: "Save failed",
  off: "My dashboard",
};

function DraftMenu({
  store,
  startOver,
  saved,
}: {
  store: Store;
  startOver: () => void;
  saved: boolean;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const failure = !saved && (store.status === "failed" || store.loadFailed);
  const Icon = failure
    ? CloudOff
    : store.status === "saved" || store.status === "restored"
      ? CloudCheck
      : Cloud;
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (menu.current && !menu.current.contains(e.target as Node)) menu.current.open = false;
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  return (
    <details
      className={s.draft}
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu.current) {
          menu.current.open = false;
          menu.current.querySelector("summary")?.focus();
        }
      }}
    >
      <summary>
        <Icon size={18} aria-hidden />
        <span role="status">{failure ? "Check draft" : draftStatus[store.status]}</span>
        <ChevronDown size={15} aria-hidden />
      </summary>
      <div>
        {failure && (
          <p role="alert">
            {store.loadFailed
              ? "Couldn’t load your draft. Check your connection."
              : "Draft couldn’t be saved. We’ll retry when you type."}
          </p>
        )}
        <Link href={routes.dashboard}>View dashboard</Link>
        {store.hasDraft && store.status !== "saving" && (
          <button
            type="button"
            onClick={() => {
              if (!window.confirm("Start over? This will clear your saved draft for this design."))
                return;
              if (menu.current) menu.current.open = false;
              startOver();
            }}
          >
            Start over
          </button>
        )}
      </div>
    </details>
  );
}

function Steps({ stage, complete }: { stage: Stage; complete: boolean }) {
  return (
    <ol className={s.steps} aria-label="Invitation setup">
      {steps.map((label, i) => (
        <li
          key={label}
          aria-current={!complete && stage === i + 1 ? "step" : undefined}
          data-complete={complete || stage > i + 1 || undefined}
        >
          <span>
            {complete || stage > i + 1 ? (
              <Check size={15} strokeWidth={2.6} aria-label="Completed" />
            ) : (
              i + 1
            )}
          </span>
          {label}
        </li>
      ))}
    </ol>
  );
}

// A line-work wedding motif between the heading and the invitation.
function Rings() {
  return (
    <svg
      className={s.rings}
      aria-hidden
      viewBox="0 0 70 46"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="26" cy="28" r="14" />
      <circle cx="44" cy="28" r="14" />
      <path d="m44 14-7-7 3-4h8l3 4-7 7m-7-7h14M21 3v5m-2.5-2.5h5M6 19v6m-3-3h6m54-10v8m-4-4h8M59 37l3 3M15 11l-3-3" />
    </svg>
  );
}

type Props = {
  stage: Stage;
  sharing: boolean;
  invitingSide: InvitingSide;
  design: { id: string; title: string; guest: string };
  draftStore: Store;
  saved: boolean;
  startOver: () => void;
  livePreview: RefObject<HTMLIFrameElement | null>;
  guestPreview?: string;
  fullPreview?: string;
  musicSlotRef: (node: HTMLSpanElement | null) => void;
  children: ReactNode;
};

export function GuidedEditor({
  stage,
  sharing,
  invitingSide,
  design,
  draftStore,
  saved,
  startOver,
  livePreview,
  guestPreview,
  fullPreview,
  musicSlotRef,
  children,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const reviewFrame = useRef<HTMLIFrameElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const screen = sharing ? "sharing" : stage;
  const previous = useRef(screen);
  const frame = guestPreview ? reviewFrame : livePreview;
  const place = findScene(design.id)?.place;
  const wideCover = devotionalPlaces.some((value) => value === place);

  useEffect(() => {
    if (previous.current === screen) return;
    previous.current = screen;
    panel.current?.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [screen]);

  useEffect(() => {
    if (!expanded) return;
    const element = frame.current;
    function close(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setExpanded(false);
        toggle.current?.focus();
      }
    }
    function listen() {
      element?.contentDocument?.addEventListener("keydown", close);
    }
    listen();
    element?.addEventListener("load", listen);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("keydown", close);
      element?.removeEventListener("load", listen);
      element?.contentDocument?.removeEventListener("keydown", close);
    };
  }, [expanded, frame]);

  function replay() {
    // Use the same replay action as the invitation's finale. Cover controls
    // can mean skip, open, or scroll depending on the design.
    reviewFrame.current?.contentDocument
      ?.querySelector<HTMLButtonElement>("[data-replay-opening]")
      ?.click();
  }

  return (
    <main
      className={s.editor}
      data-stage={stage}
      data-sharing={sharing || undefined}
      data-expanded={expanded || undefined}
      aria-labelledby="invitation-editor-title"
    >
      <header className={s.top} inert={expanded}>
        <div className={s.brand}>
          <Link href={routes.allInvitations} aria-label="All designs">
            <ArrowLeft size={19} aria-hidden />
          </Link>
          <Logo className={s.logo} />
          <span className={s.mobileTitle}>{design.title}</span>
        </div>
        <Steps stage={stage} complete={sharing} />
        {sharing ? (
          <Link href={routes.dashboard} target="_blank" rel="noreferrer" className={s.dashboard}>
            My dashboard <ExternalLink size={15} aria-hidden />
          </Link>
        ) : (
          <DraftMenu store={draftStore} startOver={startOver} saved={saved} />
        )}
      </header>
      <section className={s.stage} aria-label={guestPreview ? "Guest preview" : "Live preview"}>
        <div
          className={s.ambient}
          aria-hidden
          style={{ backgroundImage: 'url("/images/invitation-previews/' + design.id + '.webp")' }}
        />
        <div className={s.mount}>
          <div className={s.tools}>
            <span>{guestPreview ? "Guest preview" : "Live preview"}</span>
            {fullPreview && (expanded || sharing) && (
              <div className={s.sound}>
                <span ref={musicSlotRef} />
              </div>
            )}
            {expanded && fullPreview && (
              <a
                href={fullPreview}
                target="_blank"
                rel="noreferrer"
                aria-label="Open guest preview in a new tab"
                title="Open guest preview in a new tab"
              >
                <ExternalLink size={17} aria-hidden />
              </a>
            )}
            {guestPreview && (
              <button type="button" onClick={replay} aria-label="Replay opening">
                <RotateCcw size={16} aria-hidden />
                <span>Replay</span>
              </button>
            )}
            <button
              type="button"
              ref={toggle}
              aria-label={expanded ? "Close full preview" : "Expand preview"}
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? <Minimize2 size={17} aria-hidden /> : <Maximize2 size={16} aria-hidden />}
              <span>{expanded ? "Close" : "Expand"}</span>
            </button>
          </div>
          <div className={s.frame}>
            {guestPreview ? (
              <iframe
                key="review"
                data-invitation-frame
                ref={reviewFrame}
                title={design.title + " guest preview"}
                src={guestPreview}
                referrerPolicy="no-referrer"
              />
            ) : (
              <iframe
                key="live"
                data-guided-preview={wideCover ? "wide" : "portrait"}
                ref={livePreview}
                title={design.title + " live invitation preview"}
                src={design.guest + editorPreviewQuery}
                sandbox="allow-scripts allow-same-origin allow-forms"
              />
            )}
          </div>
          <p className={s.caption}>{design.title}</p>
        </div>
      </section>
      <section className={s.panel} ref={panel} inert={expanded}>
        <div className={s.sheet} key={screen}>
          {!sharing && (
            <>
              <div className={s.mobileSteps}>
                <span>Step {stage} of 3</span>
                {steps.map((label, i) => (
                  <i key={label} data-filled={i < stage || undefined} />
                ))}
                <b>{steps[stage - 1]}</b>
              </div>
              {stage === 1 && <Rings />}
              <h1 ref={heading} id="invitation-editor-title" tabIndex={-1}>
                {titles[stage - 1]}
              </h1>
              {stage === 1 && (
                <p className={s.intro} aria-live="polite">
                  The {invitingSide}’s name will appear first.
                </p>
              )}
              {stage === 2 && (
                <p className={s.intro}>
                  Add the main venue, then set each function’s date and time.
                </p>
              )}
              {stage === 3 && <p className={s.intro}>Scroll through the preview before sharing.</p>}
            </>
          )}
          {children}
        </div>
      </section>
    </main>
  );
}

export function FamilyChoice({
  side,
  onChange,
}: {
  side: InvitingSide;
  onChange: (value: InvitingSide) => void;
}) {
  return (
    <fieldset className={s.familyChoice} aria-labelledby="invitation-editor-title">
      {(["bride", "groom"] as const).map((value) => (
        <label key={value}>
          <input
            type="radio"
            required
            name="inviting-side"
            value={value}
            checked={side === value}
            onChange={() => onChange(value)}
          />
          {value === "bride" ? "Bride’s family" : "Groom’s family"}
        </label>
      ))}
    </fieldset>
  );
}

export function FunctionSummary({
  title,
  name,
  date,
  time,
}: {
  title: string;
  name: ReactNode;
  date: ReactNode;
  time: ReactNode;
}) {
  return (
    <div className={s.when}>
      <details>
        <summary>
          <b>{title.trim() || "Custom function"}</b>
          <Pencil size={14} aria-label="Edit function name" />
        </summary>
        {name}
      </details>
      {date}
      {time}
    </div>
  );
}

export function FunctionPresets({
  titles,
  max,
  add,
}: {
  titles: string[];
  max: number;
  add: (title?: string) => void;
}) {
  if (titles.length >= max) return null;
  const selected = titles.map((t) => t.trim().toLowerCase());
  return (
    <div className={s.presets} role="group" aria-label="Add a function">
      {["Haldi", "Mehendi", "Sangeet", "Reception", ""].map((title) =>
        title && selected.includes(title.toLowerCase()) ? null : (
          <button key={title} type="button" onClick={() => add(title)}>
            <Plus size={15} aria-hidden />
            {title || "Custom function"}
          </button>
        ),
      )}
    </div>
  );
}

function Option({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <details
      onToggle={(event) => {
        if (!event.currentTarget.open) event.currentTarget.querySelector("audio")?.pause();
      }}
    >
      <summary>
        <Icon size={18} aria-hidden />
        {title}
        <ChevronDown size={17} aria-hidden />
      </summary>
      <div>{children}</div>
    </details>
  );
}

export function Personalise({
  family,
  music,
  story,
  travel,
  rsvp,
}: Record<"family" | "music" | "story" | "travel" | "rsvp", ReactNode>) {
  return (
    <section className={s.optional}>
      <h2>
        Make it personal <span>Optional</span>
      </h2>
      {family && (
        <Option icon={UsersRound} title="Family & blessings">
          {family}
        </Option>
      )}
      {music && (
        <Option icon={Music2} title="Invitation music">
          {music}
        </Option>
      )}
      <Option icon={Heart} title="Our story">
        {story}
      </Option>
      <Option icon={MapPin} title="Travel & stay">
        {travel}
      </Option>
      <Option icon={Images} title="RSVP & photos">
        {rsvp}
      </Option>
    </section>
  );
}

export function ReviewDetails({
  details,
  edit,
  disabled,
}: {
  details: BloomInvitation;
  edit: () => void;
  disabled: boolean;
}) {
  return (
    <div className={s.review}>
      <div>
        <h2>{details.names.join(" & ")}</h2>
        <button type="button" onClick={edit} disabled={disabled}>
          <Pencil size={15} aria-hidden />
          Edit details
        </button>
      </div>
      <p>
        <CalendarDays size={17} aria-hidden />
        {weddingDateLabel(details.weddingDate)}
      </p>
      <p>
        <MapPin size={17} aria-hidden />
        {details.venue}, {details.address}
      </p>
      {details.events.map((event) => (
        <p key={event.id}>
          <ScrollText size={17} aria-hidden />
          {event.title} ·{" "}
          {event.date !== details.weddingDate && weddingDateLabel(event.date) + " · "}
          {scheduleTime(event.date, event.time)}
        </p>
      ))}
    </div>
  );
}
