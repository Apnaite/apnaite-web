import type { PhotoFx } from "./atmosphere/photo-fx";

/** A photo, plus optional swaying flowers drawn on top of it. */
export type SceneImage = { src: string; width: number; height: number; fx?: PhotoFx };

/** Everything that changes between the scroll-driven hero scenes. */
export type ArrivalScene = {
  id: "wedding-house" | "under-the-lights";
  /** First photo, shown full screen; the camera zooms into it while scrolling. */
  approach: SceneImage;
  /** Second photo, revealed behind / after the first one. */
  interior: SceneImage;
  /** Two door panels drawn over the approach photo that swing open in 3D. */
  gate?: { left: string; right: string };
  heading: { lead: string; highlight: string };
  description: string;
  /** Label of the button under the description. It opens the list of designs. */
  createInvitation?: string;
  /** Phones skip the scroll animation: other words, three designs and the steps. */
  phone?: { photo: string; description: string; action: string; steps: string[] };
  /** Card that fades in once the camera has arrived. */
  arrival: { label?: string; title: string; description: string; createInvitation?: string };
  /** Label of the scroll button for each phase of the animation. */
  prompts: { start?: string; travel?: string; end: string };
};

export type ArrivalPhase = "opening" | "travelling" | "arrived";
