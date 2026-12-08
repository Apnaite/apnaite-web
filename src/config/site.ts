/** App-wide constants. Change the name, description or URL here only. */
export const siteConfig = {
  name: "Apnaite",
  description:
    "Create a private invitation, collect family RSVPs and plan every function with Apnaite.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Matches --inverse in src/styles/theme.css (browser UI colour on mobile). */
  themeColor: "#102f33",
} as const;
