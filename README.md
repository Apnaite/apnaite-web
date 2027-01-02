# apnaite-web

Next.js 16 (App Router), TypeScript, Tailwind CSS 4.
The design source is the Figma file **Apnaite · Website Design Handoff**.

## Getting started

Needs Node.js 20.9 or newer (see `.nvmrc`).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000

## Catalogue and saved invitations

The website reads the active catalogue from the API on each request. Apply the sibling backend's
migrations before starting the updated web app. The template UUID identifies saved records. Its
slug selects the matching renderer, artwork and source clips in this checkout. Adding a new
renderer requires a matching database row. Set the template status to `ACTIVE` once both are ready.

Shortlists and draft details are account records, including for people using an anonymous session.
Video edits live in the same drafts as cards. The server renders an MP4 on demand and deletes its
temporary files after the response. Hosts must reselect music uploaded from their device.

## Live RSVPs

Apply the backend migration `20261230010000_live_rsvps` and run the updated API before the web app.
Open a saved invitation and select **RSVPs**, or open `/manage/<event>?tab=rsvps` with the same
host session or private edit fragment. The visible tab refreshes every ten seconds. Export Excel
includes all invited households and functions, even when a search or filter is active.

Personal links identify one household across devices. A shared link uses a browser-local key.
Using another browser or clearing site storage starts a separate reply. Previous device-only
drafts and WhatsApp messages are never uploaded automatically. Samples and previews remain separate.

To check the headcount rules with Node 22.6 or newer, run
`node --experimental-strip-types --test test/rsvp-summary.test.mjs`.

## Local sign-in

