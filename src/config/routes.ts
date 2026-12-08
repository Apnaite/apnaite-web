/**
 * Every URL in the app, in one place. Link with `routes.signIn` instead of typing "/login",
 * so renaming a page means changing one line.
 */
export const routes = {
  home: "/",
  howItWorks: "/#how-it-works",
  invitationStyles: "/#invitations",
  invitations: "/invitations",
  invitation: (slug: string) => `/invitations/${slug}`,
  sampleInvite: "/i/sample",
  signIn: "/login",
  privacy: "/privacy",
  terms: "/terms",
  help: "/help",
} as const;
