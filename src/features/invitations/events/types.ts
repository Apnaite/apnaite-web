import type { AudioTrack } from "@/features/templates/catalogue";
import type { MusicChoice } from "../components/music";

/** Shapes of the invitations API (backend/src/events). Dates are YYYY-MM-DD, times HH:mm. */

export type PersonRole =
  | "BRIDE"
  | "GROOM"
  | "CELEBRANT"
  | "HOST"
  | "PARENT"
  | "GRANDPARENT"
  | "SIBLING"
  | "CONTACT"
  | "OTHER";

export type Venue = { name: string; address: string | null; mapUrl: string | null };

export type Person = {
  role: PersonRole;
  displayName: string;
  fullName?: string | null;
  relation?: string | null;
  phone?: string | null;
  showPhone?: boolean;
};

export type EventFunction = {
  id?: string;
  name: string;
  kind?: string;
  date: string;
  startTime: string;
  endTime?: string | null;
  description?: string | null;
  dressCode?: string | null;
  location?: Venue | null;
  schedule?: { time?: string | null; title: string; note?: string | null }[];
};

export type Story = {
  family?: { hosts: string; blessings: [string, string] };
  note?: string;
  travel?: string;
};

/** What a host sends and gets back: the facts of the event, shared by every design. */
export type EventContent = {
  title: string;
  date: string | null;
  timezone?: string;
  story: Story | null;
  people: Person[];
  venue: Venue;
  functions: EventFunction[];
  customization: { galleryUrl?: string; music?: MusicChoice };
};

export type CreatedEvent = {
  eventId: string;
  manageToken: string;
  linkToken: string;
  revision: number;
};

export type ManagedEvent = EventContent & {
  audioTracks?: AudioTrack[];
  id: string;
  templateId: string;
  templateSlug: string;
  status: string;
  revision: number;
  linkToken: string | null;
};

/** One row of GET /events/mine. */
export type MyInvitation = {
  id: string;
  title: string;
  type: string;
  status: string;
  /** "2027-02-21", or null when no function has a date yet. */
  date: string | null;
  role: "OWNER" | "EDITOR" | "GUEST_MANAGER" | "VIEWER";
  templateId: string | null;
  templateSlug: string | null;
  linkToken: string | null;
  createdAt: string;
};

export type InvitationView = EventContent & {
  audioTracks?: AudioTrack[];
  template: { id: string; slug: string; format: string; version: number };
  link: { kind: string };
  /** Set for personal links. */
  viewer: InvitationViewer | null;
  event: { type: string; status: string; revision: number };
};

export type InvitationViewer = {
  name: string;
  /** "Dear Verma ji & family", or the guest's name. */
  greeting: string;
  maxAdults: number;
  maxChildren: number;
};

// ------------------------------------------------------------------ guest list (host only)

export type Side = "BRIDE" | "GROOM" | "BOTH" | "NONE";
export type Audience = "ALL_INVITEES" | "RESTRICTED";

export type LinkState = {
  linkToken: string | null;
  firstOpenedAt: string | null;
  lastOpenedAt: string | null;
  openCount: number;
};

export type GuestListFunction = {
  id: string;
  name: string;
  kind: string;
  date: string | null;
  startTime: string | null;
  audience: Audience;
};

export type GuestGroup = LinkState & {
  id: string;
  name: string;
  side: Side;
  functionIds: string[];
  guestCount: number;
  seesFunctionIds: string[];
};

export type FunctionOverride = { functionId: string; access: "ALLOW" | "DENY" };

export type Guest = LinkState & {
  id: string;
  name: string;
  salutation: string | null;
  phone: string | null;
  side: Side;
  maxAdults: number;
  maxChildren: number;
  notes: string | null;
  groupIds: string[];
  overrides: FunctionOverride[];
  seesFunctionIds: string[];
  lastSentAt: string | null;
};

export type GuestList = {
  functions: GuestListFunction[];
  openLink: { linkToken: string | null; seesFunctionIds: string[] };
  groups: GuestGroup[];
  guests: Guest[];
};

export type GuestInput = {
  name?: string;
  salutation?: string | null;
  phone?: string | null;
  side?: Side;
  maxAdults?: number;
  maxChildren?: number;
  notes?: string | null;
  groupIds?: string[];
  overrides?: FunctionOverride[];
};

export type RsvpAnswer = { functionId: string; adults: number; children: number };
export type RsvpReply = { name: string; wish: string; answers: RsvpAnswer[]; updatedAt: string };
export type RsvpHousehold = {
  id: string;
  kind: "PERSONAL" | "GROUP" | "OPEN";
  name: string;
  phone: string | null;
  linkToken: string | null;
  seesFunctionIds: string[];
  reply: RsvpReply | null;
};
export type RsvpDashboard = { functions: GuestListFunction[]; households: RsvpHousehold[] };
