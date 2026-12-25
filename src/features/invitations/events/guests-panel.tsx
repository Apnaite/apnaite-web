"use client";

import { track } from "@/lib/analytics";
import { Link2, MessageCircle, Plus, RefreshCw, Search, Trash2, UserPlus } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";

import {
  Badge,
  Button,
  Checkbox,
  Field,
  Heading,
  Input,
  NumberStepper,
  Select,
  Text,
  Textarea,
} from "@/components/ui";
import { routes } from "@/config/routes";

import { guestListApi, InvitationApiError, type GuestListApi } from "./api";
import type {
  Audience,
  FunctionOverride,
  Guest,
  GuestGroup,
  GuestInput,
  GuestList,
  GuestListFunction,
} from "./types";

type Props = { eventId: string; manageToken: string; title: string };

function errorMessage(error: unknown) {
  return error instanceof InvitationApiError
    ? error.message
    : "Something went wrong. Please try again.";
}

function guestUrl(linkToken: string) {
  return window.location.origin + routes.guestInvitation(linkToken);
}

const dayFormat = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

function when(item: GuestListFunction) {
  return [item.date && dayFormat.format(new Date(item.date + "T00:00:00Z")), item.startTime]
    .filter(Boolean)
    .join(", ");
}

/**
 * "Riya Sharma, 98765 43210" → name and phone. Also takes a tab or " - " between them, or a
 * name alone. Returns null for blank lines.
 */
export function parseGuestLine(line: string): GuestInput | null {
  const text = line.trim();
  if (!text) return null;
  const match = /^(.*?)[\s,;:\t-]*(\+?\d[\d\s().-]{6,}\d)$/.exec(text);
  const name = (match ? match[1] : text).replace(/[\s,;:\t-]+$/, "").trim();
  if (!name) return null;
  return { name, ...(match ? { phone: match[2] } : {}) };
}

function useGuestList(api: GuestListApi) {
  const [list, setList] = useState<GuestList | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    try {
      setList(await api.list());
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }, [api]);

  useEffect(() => {
    let active = true;
    api.list().then(
      (result) => active && setList(result),
      (cause: unknown) => active && setError(errorMessage(cause)),
    );
    return () => {
      active = false;
    };
  }, [api]);

  /** Runs a change, then reloads the list. Returns false when it failed. */
  const run = useCallback(
    async <T,>(action: () => Promise<T>): Promise<T | false> => {
      setBusy(true);
      setError("");
      try {
        const result = await action();
        await reload();
        return result;
      } catch (cause) {
        setError(errorMessage(cause));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [reload],
  );

  return { list, error, busy, run };
}

function Section({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="grid gap-1">
        <Heading as="h2" size="sm">
          {title}
        </Heading>
        <Text size="sm" className="text-muted-foreground">
          {hint}
        </Text>
      </div>
      {children}
    </section>
  );
}

function CopyLinkButton({ linkToken, label = "Copy link" }: { linkToken: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(guestUrl(linkToken));
      track("Copied Guest Link", { source: "guest_list" });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", guestUrl(linkToken));
    }
  }
  return (
    <Button type="button" variant="outline" size="sm" onClick={copy}>
      <Link2 aria-hidden /> {copied ? "Copied" : label}
    </Button>
  );
}

function FunctionNames({ ids, functions }: { ids: string[]; functions: GuestListFunction[] }) {
  if (ids.length === 0) {
    return <span className="text-warning">No functions yet</span>;
  }
  const names = new Map(functions.map(({ id, name }) => [id, name]));
  return <>{ids.map((id) => names.get(id)).join(" · ")}</>;
}

