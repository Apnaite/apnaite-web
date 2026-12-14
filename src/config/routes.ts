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
  /** A design's sample, or a saved invitation by its link token. */
  guestInvitation: (designOrLinkToken: string) => "/i/" + designOrLinkToken,
  /** The private edit link. The key goes after #, so it never reaches a server or its logs. */
  manageInvitation: (eventId: string, manageToken: string) =>
    `/manage/${eventId}#key=${manageToken}`,
  customizeInvitation: (design: string) => "/designs/" + design + "/customize",
  invitation: (slug: string) => `/invitations/${slug}`,
  sampleInvite: "/i/sample",
  signIn: "/login",
  privacy: "/privacy",
  terms: "/terms",
  help: "/help",
} as const;
