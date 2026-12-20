"use client";

import { ArrowUpRight, Eye, FilePen, MailCheck, PenLine, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Button, Heading, IconTile, Text } from "@/components/ui";
import { signInEnabled } from "@/config/features";
import { routes } from "@/config/routes";
import { useAuth } from "@/features/auth/auth-provider";
import { signInHref } from "@/features/auth/return-to";
import { art, films } from "@/features/films/story";
import { cn } from "@/lib/utils";
import { InvitationApiError, myInvitations } from "@/features/invitations/events/api";
import { findDesign, previewImage } from "@/features/invitations/events/designs";
import { InvitationRow, Panel } from "@/features/invitations/events/my-invitations";
import type { MyInvitation } from "@/features/invitations/events/types";

import {
  deleteDraft,
  listDrafts,
  listViewed,
  type DraftSummary,
  type TemplateRef,
  type ViewedDesign,
} from "./api";

type Loaded = { invitations: MyInvitation[]; drafts: DraftSummary[]; viewed: ViewedDesign[] };
type State =
  { status: "loading" } | { status: "failed"; message: string } | ({ status: "ready" } & Loaded);

const relative = new Intl.RelativeTimeFormat("en-IN", { numeric: "auto" });

/** "2 hours ago", "yesterday". */
function ago(time: string) {
  const minutes = Math.round((new Date(time).getTime() - Date.now()) / 60_000);
  if (!Number.isFinite(minutes) || minutes > -1) return "just now";
  if (minutes > -60) return relative.format(minutes, "minute");
  if (minutes > -60 * 24) return relative.format(Math.round(minutes / 60), "hour");
  return relative.format(Math.round(minutes / (60 * 24)), "day");
}

const tabIds = ["overview", "drafts", "invitations", "viewed"] as const;
type TabId = (typeof tabIds)[number];

/** How many of each kind the overview shows before "See all". */
const overviewRows = 2;
const overviewDesigns = 4;

function subscribeToHash(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

/** The open tab lives in the address (#drafts), so it survives a reload and can be linked. */
function useTab() {
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
    () => "",
  );
  const tab = tabIds.find((id) => "#" + id === hash) ?? "overview";

  function select(next: TabId) {
    const { pathname, search } = window.location;
    window.history.replaceState(
      null,
      "",
      pathname + search + (next === "overview" ? "" : "#" + next),
    );
    window.dispatchEvent(new Event("hashchange"));
  }

  return [tab, select] as const;
}