/** Checkboxes for the functions only some guests see. */
function RestrictedFunctionChoices({
  functions,
  selected,
  onChange,
}: {
  functions: GuestListFunction[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const restricted = functions.filter(({ audience }) => audience === "RESTRICTED");
  if (restricted.length === 0) {
    return (
      <Text size="sm" className="text-muted-foreground">
        Every function is open to all guests. Set one to “Only chosen guests” above to pick who sees
        it.
      </Text>
    );
  }
  return (
    <fieldset className="grid gap-0 sm:grid-cols-2">
      <legend className="mb-1 text-sm font-semibold">Also invited to</legend>
      {restricted.map((item) => (
        <Checkbox
          key={item.id}
          label={item.name}
          checked={selected.includes(item.id)}
          onChange={(event) =>
            onChange(
              event.currentTarget.checked
                ? [...selected, item.id]
                : selected.filter((id) => id !== item.id),
            )
          }
        />
      ))}
    </fieldset>
  );
}

// ------------------------------------------------------------------ functions

function FunctionsSection({
  list,
  run,
  api,
}: {
  list: GuestList;
  run: ReturnType<typeof useGuestList>["run"];
  api: GuestListApi;
}) {
  return (
    <Section
      title="Who sees each function"
      hint="Functions for everyone show on every link. The others show only to the groups and guests you choose."
    >
      <ul className="grid gap-3">
        {list.functions.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">{item.name}</p>
              <p className="text-xs text-muted-foreground">{when(item)}</p>
            </div>
            <Select
              aria-label={`Who sees ${item.name}`}
              value={item.audience}
              onChange={(event) => {
                const audience = event.currentTarget.value as Audience;
                void run(() => api.setAudience(item.id, audience));
              }}
              className="w-56"
            >
              <option value="ALL_INVITEES">Everyone invited</option>
              <option value="RESTRICTED">Only chosen guests</option>
            </Select>
          </li>
        ))}
      </ul>
    </Section>
  );
}

// ------------------------------------------------------------------ groups

function GroupRow({
  group,
  list,
  run,
  api,
}: {
  group: GuestGroup;
  list: GuestList;
  run: ReturnType<typeof useGuestList>["run"];
  api: GuestListApi;
}) {
  const [confirming, setConfirming] = useState(false);
  return (
    <li className="grid gap-3 rounded-lg border border-border p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold">
          {group.name}{" "}
          <span className="text-sm font-normal text-muted-foreground">
            · {group.guestCount} {group.guestCount === 1 ? "guest" : "guests"}
          </span>
        </p>
        <p className="text-xs text-muted-foreground">
          Sees: <FunctionNames ids={group.seesFunctionIds} functions={list.functions} />
        </p>
      </div>
      <RestrictedFunctionChoices
        functions={list.functions}
        selected={group.functionIds}
        onChange={(functionIds) => run(() => api.updateGroup(group.id, { functionIds }))}
      />
      <div className="flex flex-wrap gap-2">
        {group.linkToken && <CopyLinkButton linkToken={group.linkToken} label="Copy group link" />}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => run(() => api.newGroupLink(group.id))}
        >
          <RefreshCw aria-hidden /> New link
        </Button>
        {confirming ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-danger"
              onClick={() => run(() => api.deleteGroup(group.id))}
            >
              Delete group
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setConfirming(false)}>
              Keep it
            </Button>
          </>
        ) : (
          <Button type="button" variant="ghost" size="sm" onClick={() => setConfirming(true)}>
            <Trash2 aria-hidden /> Delete
          </Button>
        )}
      </div>
      {confirming && (
        <Text size="sm" className="text-muted-foreground">
          Its guests stay on your list but stop seeing this group’s functions, and the group link
          stops working.
        </Text>
      )}
    </li>
  );
}

