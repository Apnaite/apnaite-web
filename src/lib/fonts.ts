import localFont from "next/font/local";

/**
 * Body and UI text. One variable font file covers every weight from 200 to 800,
 * so classes like font-[650] or font-extrabold all work. Used by `font-sans`.
 * Licence: src/assets/fonts/OFL-Manrope.txt
 */
export const manrope = localFont({
  variable: "--font-manrope",
  display: "swap",
  src: [{ path: "../assets/fonts/manrope-variable.ttf", weight: "200 800", style: "normal" }],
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
