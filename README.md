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
  app/            routes, layouts, globals.css (base styles only)
  styles/
    theme.css     ALL colours, fonts, radii, shadows. The only file to edit for a rebrand.
  assets/fonts/   Manrope (body) and Source Serif 4 (headings), self-hosted
  components/
    ui/           small reusable pieces: Button, Input, Badge, Card ...
    layout/       page frames: header, footer, host sidebar
  config/site.ts  app name, description, URL
  lib/
    fonts.ts      font loading
    utils.ts      cn() for merging class names
```

Imports use the `@/` alias: `import { cn } from "@/lib/utils"`.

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
