// Only these public placement labels can reach analytics through a shared URL.
export const catalogueSources = [
  "header",
  "phone_menu",
  "home_hero",
  "home_arrival",
  "home_picks",
  "home_gallery",
  "home_formats",
  "home_carousel",
  "home_plan",
  "invitations",
  "invitations_animated",
  "invitations_paper",
  "dashboard",
  "dashboard_saved",
  "dashboard_liked",
  "dashboard_viewed",
  "sample",
  "unavailable_sample",
  "video_gallery",
  "shared_reel",
] as const;
export type CatalogueSource = (typeof catalogueSources)[number];

/**
 * Every URL in the app, in one place. Link with `routes.signIn` instead of typing "/login",
 * so renaming a page means changing one line.
 */
export const routes = {
  home: "/",
  howItWorks: "/#how-it-works",
  invitationStyles: "/#invitations",
  invitations: "/invitations",
  twoPageInvitations: "/invitations#two-page-invitations",
  animatedInvitations: "/invitations#animated-invitations",
  /** Every design on one page, hung on strings of lights. */
  allInvitations: "/invitations/all",
  catalogue: (from: CatalogueSource, format?: "all" | "animated" | "video" | "paper") =>
    "/invitations/all?from=" + from + (format && format !== "all" ? "&format=" + format : ""),
  templateReel: (id: string, from: CatalogueSource) =>
    "/invitations/all?preview=" + encodeURIComponent(id) + "&from=" + from,
  /** A design's sample, or a saved invitation by its link token. */
  guestInvitation: (designOrLinkToken: string) => "/i/" + designOrLinkToken,
  /**
   * The private edit link. The key goes after #, so it never reaches a server or its logs.
   * Without a key the page opens with the signed-in host's account instead.
   */
  manageInvitation: (eventId: string, manageToken?: string) =>
    `/manage/${eventId}` + (manageToken ? `#key=${manageToken}` : ""),
  manageGuests: (eventId: string, manageToken?: string) =>
    `/manage/${eventId}?tab=guests` + (manageToken ? `#key=${manageToken}` : ""),
  manageRsvps: (eventId: string, manageToken?: string) =>
    `/manage/${eventId}?tab=rsvps` + (manageToken ? `#key=${manageToken}` : ""),
  /** The signed-in host's drafts, invitations and recently viewed designs. */
  dashboard: "/dashboard",
  /** The old address of the dashboard; it redirects there. */
  myInvitations: "/my-invitations",
  customizeInvitation: (design: string) => "/designs/" + design + "/customize",
  invitation: (slug: string) => `/invitations/${slug}`,
  sampleInvite: "/i/sample",
  signIn: "/login",
  privacy: "/privacy",
  terms: "/terms",
  help: "/help",
} as const;
