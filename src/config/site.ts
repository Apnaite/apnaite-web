/** App-wide constants. Change the name, description or URL here only. */
export const siteConfig = {
  name: "Apnaite",
  description:
    "Send personal invitation links on WhatsApp, collect RSVPs for every function, and plan rooms and arrivals in one place.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Matches --inverse in src/styles/theme.css (browser UI colour on mobile). */
  themeColor: "#0f2d34",
} as const;
