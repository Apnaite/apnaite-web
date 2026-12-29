import type { CSSProperties } from "react";
import {
  IllustratedJourney,
  editorSection,
  type JourneyProps,
  type LeafProps,
} from "./illustrated-journey";
import type { PalaceDesign } from "./heritage";
import { PalaceStage, Keepsake } from "./palace-art";
import shared from "./journey.module.css";
import base from "./heritage.module.css";
import s from "./palace.module.css";

const jaipur = {
  family: [],
  travel:
    "The welcome desk is beside the palace entrance. Ask there for a ride to the gardens or help with your room.",
  photos: ["jaipur/rings", "jaipur/walk"],
} as const;
const themes = {
  shubh: {
    title: "Shubh Vivah",
    storyTitle: "One long conversation",
    story:
      "Our first conversation in 2019 lasted until the chai went cold. Six years later, one quiet question brought both families together.",
    travel:
      "Join us at the Malhotra home for Haldi. The evening celebrations and pheras are on the lawn in Chhatarpur. We’ll meet again in Aerocity for the reception.",
    family: ["The Malhotras", "The Iyers"],
    closing: "With love and blessings",
    photos: ["shubh-vivah/mandap-mobile", "jaipur/rings"],
    order: ["welcome", "story", "date", "events", "venue", "album"],
  },
  sheesh: {
    title: "शुभ विवाह",
    storyTitle: "Holi in Indore",
    story:
      "We met through friends on Holi in 2021. Long calls kept Indore and Bengaluru close, and on Diwali in 2025 our families made it official over mithai.",
    travel:
      "Our family has rooms in the Haveli’s family wing from 12 to 15 February. Meet at the courtyard for the welcome tea.",
    family: [],
    closing: "A thousand lights, one wish",
    photos: ["sheesh-mahal/portrait-1", "sheesh-mahal/portrait-2", "sheesh-mahal/portrait-3"],
    order: ["welcome", "date", "story", "album", "events", "venue"],
  },
  aks: {
    ...jaipur,
    title: "With our families",
    storyTitle: "A glimpse in the mirror",
    story:
      "Sahiba first caught Armaan’s eye in the mirror at a friend’s wedding. He was trying to straighten his safa. She was trying very hard not to laugh.",
    closing: "With all our love",
    order: ["welcome", "story", "album", "date", "events", "venue"],
  },
  waqt: {
    ...jaipur,
    title: "An evening in Jaipur",
    storyTitle: "A minute to midnight",
    story:
      "Armaan asked Sahiba to dance just before midnight. The musicians packed up, the guests left, and the two of them kept dancing.",
    closing: "Until the next dance",
    order: ["date", "welcome", "story", "events", "venue", "album"],
  },
  "first-print": {
    ...jaipur,
    title: "From the family album",
    storyTitle: "The first photograph",
    story:
      "Sahiba set the camera timer and ran back to Armaan. The first frame caught them both laughing. It’s still the one on their fridge.",
    closing: "One for the album",
    order: ["welcome", "album", "story", "events", "date", "venue"],
  },
} as const;

// Match artwork by the actual celebration. A guest can be invited to any subset.
function picture({ design, act, event, illustration }: LeafProps<PalaceDesign>) {
  if (design === "shubh" || act === "reply") return;
  const celebration = act !== "date" && event;
  if (design === "sheesh") {
    if (celebration && illustration)
      return "sheesh-mahal/fn-" + (illustration === "haldi" ? "mehendi" : illustration);
    if (act === "venue") return "sheesh-mahal/venue";
    return;
  }
  if (celebration) {
    if (/reception|dinner/i.test(event.title)) return "jaipur/reception";
    if (illustration && illustration !== "haldi") return "jaipur/" + illustration;
  }
  if (design === "first-print" && act === "welcome") return "jaipur/couple";
  if (design !== "first-print" && ["photos", "album", "finale"].includes(act))
    return design === "waqt" ? "jaipur/moonlight" : "jaipur/couple";
  const subjects: Record<string, string> = {
    welcome: "palace",
    story: "rings",
    date: "walk",
    venue: "palace",
    contact: "rings",
    finale: "walk",
    photos: "camera",
    album: "camera",
  };
  return "jaipur/" + (subjects[act] ?? "palace");
}

function Leaf(props: LeafProps<PalaceDesign>) {
  const { design, act, children, illustration, event } = props;
  const still = act === "reply";
  const photo = picture(props);
  return (
    <section
      className={shared.passage}
      data-act={act}
      data-editor-section={editorSection(act)}
      data-still={still || undefined}
      data-print={illustration || undefined}
    >
      <div className={shared.frame + " " + base.frame}>
        <div
          className={base.page + " " + s.leaf}
          data-leaf=""
          style={
            {
              "--plate": photo ? "url(/images/invitation-templates/" + photo + ".webp)" : undefined,
            } as CSSProperties
          }
        >
          {!still && <Keepsake design={design} act={act} photo={!!photo} time={event?.time} />}
          <div className={base.copy + " " + s.text} data-lines="">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

export function PalaceJourney(options: JourneyProps<PalaceDesign>) {
  const { design } = options;
  return (
    <IllustratedJourney
      {...options}
      theme={themes[design]}
      leaf={Leaf}
      style={s.book}
      keepsake={design}
      storyLink={
        design === "sheesh" &&
        options.sample && (
          <a
            className={s.song}
            href="https://open.spotify.com/search/Kasoor%20Prateek%20Kuhad"
            target="_blank"
            rel="noreferrer"
          >
            Our song · Kasoor by Prateek Kuhad ↗
          </a>
        )
      }
      stage={<PalaceStage design={design} />}
    />
  );
}
