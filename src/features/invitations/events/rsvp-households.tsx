import { ChevronDown, MessageCircle, Search } from "lucide-react";
import { useState } from "react";

import { Badge, Button, Input, Select } from "@/components/ui";
import { routes } from "@/config/routes";
import { attendanceFor, functionTime, householdStatus, type RsvpFilter } from "./rsvp-summary";
import type { GuestListFunction, RsvpDashboard, RsvpHousehold } from "./types";
import s from "./rsvp.module.css";

const labels = {
  all: "All",
  attending: "Attending",
  declined: "Declined",
  pending: "Pending",
};
const badge = { attending: "success", declined: "outline", pending: "warning" } as const;
const links = { PERSONAL: "Personal link", GROUP: "Group link", OPEN: "Open link" };
type Status = ReturnType<typeof householdStatus>;
const time = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

function reminderUrl(row: RsvpHousehold, title: string, selected?: GuestListFunction) {
  const link = window.location.origin + routes.guestInvitation(row.linkToken!);
  const occasion = selected ? selected.name + " at " + title : title;
  const message =
    "Hi " +
    row.name +
    "! Will you be joining us for " +
    occasion +
    "? Please RSVP using your personal invitation.\n" +
    link;
  return (
    "https://wa.me/" +
    (row.phone?.replace(/\D/g, "") ?? "") +
    "?text=" +
    encodeURIComponent(message)
  );
}

function Household({
  row,
  title,
  status,
  functions,
  selected,
}: {
  row: RsvpHousehold;
  title: string;
  status: Status;
  functions: GuestListFunction[];
  selected?: GuestListFunction;
}) {
  const [open, setOpen] = useState(false);
  const { name, reply } = row;
  const initials = name
    .trim()
    .split(/\s+/)
    .filter((part) => part !== "&")
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toUpperCase();
  const visible = functions.filter((item) => row.seesFunctionIds.includes(item.id));
  const answer = selected && reply?.answers.find((entry) => entry.functionId === selected.id);
  const attending = visible.filter((item) => attendanceFor(row, item.id) === "attending").length;
  const guests = answer && answer.adults + answer.children;
  const detail =
    !reply || (selected && !answer)
      ? "Awaiting reply"
      : selected
        ? guests + (guests === 1 ? " guest" : " guests")
        : attending + " of " + visible.length + (visible.length === 1 ? " function" : " functions");
  const remind =
    status === "pending" && row.kind === "PERSONAL" && row.linkToken && visible.length > 0;

  return (
    <li>
      <div className={s.row}>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={s.person}
        >
          <span className={s.avatar} aria-hidden>
            {initials}
          </span>
          <span className={s.identity}>
            <b>{name}</b>
            <small>
              {links[row.kind]}
              {reply ? " · " + time.format(new Date(reply.updatedAt)) : ""}
            </small>
          </span>
          <span className={s.detail}>{detail}</span>
          <Badge variant={badge[status]}>{labels[status]}</Badge>
          <ChevronDown size={17} aria-hidden />
        </button>
        {remind && (
          <a
            className={s.remind}
            href={reminderUrl(row, title, selected)}
            target="_blank"
            rel="noreferrer"
            aria-label={"Remind " + name + " on WhatsApp"}
            title="Prepare a WhatsApp reminder"
          >
            <MessageCircle size={15} aria-hidden /> Remind
          </a>
        )}
      </div>
      {open && (
        <div className={s.breakdown}>
          <p>
            {reply && "Replied by " + reply.name}
            {row.phone && (reply ? " · " : "") + row.phone}
          </p>
          {visible.map((item) => {
            const entry = reply?.answers.find((a) => a.functionId === item.id);
            return (
              <div key={item.id}>
                <b>
                  {item.name} <small>{functionTime(item)}</small>
                </b>
                <span>
                  {!entry
                    ? "Pending"
                    : entry.adults + entry.children === 0
                      ? "Declined"
                      : entry.adults +
                        (entry.adults === 1 ? " adult" : " adults") +
                        " · " +
                        entry.children +
                        (entry.children === 1 ? " child" : " children")}
                </span>
              </div>
            );
          })}
          {reply?.wish && <blockquote>{reply.wish}</blockquote>}
        </div>
      )}
    </li>
  );
}

type Props = {
  data: RsvpDashboard;
  title: string;
  initialFunctionId: string;
  initialStatus: RsvpFilter;
};

export function HouseholdList({ data, title, initialFunctionId, initialStatus }: Props) {
  const [functionId, setFunction] = useState(initialFunctionId);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RsvpFilter>(initialStatus);
  const [limit, setLimit] = useState(50);
  const selected = data.functions.find((f) => f.id === functionId);
  const counts = { all: 0, attending: 0, declined: 0, pending: 0 };
  const needle = query.toLowerCase().trim();
  const number = needle.replace(/\D/g, "");
  const results: { row: RsvpHousehold; status: Status }[] = [];
  for (const row of data.households) {
    const status = selected ? attendanceFor(row, selected.id) : householdStatus(row);
    if (status === "uninvited") continue;
    if (
      needle &&
      !row.name.toLowerCase().includes(needle) &&
      !row.reply?.name.toLowerCase().includes(needle) &&
      !(number && row.phone?.replace(/\D/g, "").includes(number))
    )
      continue;
    counts.all++;
    counts[status]++;
    if (filter === "all" || status === filter) results.push({ row, status });
  }
  results.sort(
    ({ row: a }, { row: b }) =>
      (b.reply?.updatedAt ?? "").localeCompare(a.reply?.updatedAt ?? "") ||
      a.name.localeCompare(b.name),
  );
  return (
    <>
      <div className={s.filters}>
        <span className={s.search}>
          <Search size={16} aria-hidden />
          <Input
            type="search"
            className="pl-9"
            placeholder="Search name or phone"
            aria-label="Search name or phone"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </span>
        <Select
          aria-label="Filter by function"
          value={selected?.id ?? ""}
          onChange={(e) => setFunction(e.target.value)}
        >
          <option value="">All functions</option>
          {data.functions.map((f) => (
            <option value={f.id} key={f.id}>
              {[f.name, functionTime(f)].filter(Boolean).join(" · ")}
            </option>
          ))}
        </Select>
        <div role="group" aria-label="Filter by response" className={s.statusFilters}>
          {(Object.keys(labels) as RsvpFilter[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {labels[key]} <span>{counts[key]}</span>
            </button>
          ))}
        </div>
      </div>
      {results.length ? (
        <ul className={s.table}>
          {results.slice(0, limit).map(({ row, status }) => (
            <Household
              key={row.id}
              row={row}
              status={status}
              functions={data.functions}
              title={title}
              selected={selected}
            />
          ))}
          {results.length > limit && (
            <li className="p-3 text-center">
              <Button size="sm" variant="ghost" onClick={() => setLimit(limit + 50)}>
                Show more ({results.length - limit} remaining)
              </Button>
            </li>
          )}
        </ul>
      ) : (
        <div className={s.empty} role="status">
          <p>No households match these filters.</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setQuery("");
              setFilter("all");
              setFunction("");
            }}
          >
            Clear filters
          </Button>
        </div>
      )}
      <p className={s.caption}>
        Personal links track each invited household. Shared links count replies as they arrive, one
        per browser.
      </p>
    </>
  );
}
