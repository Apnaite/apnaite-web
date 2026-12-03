import localFont from "next/font/local";

/** Body and UI text. Exposed as the CSS variable --font-manrope, used by `font-sans`. */
export const manrope = localFont({
  variable: "--font-manrope",
  display: "swap",
  src: [
    { path: "../assets/fonts/manrope-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../assets/fonts/manrope-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../assets/fonts/manrope-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
});

/** Headings. Exposed as --font-source-serif, used by `font-serif`. */
export const sourceSerif = localFont({
  variable: "--font-source-serif",
  display: "swap",
  src: [
    {
      path: "../assets/fonts/source-serif-4-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../assets/fonts/source-serif-4-latin-500-italic.woff2",
      weight: "500",
      style: "italic",
    },
  ],
});
