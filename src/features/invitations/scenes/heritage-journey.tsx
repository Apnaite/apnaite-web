import type { CSSProperties } from "react";
import { RambaghPhotos, RambaghWishes } from "../rambagh/guest-chapters";
import { RosewaterPhotos, RosewaterWishes } from "../rosewater/guest-chapters";
import { heritageDesigns, type HeritageDesign } from "./heritage";
import { Emblem, HeritageStage } from "./heritage-art";
import {
  IllustratedJourney,
  editorSection,
  type JourneyProps,
  type LeafProps,
} from "./illustrated-journey";
import shared from "./journey.module.css";
import s from "./heritage.module.css";
const designs = {
  qatra: {
    title: "An engagement by the lake",
    storyTitle: "The last marigold",
    story:
      "Aanya put the last marigold in Vihaan’s palm. They set it on the lake together and watched it drift all the way to the jetty.",
    travel:
      "Please arrive at the hotel jetty by 5 pm. Boats leave for the palace every fifteen minutes.",
    family: ["Leena & Ashok", "Uma & Raj"],
    closing: "Under the same stars",
    photos: ["qatra/portrait", "qatra/pool"],
    order: ["welcome", "date", "story", "events", "venue", "album"],
  },
  rambagh: {
    title: "An invitation from our family",
    storyTitle: "A walk in Jaipur",
    story:
      "Vivek and Tanya met on a heritage walk in Jaipur. They missed the last stop because they were still talking at the first one.",
    travel:
      "Our welcome desk is just inside the main gate. Rooms are ready from noon. Join us on the lawn for tea at four.",
    family: [],
    closing: "With love from Jaipur",
    photos: ["rambagh-palace/portrait-one", "rambagh-palace/portrait-four"],
    order: ["welcome", "story", "date", "events", "album", "venue"],
  },
  rosewater: {
    title: "A family invitation",
    storyTitle: "In the margins",
    story:
      "Avni found Kabir’s name pencilled inside a secondhand book. When she gave it back, he asked her to keep it until their next coffee.",
    travel:
      "Come in through the main gate opposite Humayun’s Tomb. Our ushers will walk you to the garden. Flat shoes are a good idea on the lawns.",
    family: [],
    closing: "Yours, always",
    photos: ["rosewater-folio/portrait-one", "rosewater-folio/portrait-two"],
    order: ["welcome", "story", "album", "events", "date", "venue"],
  },
  kashti: {
    title: "With love from",
    storyTitle: "Across the water",
    story:
      "Meera saved Arjun a seat on the last boat home. They have taken the long way across the lake together ever since.",
    travel:
      "Meet us at the City Palace jetty. Our family will be there to help you board. The last return boat leaves at midnight.",
    family: ["Sudha & Bharat", "Asha & Kiran"],
    closing: "Until we meet again",
    photos: ["kashti/garden", "kashti/vows", "kashti/music"],
    order: ["welcome", "story", "date", "events", "venue", "album"],
  },
  bloom: {
    title: "An invitation to our garden",
    storyTitle: "The first bloom",
    story:
      "Ira and Dhruv planted a champa sapling on their first anniversary. Its first flower appeared the morning they chose this garden.",
    travel:
      "Take the garden path from the east gate. A shuttle runs between the hotel and the pavilion before and after each celebration.",
    family: ["Pallavi & Suresh", "Neelam & Mohan"],
    closing: "From our garden to yours",
    photos: ["bloom-and-brass/procession", "bloom-and-brass/salon"],
    order: ["welcome", "date", "events", "story", "venue", "album"],
  },
} as const;

const asset = (image: string) => "url(/images/invitation-templates/" + image + ".webp)";

function Leaf({
  act,
  design,
  illustration,
  children,
  original = false,
}: LeafProps<HeritageDesign>) {
  const calm = original || act === "reply" || act === "wishes";
  const editor = editorSection(act);
  let print;
  if (design === "rambagh")
    print = asset(
      "rambagh-palace/" +
        (illustration ||
          (act === "venue" ? "venue-art" : act === "welcome" ? "canopy-art" : "scroll-art")),
    );
  if (design === "rosewater" && illustration)
    print = asset("rosewater-folio/programme-" + illustration);
  return (
    <section
      className={shared.passage}
      data-act={act}
      data-editor-section={editor}
      data-still={calm || undefined}
      data-original={original || undefined}
      data-print={illustration || undefined}
    >
      <div className={shared.frame + " " + s.frame}>
        <div className={s.page} data-leaf="" style={{ "--painting": print } as CSSProperties}>
          {original ? (
            children
          ) : (
            <>
              {!calm && <Emblem design={design} act={act} picture={!!illustration} />}
              <div className={s.copy} data-lines="">
                {children}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export function HeritageJourney(options: JourneyProps<HeritageDesign>) {
  const { design, invitation: inv, sample } = options;
  const props = {
    invite: inv,
    isSample: sample,
    baseArt: "/images/invitation-templates/" + heritageDesigns[design],
  };

  return (
    <IllustratedJourney
      {...options}
      theme={designs[design]}
      leaf={Leaf}
      stage={<HeritageStage design={design} />}
      wishes={
        design === "rambagh" ? (
          <RambaghWishes {...props} />
        ) : design === "rosewater" ? (
          <RosewaterWishes {...props} />
        ) : undefined
      }
      photos={
        design === "rambagh" ? (
          <RambaghPhotos {...props} />
        ) : design === "rosewater" ? (
          <RosewaterPhotos {...props} />
        ) : undefined
      }
    />
  );
}