function Tabs({
  tab,
  tabs,
  onSelect,
}: {
  tab: TabId;
  tabs: { id: TabId; label: string; count?: number }[];
  onSelect: (tab: TabId) => void;
}) {
  const list = useRef<HTMLDivElement>(null);

  // On a narrow phone the strip scrolls sideways: keep the open tab in sight.
  useEffect(() => {
    list.current
      ?.querySelector("#dashboard-tab-" + tab)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [tab]);

  function move(event: KeyboardEvent) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = tabs.findIndex(({ id }) => id === tab);
    const next = tabs[(index + step + tabs.length) % tabs.length].id;
    onSelect(next);
    list.current?.querySelector<HTMLElement>("#dashboard-tab-" + next)?.focus();
  }

  return (
    // The strip scrolls sideways on a narrow phone instead of wrapping.
    <div className="-mx-4 [scrollbar-width:none] overflow-x-auto px-4">
      <div
        ref={list}
        role="tablist"
        aria-label="Dashboard"
        onKeyDown={move}
        className="inline-flex gap-1 rounded-full border border-border bg-surface p-1 shadow-card"
      >
        {tabs.map(({ id, label, count }) => {
          const selected = id === tab;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={"dashboard-tab-" + id}
              aria-selected={selected}
              aria-controls="dashboard-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelect(id)}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold whitespace-nowrap transition-colors",
                selected
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-primary-subtle hover:text-foreground",
              )}
            >
              {label}
              {count !== undefined && (
                <span
                  className={cn(
                    "min-w-5 rounded-full px-1.5 text-center text-xs leading-5 tabular-nums",
                    selected ? "bg-white/20" : "bg-primary-subtle text-foreground",
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** A number on the overview that opens its tab. */
function StatButton({
  icon,
  value,
  label,
  onClick,
}: {
  icon: ReactNode;
  value: number;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left shadow-card transition-colors hover:border-border-strong sm:gap-4 sm:p-4"
    >
      <IconTile size="lg" aria-hidden className="max-sm:hidden">
        {icon}
      </IconTile>
      <span className="grid min-w-0">
        <span className="text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
          {value}
        </span>
        <span className="truncate text-xs text-muted-foreground">{label}</span>
      </span>
    </button>
  );
}

function Group({
  id,
  title,
  note,
  action,
  children,
}: {
  id: string;
  title: string;
  note: string;
  /** On the overview: "See all" for a list that is cut short. */
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="grid gap-4">
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <Heading as="h2" id={id} size="md" className="text-primary">
            {title}
          </Heading>
          <Text size="sm" tone="muted" className="mt-1">
            {note}
          </Text>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

/** A UUID identifies a saved draft. Only the template slug belongs in editor and sample URLs. */
function dashboardDesign({ templateSlug: slug, templateTitle: title }: TemplateRef) {
  const film = films.find((item) => item.slug === slug);
  if (film) {
    const editor = "/invitations/videos?film=" + encodeURIComponent(film.slug);
    return { title, image: art(film, 1), editor, sample: editor };
  }
  const entry = findDesign(slug);
  return (
    entry && {
      title,
      image: previewImage(entry),
      editor: routes.customizeInvitation(slug),
      sample: entry.design.guest,
    }
  );
}

function DraftRow({ draft, onDelete }: { draft: DraftSummary; onDelete: () => Promise<void> }) {
  const entry = dashboardDesign(draft);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  async function remove() {
    setDeleting(true);
    setFailed(false);
    try {
      await onDelete();
    } catch {
      setFailed(true);
      setDeleting(false);
    }
  }

  return (
    <li className="grid grid-cols-[4.5rem_1fr] gap-4 rounded-lg border border-dashed border-border-strong bg-surface p-3 sm:grid-cols-[6rem_1fr] sm:p-4">
      <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-surface-subtle">
        {entry && <Image src={entry.image} alt="" fill sizes="96px" className="object-cover" />}
      </div>
      <div className="grid min-w-0 content-start gap-2">
        <Heading as="h3" size="sm" className="min-w-0 truncate text-primary">
          {draft.title ?? "Untitled draft"}
        </Heading>
        <Text size="sm" tone="muted">
          {[entry?.title ?? "Design unavailable", "Edited " + ago(draft.updatedAt)].join(" · ")}
        </Text>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {confirming ? (
            <>
              <Text size="sm">Delete this draft?</Text>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={deleting}
                onClick={remove}
              >
                {deleting ? "Deleting…" : "Yes, delete"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={deleting}
                onClick={() => setConfirming(false)}
              >
                Keep it
              </Button>
            </>
          ) : (
            <>
              {entry && (
                <Button href={entry.editor} size="sm">
                  <PenLine aria-hidden /> Continue
                </Button>
              )}
              <Button type="button" size="sm" variant="ghost" onClick={() => setConfirming(true)}>
                <Trash2 aria-hidden /> Delete draft
              </Button>
            </>
          )}
        </div>
        {failed && (
          <Text size="sm" role="alert">
            The draft couldn’t be deleted. Please try again.
          </Text>
        )}
      </div>
    </li>
  );
}

function ViewedCard({ view }: { view: ViewedDesign }) {
  const entry = dashboardDesign(view);
  if (!entry) return null;

  return (
    <li className="grid content-start gap-2">
      <Link
        href={entry.sample}
        prefetch={false}
        className="relative block aspect-[3/4] overflow-hidden rounded-lg border border-border bg-surface-subtle"
      >
        <Image
          src={entry.image}
          alt={entry.title + " sample"}
          fill
          sizes="(min-width: 640px) 180px, 45vw"
          className="object-cover transition-transform duration-300 hover:scale-[1.03]"
        />
      </Link>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-foreground">{entry.title}</p>
        <Text size="sm" tone="muted">
          Seen {ago(view.viewedAt)}
        </Text>
      </div>
      <Button href={entry.editor} size="sm" variant="outline" className="justify-self-start">
        Use this design <ArrowUpRight aria-hidden />
      </Button>
    </li>
  );
}

/**
 * The signed-in host's home: invitations they started, the ones guests can open, and designs
 * they looked at.
 */
export function Dashboard() {
  const { status, user } = useAuth();
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [tab, selectTab] = useTab();

  useEffect(() => {
    if (status !== "signed-in") return;
    let active = true;
    Promise.all([myInvitations(), listDrafts(), listViewed()]).then(
      ([invitations, drafts, viewed]) =>
        active && setState({ status: "ready", invitations, drafts, viewed }),
      (error: unknown) =>
        active &&
        setState({
          status: "failed",
          message:
            error instanceof InvitationApiError && error.status !== 404
              ? error.message
              : "Your dashboard couldn’t be loaded. Please try again.",
        }),
    );
    return () => {
      active = false;
    };
  }, [status, attempt]);

  if (status === "loading" || (status === "signed-in" && state.status === "loading")) {
    return (
      <p role="status" className="text-muted-foreground">
        Loading your dashboard…
      </p>
    );
  }

  // No account yet: one starts by itself with the first thing this visitor saves.
  if (status !== "signed-in") {
    return (
      <Panel title="Nothing here yet">
        <Text>
          Pick a design and start filling it in. Your drafts and invitations are kept here, in this
          browser{signInEnabled ? ", or in your account once you sign in." : "."}
        </Text>
        <Text size="sm" tone="muted">
          Already made an invitation? Open it with the private edit link you saved.
        </Text>
        <div className="flex flex-wrap gap-3">
          <Button href={routes.invitations} shape="pill">
            Browse designs
          </Button>
          {signInEnabled && (
            <Button href={signInHref(routes.dashboard)} shape="pill" variant="outline">
              Sign in
            </Button>
          )}
        </div>
      </Panel>
    );
  }

  if (state.status !== "ready") {
    return (
      <Panel title="Something went wrong">
        <Text role="alert">{state.status === "failed" && state.message}</Text>
        <Button
          type="button"
          variant="outline"
          shape="pill"
          onClick={() => {
            setState({ status: "loading" });
            setAttempt((value) => value + 1);
          }}
        >
          Try again
        </Button>
      </Panel>
    );
  }

  const { invitations, drafts } = state;
  const viewed = state.viewed.filter(dashboardDesign);

  async function removeDraft(templateId: string) {
    await deleteDraft(templateId);
    setState((current) =>
      current.status === "ready"
        ? { ...current, drafts: current.drafts.filter((draft) => draft.templateId !== templateId) }
        : current,
    );
  }

  const overview = tab === "overview";
  const rows = "grid gap-3 lg:grid-cols-2";
  const seeAll = (id: TabId, total: number, shown: number) =>
    overview &&
    total > shown && (
      <Button type="button" size="sm" variant="ghost" onClick={() => selectTab(id)}>
        See all {total}
      </Button>
    );
  const browse = (
    <Button href={routes.invitations} shape="pill">
      Browse designs
    </Button>
  );

  const draftList = overview ? drafts.slice(0, overviewRows) : drafts;
  const draftsGroup = (
    <Group
      id="dashboard-drafts"
      title={overview ? "Continue where you left off" : "Drafts"}
      note="Continue editing a design or reopen a film to export it again."
      action={seeAll("drafts", drafts.length, overviewRows)}
    >
      {drafts.length > 0 ? (
        <ul className={rows}>
          {draftList.map((draft) => (
            <DraftRow
              key={draft.templateId}
              draft={draft}
              onDelete={() => removeDraft(draft.templateId)}
            />
          ))}
        </ul>
      ) : (
        <Panel title="No drafts">
          <Text>Start filling in a design and it is saved here as you type.</Text>
          {browse}
        </Panel>
      )}
    </Group>
  );

  const invitationList = overview ? invitations.slice(0, overviewRows) : invitations;
  const invitationsGroup = (
    <Group
      id="dashboard-invitations"
      title="Your invitations"
      note="Edit an invitation, manage its guests or share its link again."
      action={seeAll("invitations", invitations.length, overviewRows)}
    >
      {invitations.length > 0 ? (
        <ul className={rows}>
          {invitationList.map((invitation) => (
            <InvitationRow key={invitation.id} invitation={invitation} />
          ))}
        </ul>
      ) : (
        <Panel title="No invitations yet">
          <Text>
            {drafts.length > 0
              ? "Finish a draft and create its guest link. It will appear here."
              : "Pick a design and create a guest link. It will appear here."}
          </Text>
          {browse}
        </Panel>
      )}
      <Text size="sm" tone="muted">
        Made one without signing in? Open it with the private edit link you saved when you created
        it.
      </Text>
    </Group>
  );

  const viewedList = overview ? viewed.slice(0, overviewDesigns) : viewed;
  const viewedGroup = (
    <Group
      id="dashboard-viewed"
      title="Recently viewed"
      note="Designs you opened, the latest first."
      action={seeAll("viewed", viewed.length, overviewDesigns)}
    >
      {viewed.length > 0 ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4">
          {viewedList.map((view) => (
            <ViewedCard key={view.templateId} view={view} />
          ))}
        </ul>
      ) : (
        <Panel title="Nothing viewed yet">
          <Text>Designs whose sample you open are kept here, so you can find them again.</Text>
          {browse}
        </Panel>
      )}
    </Group>
  );

  return (
    <div className="grid gap-8">
      {user.type === "ANONYMOUS" ? (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg border border-border bg-surface-subtle p-4">
          <Text size="sm" className="min-w-0 flex-1 basis-64">
            <strong className="font-bold">Saved in this browser only.</strong>{" "}
            {signInEnabled
              ? "Sign in to keep your drafts and invitations on all your devices."
              : "Clearing your browser data empties this list. An invitation still opens with its private edit link."}
          </Text>
          {signInEnabled && (
            <Button href={signInHref(routes.dashboard)} size="sm" shape="pill">
              Sign in
            </Button>
          )}
        </div>
      ) : (
        user.name && (
          <Text tone="muted" className="-mt-3">
            Signed in as {user.name}.
          </Text>
        )
      )}

      <Tabs
        tab={tab}
        onSelect={selectTab}
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "drafts", label: "Drafts", count: drafts.length },
          { id: "invitations", label: "Invitations", count: invitations.length },
          { id: "viewed", label: "Viewed", count: viewed.length },
        ]}
      />

      <div
        id="dashboard-panel"
        role="tabpanel"
        aria-labelledby={"dashboard-tab-" + tab}
        className="grid gap-10"
      >
        {overview && (
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <StatButton
              icon={<FilePen />}
              value={drafts.length}
              label="Drafts"
              onClick={() => selectTab("drafts")}
            />
            <StatButton
              icon={<MailCheck />}
              value={invitations.length}
              label="Invitations"
              onClick={() => selectTab("invitations")}
            />
            <StatButton
              icon={<Eye />}
              value={viewed.length}
              label="Viewed"
              onClick={() => selectTab("viewed")}
            />
          </div>
        )}
        {(tab === "drafts" || (overview && drafts.length > 0)) && draftsGroup}
        {(overview || tab === "invitations") && invitationsGroup}
        {(tab === "viewed" || (overview && viewed.length > 0)) && viewedGroup}
      </div>
    </div>
  );
}