function GroupsSection(props: {
  list: GuestList;
  run: ReturnType<typeof useGuestList>["run"];
  api: GuestListApi;
}) {
  const { list, run, api } = props;
  const [name, setName] = useState("");
  const [functionIds, setFunctionIds] = useState<string[]>([]);

  async function add(event: FormEvent) {
    event.preventDefault();
    const done = await run(() => api.createGroup({ name, functionIds }));
    if (done) {
      setName("");
      setFunctionIds([]);
    }
  }

  return (
    <Section
      title="Groups and links"
      hint="Make groups like “Close friends” or “Far relatives” and choose their functions. Each guest gets a personal link; a group link is for sharing in a WhatsApp group."
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface-subtle p-4">
        <div>
          <p className="font-semibold">Link for everyone</p>
          <p className="text-xs text-muted-foreground">
            Sees: <FunctionNames ids={list.openLink.seesFunctionIds} functions={list.functions} />
          </p>
        </div>
        {list.openLink.linkToken && <CopyLinkButton linkToken={list.openLink.linkToken} />}
      </div>

      {list.groups.length > 0 && (
        <ul className="grid gap-3">
          {list.groups.map((group) => (
            <GroupRow key={group.id} group={group} {...props} />
          ))}
        </ul>
      )}

      <form onSubmit={add} className="grid gap-3 rounded-lg border border-dashed border-border p-4">
        <Field label="New group">
          <Input
            value={name}
            onChange={(event) => setName(event.currentTarget.value)}
            placeholder="Close friends"
            maxLength={60}
            required
          />
        </Field>
        <RestrictedFunctionChoices
          functions={list.functions}
          selected={functionIds}
          onChange={setFunctionIds}
        />
        <Button type="submit" variant="outline" className="justify-self-start">
          <Plus aria-hidden /> Add group
        </Button>
      </form>
    </Section>
  );
}

// ------------------------------------------------------------------ guests

