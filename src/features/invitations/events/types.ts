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
  customization: { galleryUrl?: string };
};

export type CreatedEvent = {
  eventId: string;
  manageToken: string;
  linkToken: string;
  revision: number;
};

export type ManagedEvent = EventContent & {
  id: string;
  templateId: string;
  status: string;
  revision: number;
  linkToken: string | null;
};

export type InvitationView = EventContent & {
  template: { id: string; format: string; version: number };
  link: { kind: string };
  event: { type: string; status: string; revision: number };
};