Start the NestJS API with `npm run dev` in the sibling `../backend` checkout. Its README
covers PostgreSQL and migrations. The site forwards every `/api/*` request to
`APNAITE_API_ORIGIN`, which defaults to `http://127.0.0.1:3001`. For local testing with the
development login, every code is `111111` (the API's `DEV_OTP_CODE`); the code is also
printed in the backend terminal. The API's Swagger docs also open at
http://localhost:3000/api/docs.

Google sign-in shows on `/login` when `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set, here and as the API's
`GOOGLE_CLIENT_ID`. The backend README has the Google Cloud steps. The phone form also needs
`NEXT_PUBLIC_SIGN_IN=on`.

Set `APNAITE_API_ORIGIN` to the hosted API origin when building for deployment, and include
the frontend's origin in the backend's `FRONTEND_ORIGINS`.

## Scripts

| Command             | What it does                                          |
| ------------------- | ----------------------------------------------------- |
| `npm run dev`       | Start the dev server                                  |
| `npm run build`     | Production build                                      |
| `npm run start`     | Serve the production build                            |
| `npm run lint`      | ESLint                                                |
| `npm run typecheck` | TypeScript, no output                                 |
| `npm run format`    | Prettier (also sorts Tailwind classes)                |
| `npm run check`     | typecheck, lint and format check: run before you push |

## Folder structure

```
src/
  app/
    (home)/           homepage (page.tsx) + footer-only layout
    (marketing)/      layout with the normal header + footer, for future public pages
    (dev)/ui/         component preview, only on `npm run dev`
    layout.tsx        fonts, metadata
    globals.css       base styles only
    icon.svg          favicon
  features/
    home/
      content.ts      ALL homepage text, sample data and the two hero scenes
      components/
        arrival/      scroll-animated hero (gate opens → courtyard)
        how-it-works/ steps + their little illustrations
        sample-dialog/  "Try a sample RSVP" / "Plan an event" dialog
        *.tsx         one file per section
    invitations/
      templates.ts    invitation designs (sample data)
      components/     InvitationArt (drawn invitation cards)
  components/
    ui/               design-system pieces: Button, Card, Dialog, Field ...
    layout/           Section, Container, Stack, SiteHeader, SiteFooter, SectionHeader
    brand/            Logo
  config/             routes, navigation links, site name
  styles/theme.css    ALL colours, fonts, radii, shadows
  assets/fonts/       Manrope (variable, 200–800) + Source Serif 4
public/images/landing/  hero photos and gate panels
```

**Where does new code go?**

- A piece used on many pages (a button, a badge) → `components/ui`.
- A piece that belongs to one product area (the invitation card) → `features/<area>/components`.
- Text and sample data → the feature's `content.ts`, not inside components.
- Complex animation or illustration CSS → a `*.module.css` file next to the component
  (see `arrival.module.css`). Everything else → Tailwind classes.
- A URL → `config/routes.ts`.

## Theme

Everything visual comes from [`src/styles/theme.css`](src/styles/theme.css):

1. **Palette:** raw hex values from Figma. **To change the theme, edit these.**
2. **Semantic tokens:** what each colour is for (`--primary`, `--surface`, `--border` ...).
3. **Tailwind mapping:** makes them classes.

Use only the semantic classes in components:

| Use for                        | Classes                                                     |
| ------------------------------ | ----------------------------------------------------------- |
| Page                           | `bg-background text-foreground`                             |
| Cards, panels, inputs          | `bg-surface`, `bg-surface-subtle`                           |
| Dark header / sidebar / hero   | `bg-inverse text-inverse-foreground`                        |
| Secondary text                 | `text-muted-foreground`                                     |
| Primary button                 | `bg-primary text-primary-foreground hover:bg-primary-hover` |
| Lime call to action, highlight | `bg-accent text-accent-foreground`                          |
| Badges                         | `bg-accent-subtle`, `bg-primary-subtle`                     |
| Lines                          | `border-border`, `border-border-strong`                     |
| Status                         | `text-success`, `bg-warning-subtle`, `text-danger` ...      |
| Fonts                          | `font-sans` (body), `font-serif` (headings)                 |
| Corners                        | `rounded-sm` · `rounded-md` · `rounded-lg` · `rounded-xl`   |
| Shadows                        | `shadow-card`, `shadow-popover`                             |
| Page width (1120px)            | `container-page`                                            |

Tailwind's default colours (`red-500`, `blue-600` ...) are turned off, so nothing can
bypass the theme. If you need a new colour, add it to the palette, give it a
semantic token, and map it in section 3.

## Homepage hero

The hero is a scroll animation: scrolling opens the gate, walks into the courtyard and
fades in a caption. `use-arrival-progress.ts` turns scroll position into CSS variables
(`--gate-left`, `--approach` ...) and `arrival.module.css` draws them. Visitors who prefer
reduced motion, and very short screens, get a still version.

There are two scenes in `features/home/content.ts`: `weddingHouseScene` (gate) and
`underTheLightsScene` (canopy → mandap). Swap them in `app/(home)/page.tsx`.

While the gate is still closed, `arrival/atmosphere/` brings the photo to life: flower
cut-outs (`public/images/landing/fx/`) sway in a shared wind, the two wall lanterns glow and
petals blow across the screen. Everything fades out as the doors open. Positions, sway
strength and lantern brightness live in `photo-fx.ts`; `courtyardFx` is ready there but not switched on. A photo without `fx` simply
stays still.

## Components

See all of them working at **http://localhost:3000/ui** (`src/app/(dev)/ui/page.tsx`).

```tsx
import { Container, Grid, Inline, Section, Stack } from "@/components/layout";
import { Badge, Button, Card, Field, Heading, Input, Text } from "@/components/ui";
import { Logo } from "@/components/brand/logo";
```

**Layout**: use these instead of plain `<div>`s:

| Component   | For                                                               |
| ----------- | ----------------------------------------------------------------- |
| `Section`   | Full-width page band. `tone="inverse"` = dark teal (hero, footer) |
| `Container` | Centres content at the 1120px page width                          |
| `Stack`     | Column with even `gap`                                            |
| `Inline`    | Row (buttons, badges, icon + text), wraps by default              |
| `Grid`      | `cols={2 \| 3 \| 4}`, 1 column on phones                          |

Every layout component takes `as` to change the HTML tag: `<Stack as="ul">`, `<Card as="article">`.

**UI**

| Component                                                                    | From the design                                   |
| ---------------------------------------------------------------------------- | ------------------------------------------------- |
| `Heading` (`display` `xl` `lg` `md` `sm`), `Highlight`                       | Serif titles, lime italic word                    |
| `Text` (`size`, `tone`, `weight`), `Eyebrow`                                 | Body copy, "INVITATIONS & EVENT PLANNING"         |
| `Button` (`primary` `accent` `outline` `ghost` `link` `danger`)              | Pass `href` to render a link                      |
| `Badge`                                                                      | "Accepting RSVPs", "+3 guests", status pills      |
| `Card` + `CardHeader` `CardTitle` `CardDescription` `CardMedia` `CardFooter` | White, cream (`subtle`) or dark (`inverse`) cards |
| `Field` + `Input` `Select` `Textarea`                                        | Label, hint and error wired up for screen readers |
| `NumberStepper`                                                              | − 2 + guest counts                                |
| `ListRow`                                                                    | "Welcome lunch · 19 Dec ✓ Attending"              |
| `StatTile`                                                                   | "84 Confirmed guests"                             |
| `ProgressBar` + `ProgressLegend`                                             | "Family replies" bar and legend                   |
| `IconTile`                                                                   | Icon square, numbered step "1 2 3"                |
| `Avatar`                                                                     | "AM" initials                                     |
| `Accordion` + `AccordionItem`                                                | "Good to know." FAQ                               |
| `Separator`                                                                  | Divider line                                      |
| `Logo`, `LogoMark`                                                           | House mark + wordmark                             |

Icons come from [lucide-react](https://lucide.dev/icons): `import { Users } from "lucide-react"`.

**Dark areas:** anything inside `Section tone="inverse"` or `Card variant="inverse"` gets the
`scope-inverse` class and switches text, borders and highlights to light colours by itself.
White cards placed inside switch back (`scope-default`). You never pick colours by hand.

## Amplitude analytics

Set `NEXT_PUBLIC_AMPLITUDE_API_KEY` to the public key for Apnaite's US project before building.
Use a separate project for testing or omit the key to disable analytics. Never use a secret key.
The browser initializes once on demand. Autocapture is disabled and replay sampling is set to zero.
Keep replay disabled in Amplitude as well. The event list and allowed properties live in
`src/lib/analytics.ts`.

| Event                                                     | Trigger                                                                                                                             |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Viewed Home Page                                          | Landing on `/`                                                                                                                      |
| Viewed Catalogue                                          | Landing on `/invitations/all`, including a deep link with a preview. Includes `format` and `has_preview`.                           |
| Clicked Format Tab                                        | Selection of all, animated, paper or video. The separate Videos link uses `catalogue_header`.                                       |
| Opened Reel                                               | Once per reel opening, with the entry template. Swipes do not fire events.                                                          |
| Liked Template, Shortlisted Template                      | Successful like or save. Removal and failed writes are excluded.                                                                    |
| Clicked Template Share, Opened Template                   | Reel share or open click. Share records intent even if cancelled.                                                                   |
| Clicked Use                                               | A Use link in the reel, homepage, catalogue, sample, gallery or dashboard. Direct editor visits and continuing drafts are excluded. |
| Previewed Invitation, Created Invitation                  | A customized preview becomes available or the API creates a guest link.                                                             |
| Copied Guest Link, Started WhatsApp Share                 | A successful copy or a WhatsApp click. Delivery is unknown.                                                                         |
| Started Video Export, Exported Video, Failed Video Export | Export starts, returns a file or fails. Aborts are excluded from failures.                                                          |
| Clicked Video Download, Shared Video                      | Download click or resolved native share. File delivery is unknown.                                                                  |

Every event includes `source`. A catalogue link carries a fixed `from` label such as
`home_hero`, `home_picks`, `header`, `dashboard_saved` or `shared_reel`. This label identifies
the placement encoded in the link. Copying the address can preserve the original label.
Unknown labels are discarded. External and direct visits use campaign or referrer information
when available, without sending the URL.

For reel conversions, compare `Opened Reel` → `Clicked Use` with the latter filtered to
`source = reel`. Group by `reel_source` and `entry_template_name` to see what brought people
in, then by `template_name` to see which design they chose. Reel actions carry the entry ID,
slug and name, plus the active template ID, slug, name, type and one-based list position.
A single reel opening can lead to several actions. Use unique users when comparing conversion.
Guest opens, RSVP actions, draft autosaves and sign-in steps generate no custom events.

### Campaign attribution

For example, use `/?utm_source=instagram&utm_medium=paid_social&utm_campaign=palace_launch&utm_content=reel_04`.
The browser reads approved marketing fields from any page, including query-only navigation.
See `src/lib/campaign.ts` for the full list of supported UTMs, ad IDs, placements and click IDs.
Use public campaign labels only. Never put personal details, phone numbers or private keys in them.

- `initial_utm_source`, `initial_utm_campaign` and other `initial_*` properties use Amplitude's set-once operation.
- `utm_source`, `utm_campaign` and the other current user and event properties reflect the latest tagged visit.
  A new campaign replaces the full set. A direct visit preserves it. An untagged Instagram referral can also set the source.
- `source` continues to identify the in-app placement. No additional product events are emitted for attribution.
- The local storage record `apnaite:campaign:v1` persists across sessions on the same origin.
  With blocked storage, attribution lasts for the current page and client-side navigation.
  A verified sign-in reapplies attribution to the account. Logout resets the Amplitude identity and clears local attribution.
  This does not erase historical reports or existing profile properties in Amplitude.