function GroupChoices({
  groups,
  selected,
  onChange,
}: {
  groups: GuestGroup[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  if (groups.length === 0) return null;
  return (
    <fieldset className="flex flex-wrap gap-x-5">
      <legend className="mb-1 text-sm font-semibold">Groups</legend>
      {groups.map((group) => (
        <Checkbox
          key={group.id}
          label={group.name}
          checked={selected.includes(group.id)}
          onChange={(event) =>
            onChange(
              event.currentTarget.checked
                ? [...selected, group.id]
                : selected.filter((id) => id !== group.id),
            )
          }
        />
      ))}
    </fieldset>
  );
}

function AddGuests({
  list,
  run,
  api,
}: {
  list: GuestList;
  run: ReturnType<typeof useGuestList>["run"];
  api: GuestListApi;
}) {
  const [text, setText] = useState("");
  const [groupIds, setGroupIds] = useState<string[]>([]);
  const [report, setReport] = useState("");
  const guests = text
    .split("\n")
    .map(parseGuestLine)
    .filter((guest) => guest !== null);

  async function add(event: FormEvent) {
    event.preventDefault();
    setReport("");
    const result = await run(() =>
      api.createGuests(guests.map((guest) => ({ ...guest, groupIds }))),
    );
    if (!result) return;
    setText("");
    const skipped = result.skipped.map(
      ({ name, existingGuest }) => `${name} (same number as ${existingGuest})`,
    );
    setReport(
      `Added ${result.created.length} ${result.created.length === 1 ? "guest" : "guests"}.` +
        (skipped.length ? ` Already on your list: ${skipped.join(", ")}.` : ""),
    );
  }

  return (
    <form onSubmit={add} className="grid gap-3 rounded-lg border border-dashed border-border p-4">
      <Field
        label="Add guests"
        hint="One guest per line: a name, then a mobile number if you have one. Paste a whole list at once."
      >
        <Textarea
          value={text}
          onChange={(event) => setText(event.currentTarget.value)}
          rows={4}
          placeholder={"Verma family, 98765 43210\nRiya Sharma, +91 98111 22233\nKamla Aunty"}
        />
      </Field>
      <GroupChoices groups={list.groups} selected={groupIds} onChange={setGroupIds} />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={guests.length === 0}>
          <UserPlus aria-hidden />
          {guests.length > 1 ? `Add ${guests.length} guests` : "Add guest"}
        </Button>
        <p role="status" className="text-sm text-success empty:hidden">
          {report}
        </p>
      </div>
    </form>
  );
}

type Choice = "group" | FunctionOverride["access"];

function EditGuest({
  guest,
  list,
  onSave,
  onCancel,
}: {
  guest: Guest;
  list: GuestList;
  onSave: (input: GuestInput) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState({
    name: guest.name,
    salutation: guest.salutation ?? "",
    phone: guest.phone ?? "",
    maxAdults: guest.maxAdults,
    maxChildren: guest.maxChildren,
    notes: guest.notes ?? "",
    groupIds: guest.groupIds,
  });
  const [choices, setChoices] = useState<Record<string, Choice>>(() =>
    Object.fromEntries(guest.overrides.map(({ functionId, access }) => [functionId, access])),
  );
  const set = (fields: Partial<typeof draft>) => setDraft((current) => ({ ...current, ...fields }));

  function save(event: FormEvent) {
    event.preventDefault();
    onSave({
      ...draft,
      salutation: draft.salutation || null,
      phone: draft.phone || null,
      notes: draft.notes || null,
      overrides: Object.entries(choices).flatMap(([functionId, access]) =>
        access === "group" ? [] : [{ functionId, access }],
      ),
    });
  }

  return (
    <form onSubmit={save} className="grid gap-4 border-t border-border pt-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name">
          <Input
            value={draft.name}
            onChange={(event) => set({ name: event.currentTarget.value })}
            maxLength={85}
            required
          />
        </Field>
        <Field label="Mobile number">
          <Input
            value={draft.phone}
            onChange={(event) => set({ phone: event.currentTarget.value })}
            inputMode="tel"
            placeholder="98765 43210"
          />
        </Field>
        <Field label="Greeting on their invitation" hint="For example “Dear Verma ji & family”.">
          <Input
            value={draft.salutation}
            onChange={(event) => set({ salutation: event.currentTarget.value })}
            maxLength={120}
            placeholder={draft.name}
          />
        </Field>
        <Field label="Notes" hint="Only you see these.">
          <Input
            value={draft.notes}
            onChange={(event) => set({ notes: event.currentTarget.value })}
            maxLength={500}
          />
        </Field>
        <Field label="Adults">
          <NumberStepper
            value={draft.maxAdults}
            min={1}
            max={20}
            onValueChange={(maxAdults) => set({ maxAdults })}
          />
        </Field>
        <Field label="Children">
          <NumberStepper
            value={draft.maxChildren}
            min={0}
            max={20}
            onValueChange={(maxChildren) => set({ maxChildren })}
          />
        </Field>
      </div>
      <GroupChoices
        groups={list.groups}
        selected={draft.groupIds}
        onChange={(groupIds) => set({ groupIds })}
      />
      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-semibold">Functions for this guest</legend>
        {list.functions.map((item) => (
          <div key={item.id} className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm">{item.name}</span>
            <Select
              aria-label={`${item.name} for ${guest.name}`}
              value={choices[item.id] ?? "group"}
              onChange={(event) => {
                // Read the value now: React clears currentTarget before the updater runs.
                const choice = event.currentTarget.value as Choice;
                setChoices((current) => ({ ...current, [item.id]: choice }));
              }}
              className="w-56"
            >
              <option value="group">
                {item.audience === "ALL_INVITEES" ? "Invited (everyone is)" : "As their groups"}
              </option>
              <option value="ALLOW">Invited</option>
              <option value="DENY">Not invited</option>
            </Select>
          </div>
        ))}
      </fieldset>
      <div className="flex gap-2">
        <Button type="submit">Save guest</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Status({ guest }: { guest: Guest }) {
  if (guest.openCount > 0) return <Badge variant="success">Opened</Badge>;
  if (guest.lastSentAt) return <Badge variant="primary">Sent</Badge>;
  return <Badge variant="outline">Not sent</Badge>;
}

function GuestRow({
  guest,
  list,
  title,
  run,
  api,
}: {
  guest: Guest;
  list: GuestList;
  title: string;
  run: ReturnType<typeof useGuestList>["run"];
  api: GuestListApi;
}) {
  const [mode, setMode] = useState<"view" | "edit" | "remove">("view");
  const groupNames = new Map(list.groups.map(({ id, name }) => [id, name]));
  const link = guest.linkToken && guestUrl(guest.linkToken);
  const message = `${guest.salutation ?? guest.name}, you’re invited to ${title}!\n${link}`;
  const whatsapp =
    "https://wa.me/" +
    (guest.phone ? guest.phone.replace(/\D/g, "") : "") +
    "?text=" +
    encodeURIComponent(message);

  return (
    <li className="grid gap-3 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            {guest.name} <Status guest={guest} />
          </p>
          <p className="text-xs text-muted-foreground">
            {[
              guest.phone,
              `${guest.maxAdults} adults`,
              guest.maxChildren ? `${guest.maxChildren} children` : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p className="text-xs text-muted-foreground">
            Sees: <FunctionNames ids={guest.seesFunctionIds} functions={list.functions} />
          </p>
          {guest.groupIds.length > 0 && (
            <p className="flex flex-wrap gap-1">
              {guest.groupIds.map((id) => (
                <Badge key={id} variant="primary" size="sm">
                  {groupNames.get(id)}
                </Badge>
              ))}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {link && (
            <Button
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
              onClick={() => {
                track("Started WhatsApp Share", { source: "guest_list" });
                void run(() => api.markSent(guest.id));
              }}
            >
              <MessageCircle aria-hidden /> Send on WhatsApp
            </Button>
          )}
          {guest.linkToken && <CopyLinkButton linkToken={guest.linkToken} />}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setMode(mode === "edit" ? "view" : "edit")}
          >
            Edit
          </Button>
        </div>
      </div>

      {mode === "edit" && (
        <>
          <EditGuest
            guest={guest}
            list={list}
            onCancel={() => setMode("view")}
            onSave={async (input) => {
              if ((await run(() => api.updateGuest(guest.id, input))) !== false) setMode("view");
            }}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => run(() => api.newGuestLink(guest.id))}
            >
              <RefreshCw aria-hidden /> New link (old one stops working)
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setMode("remove")}>
              <Trash2 aria-hidden /> Remove guest
            </Button>
          </div>
        </>
      )}
      {mode === "remove" && (
        <div className="flex flex-wrap items-center gap-2">
          <Text size="sm">Remove {guest.name}? Their link stops working.</Text>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-danger"
            onClick={() => run(() => api.deleteGuest(guest.id))}
          >
            Remove
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setMode("view")}>
            Keep
          </Button>
        </div>
      )}
    </li>
  );
}

function GuestsSection(props: {
  list: GuestList;
  title: string;
  run: ReturnType<typeof useGuestList>["run"];
  api: GuestListApi;
}) {
  const { list } = props;
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = needle
    ? list.guests.filter(
        (guest) =>
          guest.name.toLowerCase().includes(needle) ||
          (guest.phone ?? "").includes(needle.replace(/\D/g, "") || "\u0000"),
      )
    : list.guests;
  const opened = list.guests.filter(({ openCount }) => openCount > 0).length;
  const sent = list.guests.filter(({ lastSentAt }) => lastSentAt).length;

  return (
    <Section
      title={`Guests (${list.guests.length})`}
      hint={`${sent} sent · ${opened} opened. Each guest has a personal link that shows only their functions.`}
    >
      <AddGuests {...props} />
      {list.guests.length > 5 && (
        <label className="relative block">
          <span className="sr-only">Search guests</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Search by name or number"
            className="pl-9"
          />
        </label>
      )}
      {shown.length > 0 ? (
        <ul className="divide-y divide-border">
          {shown.map((guest) => (
            <GuestRow key={guest.id} guest={guest} {...props} />
          ))}
        </ul>
      ) : (
        <Text size="sm" className="text-muted-foreground">
          {needle ? "No guest matches." : "No guests yet."}
        </Text>
      )}
    </Section>
  );
}

/** The host's guest list: who sees which function, groups, guests and their links. */
export function GuestsPanel({ eventId, manageToken, title }: Props) {
  const api = useMemo(() => guestListApi(eventId, manageToken), [eventId, manageToken]);
  const { list, error, busy, run } = useGuestList(api);

  return (
    <main
      id="main"
      aria-labelledby="guests-title"
      aria-busy={busy}
      className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-8 sm:px-6"
    >
      <Heading as="h1" size="md" id="guests-title">
        Guests &amp; links
      </Heading>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
      {list ? (
        <>
          <FunctionsSection list={list} run={run} api={api} />
          <GroupsSection list={list} run={run} api={api} />
          <GuestsSection list={list} title={title} run={run} api={api} />
        </>
      ) : (
        !error && <Text className="text-muted-foreground">Loading your guest list…</Text>
      )}
    </main>
  );
}
