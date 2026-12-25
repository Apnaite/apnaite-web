"use client";

import { track, type TemplateAction } from "@/lib/analytics";
import {
  ArrowUpRight,
  Bookmark,
  Eye,
  FilePen,
  Heart,
  MailCheck,
  PenLine,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { Link } from "@/components/ui/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";

import { Button, Heading, IconTile, Text } from "@/components/ui";
import { signInEnabled } from "@/config/features";
import { routes } from "@/config/routes";
import { useAuth } from "@/features/auth/auth-provider";
import { signInHref } from "@/features/auth/return-to";
import { art, films } from "@/features/films/story";
import { buildLanes } from "@/features/invitations/collection/content";
import { useShortlist } from "@/features/invitations/collection/use-shortlist";
import { useTemplateLikes } from "@/features/invitations/collection/use-template-likes";
import { CardCover } from "@/features/invitations/two-page/cover";
import type { CatalogueTemplate } from "@/features/templates/catalogue";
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

const tabIds = ["overview", "drafts", "invitations", "liked", "saved", "viewed"] as const;
type TabId = (typeof tabIds)[number];

/** How many of each kind the overview shows before "See all". */
const overviewRows = 2;
const overviewDesigns = 4;
const designLabels = {
  video: "Video invitation",
  paper: "Two-page card",
  animated: "Animated invitation",
};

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

  // Keep the selected tab visible even with larger browser text.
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
    <div className="-mx-4 [scrollbar-width:none] overflow-x-auto px-4">
      <div
        ref={list}
        role="tablist"
        aria-label="Dashboard"
        onKeyDown={move}
        className="grid grid-cols-[1fr_1fr_1.25fr] gap-0.5 rounded-3xl border border-border bg-surface p-1 shadow-card min-[480px]:flex min-[480px]:rounded-full md:w-max md:gap-1"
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
                "inline-flex h-10 grow items-center justify-center gap-1 rounded-full px-1 text-xs font-bold whitespace-nowrap transition-colors sm:px-2 sm:text-sm md:gap-2 md:px-4",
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
  value: number | undefined;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-surface p-2 text-left shadow-card transition-colors hover:border-border-strong max-[400px]:gap-1 max-md:col-span-2 max-md:justify-center sm:p-3 lg:gap-4 lg:p-4 max-md:[&:nth-child(-n+2)]:col-span-3"
    >
      <IconTile
        size="lg"
        aria-hidden
        className="max-[400px]:size-6 max-lg:size-8 max-lg:[&_svg]:size-4"
      >
        {icon}
      </IconTile>
      <span className="grid min-w-0">
        <span className="text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
          {value ?? "—"}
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

/** Editor URLs use slugs. Previews open the template reel by catalogue UUID. */
function dashboardDesign({ templateId, templateSlug: slug, templateTitle: title }: TemplateRef) {
  const sample = routes.templateReel(templateId, "dashboard_viewed");
  const film = films.find((item) => item.slug === slug);
  if (film) {
    const editor = "/invitations/videos?film=" + encodeURIComponent(film.slug);
    return { slug, kind: "video" as const, title, image: art(film, 1), editor, sample };
  }
  const entry = findDesign(slug);
  return (
    entry && {
      title,
      slug,
      kind: entry.kind === "card" ? ("paper" as const) : ("animated" as const),
      image: previewImage(entry),
      editor: routes.customizeInvitation(slug),
      sample,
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

function DesignCard({
  analytics,
  title,
  editor,
  sample,
  cover,
  note,
  action,
}: {
  analytics: TemplateAction;
  title: string;
  editor: string;
  sample: string;
  cover: string | ReactElement;
  note: string;
  action?: ReactNode;
}) {
  return (
    <li className="grid min-w-0 content-start gap-2">
      <div className="relative">
        <Link
          href={sample}
          prefetch={false}
          aria-label={"Preview " + title}
          className="relative grid aspect-[3/4] items-center overflow-hidden rounded-lg border border-border bg-surface-subtle"
        >
          {typeof cover === "string" ? (
            <Image
              src={cover}
              alt=""
              fill
              sizes="(min-width: 768px) 245px, (min-width: 640px) 30vw, 45vw"
              className="object-cover transition-transform duration-300 hover:scale-[1.03]"
            />
          ) : (
            cover
          )}
        </Link>
        {action}
      </div>
      <div className="min-w-0">
        <Link
          href={sample}
          prefetch={false}
          className="block truncate text-sm font-bold text-foreground"
        >
          {title}
        </Link>
        <Text size="sm" tone="muted">
          {note}
        </Text>
      </div>
      <Button
        onClick={() => track("Clicked Use", analytics)}
        href={editor}
        size="sm"
        variant="outline"
        className="justify-self-start max-[360px]:gap-1 max-sm:px-2"
      >
        Use this design <ArrowUpRight aria-hidden />
      </Button>
    </li>
  );
}

export function Dashboard({ templates }: { templates: CatalogueTemplate[] | null }) {
  const router = useRouter();
  const likes = useTemplateLikes();
  const items = useMemo(
    () => buildLanes(templates ?? []).flatMap((lane) => lane.items),
    [templates],
  );
  const shortlist = useShortlist(items);
  const byId = useMemo(() => new Map(items.map((item) => [item.templateId, item])), [items]);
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
          Save a design, like a preview or start an invitation. You’ll find them here in this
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
  const viewed = state.viewed.flatMap((view) => {
    const entry = dashboardDesign(view);
    return entry ? [{ ...entry, templateId: view.templateId, viewedAt: view.viewedAt }] : [];
  });
  // Preserve each API's newest-first order and skip designs without an enabled renderer.
  function collection(ids: string[], loading: boolean, error?: string) {
    const designs = ids.flatMap((id) => byId.get(id) ?? []);
    const catalogueError = !templates && ids.length > 0;
    const message = catalogueError ? "Couldn’t load the designs." : error;
    const count = loading || (message && !designs.length) ? undefined : designs.length;
    return { designs, loading, message, count, catalogueError };
  }
  const liked = collection(likes.liked, likes.loading, likes.error);
  const saved = collection(
    shortlist.saved,
    shortlist.loading,
    shortlist.failed ? "Couldn’t load your saved designs." : undefined,
  );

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

  const designGrid = "grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4";
  function designGroup(id: "liked" | "saved") {
    const isSaved = id === "saved";
    const { designs, loading, message, catalogueError } = isSaved ? saved : liked;
    if (tab !== id && !(overview && (designs.length || message))) return null;
    const visible = overview ? designs.slice(0, overviewDesigns) : designs;
    const retry = isSaved ? shortlist.retry : likes.retry;
    const Icon = isSaved ? Bookmark : Heart;

    return (
      <Group
        id={"dashboard-" + id}
        title={isSaved ? "Saved designs" : "Liked designs"}
        note={
          isSaved ? "Your shortlist, most recent first." : "Your most recent likes appear first."
        }
        action={seeAll(id, designs.length, overviewDesigns)}
      >
        {message && (
          <div role="alert" className="flex items-center gap-3">
            <Text size="sm">{message}</Text>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={catalogueError ? () => router.refresh() : retry}
            >
              Try again
            </Button>
          </div>
        )}
        {isSaved && shortlist.writeError && (
          <Text role="alert" size="sm">
            Couldn’t remove that design. Tap its bookmark to try again.
          </Text>
        )}
        {loading && (
          <Text role="status" tone="muted">
            Loading {id} designs…
          </Text>
        )}
        {visible.length > 0 && (
          <ul className={designGrid}>
            {visible.map(({ templateId, title, kind, design }) => (
              <DesignCard
                key={templateId}
                analytics={{
                  source: isSaved ? "dashboard_saved" : "dashboard_liked",
                  template_id: templateId,
                  template_slug: design.id,
                  template_name: title,
                  template_type: kind,
                }}
                title={title}
                editor={design.editor}
                sample={routes.templateReel(
                  templateId,
                  isSaved ? "dashboard_saved" : "dashboard_liked",
                )}
                note={designLabels[kind]}
                cover={
                  kind === "paper" ? (
                    <CardCover design={design} details={design.sample} titleAs="span" thumbnail />
                  ) : (
                    design.poster
                  )
                }
                action={
                  <button
                    type="button"
                    aria-label={
                      isSaved ? "Remove " + title + " from saved designs" : "Unlike " + title
                    }
                    title={"Remove from " + id + " designs"}
                    disabled={isSaved && shortlist.saving.includes(templateId)}
                    onClick={() =>
                      isSaved ? shortlist.toggle(templateId) : likes.toggle(templateId)
                    }
                    className={cn(
                      "absolute top-2 right-2 grid size-10 place-items-center rounded-full bg-surface shadow-card transition-transform enabled:hover:scale-105 disabled:opacity-60",
                      isSaved ? "text-primary" : "text-danger",
                    )}
                  >
                    <Icon aria-hidden size={20} fill="currentColor" />
                  </button>
                }
              />
            ))}
          </ul>
        )}
        {!loading && !message && !designs.length && (
          <Panel title={isSaved ? "No saved designs yet" : "No likes yet"}>
            <Text>
              {isSaved
                ? "Tap Save on a preview or add a design to your shortlist to find it here."
                : "Tap the heart or double-tap a preview to find it here."}
            </Text>
            <Button href={routes.catalogue("dashboard")} shape="pill">
              Browse designs
            </Button>
          </Panel>
        )}
      </Group>
    );
  }

  const viewedList = overview ? viewed.slice(0, overviewDesigns) : viewed;
  const viewedGroup = (
    <Group
      id="dashboard-viewed"
      title="Recently viewed"
      note="Designs you opened, the latest first."
      action={seeAll("viewed", viewed.length, overviewDesigns)}
    >
      {viewed.length > 0 ? (
        <ul className={designGrid}>
          {viewedList.map((view) => (
            <DesignCard
              key={view.templateId}
              analytics={{
                source: "dashboard_viewed",
                template_id: view.templateId,
                template_slug: view.slug,
                template_name: view.title,
                template_type: view.kind,
              }}
              title={view.title}
              editor={view.editor}
              sample={view.sample}
              note={"Seen " + ago(view.viewedAt)}
              cover={view.image}
            />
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
              ? "Sign in to access your designs, drafts and invitations on all your devices."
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
          { id: "liked", label: "Liked", count: liked.count },
          { id: "saved", label: "Saved", count: saved.count },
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
          <div className="grid grid-cols-6 gap-2 md:grid-cols-5 lg:gap-4">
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
              icon={<Heart />}
              value={liked.count}
              label="Liked"
              onClick={() => selectTab("liked")}
            />
            <StatButton
              icon={<Bookmark />}
              value={saved.count}
              label="Saved"
              onClick={() => selectTab("saved")}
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
        {designGroup("liked")}
        {designGroup("saved")}
        {(overview || tab === "invitations") && invitationsGroup}
        {(tab === "viewed" || (overview && viewed.length > 0)) && viewedGroup}
      </div>
    </div>
  );
}
