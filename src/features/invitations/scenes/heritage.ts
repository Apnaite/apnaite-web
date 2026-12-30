export const heritageDesigns = {
  qatra: "qatra",
  rambagh: "rambagh-palace",
  rosewater: "rosewater-folio",
  kashti: "kashti",
  bloom: "bloom-and-brass",
} as const;
export type HeritageDesign = keyof typeof heritageDesigns;
export const palaceDesigns = {
  shubh: "shubh-vivah",
  sheesh: "sheesh-mahal",
  aks: "aks",
  waqt: "waqt",
  "first-print": "first-print",
} as const;
export type PalaceDesign = keyof typeof palaceDesigns;
const illustratedDesigns = { ...heritageDesigns, ...palaceDesigns, neel: "neel" } as const;
export type IllustratedDesign = keyof typeof illustratedDesigns;
export function isIllustrated(key: string): key is IllustratedDesign {
  return Object.hasOwn(illustratedDesigns, key);
}
export function hasIllustratedJourney(id: string) {
  return Object.values(illustratedDesigns).some((slug) => slug === id);
}
