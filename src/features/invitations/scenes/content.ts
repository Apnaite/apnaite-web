import type { BloomInvitation } from "../bloom/content";
import { routes } from "@/config/routes";

type Palette = {
  paper: string;
  ink: string;
  gold: string;
  foil: string;
  firstEvent: { time: string; description: string; outfit: string };
};
export const journeyPlaces = ["jasmine", "lake", "train", "pine", "fort"] as const;
export const devotionalPlaces = ["lakshmi", "kedar", "vrindavan", "khatu", "ayodhya"] as const;
export const thirdPlaces = ["temple", "haveli", "saffron", "alpine", "silk"] as const;
export const fourthPlaces = ["ganga", "postcard", "konkan", "nilgiri", "malabar"] as const;
export const fifthPlaces = ["vinyl", "rangrez", "champaa", "chand", "patang"] as const;
export const sixthPlaces = ["rangoli", "akash", "lotus", "jashn", "mor"] as const;
export type SixthPlace = (typeof sixthPlaces)[number];
export type FifthPlace = (typeof fifthPlaces)[number];
export type FourthPlace = (typeof fourthPlaces)[number];
export type JourneyPlace = (typeof journeyPlaces)[number];
export type EntrancePlace = JourneyPlace | (typeof devotionalPlaces)[number] | "temple" | "haveli";
export type ScrollPlace =
  EntrancePlace | (typeof thirdPlaces)[number] | FourthPlace | FifthPlace | SixthPlace;
const atelierPlaces = {
  "kesar-baraat": "saffron",
  "blue-hour": "alpine",
  "gulab-silk": "silk",
  "deep-ganga": "ganga",
  "pink-city-post": "postcard",
  "konkan-tide": "konkan",
  "nilgiri-mist": "nilgiri",
  "malabar-gold": "malabar",
  "vinyl-vows": "vinyl",
  "rang-rez": "rangrez",
  "champaa-temple": "champaa",
  "chand-bagh": "chand",
  "patang-sky": "patang",
  "rangoli-aangan": "rangoli",
  "akash-deep": "akash",
  "lotus-dawn": "lotus",
  "jashn-noir": "jashn",
  "mor-bagh": "mor",
} as const satisfies Record<string, ScrollPlace>;

export function isFourthPlace(place: ScrollPlace): place is FourthPlace {
  return fourthPlaces.some((key) => key === place);
}

export function isFifthPlace(place: ScrollPlace): place is FifthPlace {
  return fifthPlaces.some((key) => key === place);
}

export function isSixthPlace(place: ScrollPlace): place is SixthPlace {
  return sixthPlaces.some((key) => key === place);
}

export function hasLandscape(place: ScrollPlace): place is FourthPlace | FifthPlace | SixthPlace {
  return isFourthPlace(place) || isFifthPlace(place) || isSixthPlace(place);
}

function atelierPlace(id: string) {
  return Object.hasOwn(atelierPlaces, id)
    ? atelierPlaces[id as keyof typeof atelierPlaces]
    : undefined;
}

export function journeyFor(scene?: Scene) {
  return scene?.place;
}
/** Places whose designs have one wide picture and no phone-size one. */
export const widePictureOnly: readonly EntrancePlace[] = ["khatu", "lakshmi", "kedar", "vrindavan"];
type EntranceArt = Palette & { place: EntrancePlace };
type Artwork = Palette & {
  motion:
    | "scroll"
    | "snow"
    | "bow"
    | "lamps"
    | "postcard"
    | "tide"
    | "mist"
    | "pleat"
    | "vinyl"
    | "fan"
    | "bells"
    | "moon"
    | "kites"
    | "rangoli"
    | "lanterns";
  font:
    "regal" | "script" | "couture" | "post" | "breeze" | "botanical" | "deco" | "festive" | "moon";
};

function scene<const T extends string>(
  id: T,
  title: string,
  style: string,
  description: string,
  names: BloomInvitation["names"],
  venue: string,
  address: string,
  day: string,
  opening: string,
  art?: Artwork | EntranceArt,
) {
  const place = art && "place" in art ? art.place : atelierPlace(id);
  if (!place) throw new Error("Missing journey for " + id);
  const sample: BloomInvitation = {
    names,
    weddingDate: day,
    venue,
    address,
    mapUrl: "",
    hostPhone: "",
    family: {
      hosts: "Together with our families",
      blessings: ["", ""],
      fullNames: names,
    },
    events: [
      {
        title: opening,
        date: day,
        ...(art?.firstEvent ?? {
          time: "10:00",
          description: "Join us in the courtyard for music and a family brunch.",
          outfit: "Sunlit pastels",
        }),
      },
      {
        title: "The pheras",
        date: day,
        time: "17:30",
        description: "Gather by the mandap as we take our seven vows.",
      },
      {
        title: "Dinner & dancing",
        date: day,
        time: "20:00",
        description: "The first dance is ours. The rest are yours.",
      },
    ],
  };
  return {
    id,
    place,
    title,
    guest: routes.guestInvitation(id),
    editor: routes.customizeInvitation(id),
    style,
    description,
    sample,
    art: art && "motion" in art ? art : undefined,
    entry: art && "place" in art ? art : undefined,
    previewHoldMs: 10500,
  };
}
export const scenes = [
  scene(
    "lotus-dawn",
    "Lotus Dawn",
    "Palace letter",
    "A blush letter opens over a lotus lake at sunrise.",
    ["Anika", "Rohan"],
    "Gulab Mahal",
    "Amer Road, Jaipur",
    "2027-02-14",
    "Haldi",
  ),
  scene(
    "jashn-noir",
    "Jashn",
    "Blue city",
    "Gold fireworks light the rooftops of Jodhpur.",
    ["Tara", "Veer"],
    "The Fort Terrace",
    "Navchokiya, Jodhpur",
    "2027-03-07",
    "Mehendi",
  ),
  scene(
    "mor-bagh",
    "Mor Bagh",
    "Peacock garden",
    "Gilded doors open onto a garden of peacocks and jasmine.",
    ["Diya", "Kabir"],
    "The Jasmine Bagh",
    "Fateh Sagar, Udaipur",
    "2027-04-18",
    "Haldi",
  ),
  scene(
    "mogra-tide",
    "Mogra Tide",
    "Beach mandap",
    "A curtain of fresh jasmine parts onto a beach wedding in Goa.",
    ["Ishita", "Ravi"],
    "Sundown Beach",
    "Varca, Goa",
    "2027-12-11",
    "Seaside haldi",
    {
      place: "jasmine",
      ink: "#054942",
      paper: "#fcf7e8",
      gold: "#7e501d",
      foil: "#cc9a54",
      firstEvent: {
        time: "10:00",
        description:
          "Bring your sunglasses for a morning of music, haldi and fresh coconuts by the sea.",
        outfit: "Lemon and white",
      },
    },
  ),
  scene(
    "shikara-lake",
    "Shikara",
    "Lake arrival",
    "Glide across Dal Lake towards a glowing wedding pavilion.",
    ["Zara", "Rehan"],
    "Chinar Pavilion",
    "Dal Lake, Srinagar",
    "2027-09-04",
    "Mehendi",
    {
      place: "lake",
      ink: "#173957",
      paper: "#fcf5e4",
      gold: "#77543a",
      foil: "#cc9558",
      firstEvent: {
        time: "11:00",
        description: "Meet us on the houseboat for mehendi, kahwa and songs from home.",
        outfit: "Saffron and rose",
      },
    },
  ),
  scene(
    "palace-express",
    "Palace Express",
    "Royal railway",
    "A royal train pulls in beneath a canopy of marigolds.",
    ["Mira", "Abeer"],
    "The Station House",
    "Rambagh, Jaipur",
    "2027-10-23",
    "Platform brunch",
    {
      place: "train",
      ink: "#14332b",
      paper: "#fff4da",
      gold: "#80512e",
      foil: "#c29953",
      firstEvent: {
        time: "10:30",
        description: "Join us for masala chai and breakfast beneath the station clock.",
        outfit: "Vintage Indian formal",
      },
    },
  ),
  scene(
    "cedar-snow",
    "Cedar & Snow",
    "Mountain lodge",
    "Snow-laden deodars slide past a winter wedding in the mountains.",
    ["Riya", "Varun"],
    "The Cedar Lodge",
    "Gulmarg, Kashmir",
    "2027-12-19",
    "Fireside brunch",
    {
      place: "pine",
      ink: "#123b43",
      paper: "#f0f5f5",
      gold: "#46626e",
      foil: "#97bfc6",
      firstEvent: {
        time: "11:30",
        description: "Warm your hands around a cup of saffron tea and join us by the fire.",
        outfit: "Winter whites and wool",
      },
    },
  ),
  scene(
    "fort-of-stars",
    "Fort of Stars",
    "Firelit terrace",
    "Rise over a candlelit terrace as fireworks light the fort.",
    ["Tara", "Neil"],
    "The Fort Terrace",
    "Jodhpur, Rajasthan",
    "2027-11-27",
    "Rooftop lunch",
    {
      place: "fort",
      ink: "#302144",
      paper: "#fff1d9",
      gold: "#77482e",
      foil: "#c59350",
      firstEvent: {
        time: "13:00",
        description: "Join our families on the terrace for a Rajasthani thali and live folk music.",
        outfit: "Jewel tones",
      },
    },
  ),
  scene(
    "lakshmi-ashirwad",
    "Lakshmi Ashirwad",
    "A golden blessing",
    "A shower of gold falls from Maa Lakshmi’s palm upon a couple seated at her lotus.",
    ["Ishani", "Viren"],
    "Padma Mahal",
    "Udaipur, Rajasthan",
    "2027-11-14",
    "Lakshmi puja",
    {
      place: "lakshmi",
      ink: "#54132a",
      paper: "#fff6df",
      gold: "#88431b",
      foil: "#cf913e",
      firstEvent: {
        time: "08:30",
        description: "Light a diya with us as our families seek Maa Lakshmi’s blessings.",
        outfit: "Red and gold",
      },
    },
  ),
  scene(
    "kedar-yatra",
    "Kedar Yatra",
    "Himalayan pilgrimage",
    "Follow the lamps through the snow to a quiet darshan of Lord Shiva.",
    ["Avni", "Ishaan"],
    "Mandakini House",
    "Guptkashi, Uttarakhand",
    "2027-05-24",
    "Rudrabhishek",
    {
      place: "kedar",
      ink: "#142942",
      paper: "#f5f7f7",
      gold: "#855125",
      foil: "#babecf",
      firstEvent: {
        time: "07:00",
        description:
          "Join us for morning prayers to Mahadev, followed by breakfast on the terrace.",
        outfit: "Ivory and saffron",
      },
    },
  ),
  scene(
    "vrindavan-jhula",
    "Vrindavan Jhula",
    "Garden of Radha and Krishna",
    "Radha and Krishna sway beneath a canopy of roses beside the Yamuna.",
    ["Meera", "Naman"],
    "Kadamb Bagh",
    "Vrindavan, Uttar Pradesh",
    "2027-03-16",
    "Phoolon ki Holi",
    {
      place: "vrindavan",
      ink: "#4f2130",
      paper: "#fff7e8",
      gold: "#954532",
      foil: "#b68c52",
      firstEvent: {
        time: "10:30",
        description:
          "Celebrate with our families under the kadamb trees with music and rose petals.",
        outfit: "Pastels and floral prints",
      },
    },
  ),
  scene(
    "khatu-shyam",
    "Khatu Shyam Ji",
    "Khatu darshan",
    "Rose velvet curtains part for a darshan of Shyam Ji beneath a silver arch.",
    ["Radha", "Madhav"],
    "Gulab Bagh",
    "Khatu, Sikar, Rajasthan",
    "2027-11-28",
    "Shyam kirtan",
    {
      place: "khatu",
      ink: "#491628",
      paper: "#fff6e8",
      gold: "#874023",
      foil: "#ca9551",
      firstEvent: {
        time: "09:00",
        description:
          "Join our families for bhajans in the courtyard, followed by aarti and prasad.",
        outfit: "Shades of rose and ivory",
      },
    },
  ),
  scene(
    "ram-mandir",
    "Ram Mandir",
    "Ayodhya",
    "Ascend the temple steps as golden doors open for a darshan of Ram Lalla.",
    ["Maithili", "Raghav"],
    "Sarayu Bagh",
    "Ayodhya, Uttar Pradesh",
    "2027-11-21",
    "Ganesh puja",
    {
      place: "ayodhya",
      ink: "#52270e",
      paper: "#fff6e3",
      gold: "#91460d",
      foil: "#c58529",
      firstEvent: {
        time: "09:00",
        description: "Join our families for morning prayers, followed by prasad in the courtyard.",
        outfit: "Traditional Indian attire",
      },
    },
  ),
  scene(
    "devalaya-temple",
    "Devalaya",
    "Temple entrance",
    "A walk through carved teak doors into a temple lit by hundreds of lamps.",
    ["Kavya", "Arun"],
    "Ananda Mandapam",
    "Mylapore, Chennai",
    "2027-06-20",
    "Ganapati puja",
    {
      place: "temple",
      ink: "#57250f",
      paper: "#fff1da",
      gold: "#87401b",
      foil: "#b9883d",
      firstEvent: {
        time: "07:30",
        description: "Gather with our families for morning prayers and the lighting of the lamps.",
        outfit: "Silks and jasmine",
      },
    },
  ),
  scene(
    "gulmohar-house",
    "Gulmohar House",
    "Haveli entrance",
    "Step through hand-painted doors into a courtyard glowing with fairy lights.",
    ["Anaya", "Reyansh"],
    "Gulmohar House",
    "C-Scheme, Jaipur",
    "2027-11-14",
    "Welcome lunch",
    {
      place: "haveli",
      ink: "#592638",
      paper: "#fff0e6",
      gold: "#8a433c",
      foil: "#c18166",
      firstEvent: {
        time: "13:00",
        description: "Join us in the garden for a Rajasthani lunch and a family portrait.",
        outfit: "Colours of spring",
      },
    },
  ),
  scene(
    "kesar-baraat",
    "Kesar Baraat",
    "Saffron procession",
    "A saffron scroll unfurls above a painted wedding procession.",
    ["Devika", "Ishaan"],
    "The Rang Mahal",
    "Amer, Jaipur",
    "2027-11-21",
    "Haldi",
    {
      motion: "scroll",
      font: "regal",
      paper: "#fff1d3",
      ink: "#842819",
      gold: "#9a4b19",
      foil: "#dcaa54",
      firstEvent: {
        description: "Join us for haldi, folk songs and hot jalebis on the terrace.",
        outfit: "Marigold yellow",
        time: "10:00",
      },
    },
  ),
  scene(
    "blue-hour",
    "Blue Hour",
    "Alpine watercolour",
    "A winter window clears as the first snow falls.",
    ["Aarav", "Noor"],
    "Cedar House",
    "Landour, Mussoorie",
    "2027-12-12",
    "Mehendi",
    {
      motion: "snow",
      font: "script",
      paper: "#eaf3f6",
      ink: "#15384c",
      gold: "#34576b",
      foil: "#a3bfcb",
      firstEvent: {
        description: "Come in from the cold for mehendi, chai and stories by the fire.",
        outfit: "Winter pastels",
        time: "10:00",
      },
    },
  ),
  scene(
    "gulab-silk",
    "Gulab Silk",
    "Couture ribbon",
    "A satin bow comes undone to reveal a rose-coloured letter.",
    ["Saira", "Aditya"],
    "The Rose Room",
    "Colaba, Mumbai",
    "2027-12-03",
    "Brunch",
    {
      motion: "bow",
      font: "couture",
      paper: "#fae0dc",
      ink: "#7b112e",
      gold: "#95294d",
      foil: "#b83459",
      firstEvent: {
        description: "Meet us among the roses for a long lunch with our families.",
        outfit: "Blush and burgundy",
        time: "10:00",
      },
    },
  ),
  scene(
    "deep-ganga",
    "Deep Ganga",
    "River of lamps",
    "A brass diya drifts towards the lamps on the river.",
    ["Radhika", "Neel"],
    "Ganga Mahal",
    "Assi Ghat, Varanasi",
    "2027-11-08",
    "Ganga puja",
    {
      motion: "lamps",
      font: "regal",
      paper: "#381629",
      ink: "#fff0cc",
      gold: "#ffcd80",
      foil: "#e69943",
      firstEvent: {
        description: "We begin with a prayer and an offering of flowers by the river.",
        outfit: "Ivory and gold",
        time: "07:00",
      },
    },
  ),
  scene(
    "pink-city-post",
    "Pink City Post",
    "Travel postcard",
    "An airmail postcard turns over in the Pink City.",
    ["Kiara", "Dhruv"],
    "The Palace Garden",
    "Bapu Bazaar, Jaipur",
    "2027-10-10",
    "Kite brunch",
    {
      motion: "postcard",
      font: "post",
      paper: "#ffefd2",
      ink: "#9c3521",
      gold: "#863b25",
      foil: "#dc8544",
      firstEvent: {
        description: "Choose a kite and meet us on the rooftop for a friendly match.",
        outfit: "Bright cottons",
        time: "10:00",
      },
    },
  ),
  scene(
    "konkan-tide",
    "Konkan Tide",
    "Seaside vows",
    "A wave of turquoise paper slips away to a palm-lined shore.",
    ["Zoya", "Kian"],
    "The Palm Deck",
    "Agonda, Goa",
    "2027-12-18",
    "Welcome brunch",
    {
      motion: "tide",
      font: "breeze",
      paper: "#e3f5ee",
      ink: "#053f48",
      gold: "#1c6160",
      foil: "#ac8643",
      firstEvent: {
        description: "Leave your shoes at the door and join us for brunch by the sea.",
        outfit: "Beach linens",
        time: "10:00",
      },
    },
  ),
  scene(
    "nilgiri-mist",
    "Nilgiri Mist",
    "Tea country",
    "Morning mist parts over the tea hills of Coonoor.",
    ["Nila", "Karthik"],
    "The Tea Bungalow",
    "Coonoor, Tamil Nadu",
    "2027-09-11",
    "Garden breakfast",
    {
      motion: "mist",
      font: "botanical",
      paper: "#ebf0dc",
      ink: "#143c30",
      gold: "#39583e",
      foil: "#98ae83",
      firstEvent: {
        description: "Start the day with tea from the estate and breakfast in the garden.",
        outfit: "Sage and cream",
        time: "10:00",
      },
    },
  ),
  scene(
    "malabar-gold",
    "Malabar Gold",
    "Kerala kasavu",
    "An ivory kasavu fold opens to the backwaters.",
    ["Anjali", "Vishnu"],
    "Kayal House",
    "Kumarakom, Kerala",
    "2027-08-22",
    "Family breakfast",
    {
      motion: "pleat",
      font: "regal",
      paper: "#fff7dc",
      ink: "#324723",
      gold: "#74541b",
      foil: "#c59b43",
      firstEvent: {
        description: "Join our families for appam and stew by the water.",
        outfit: "Kasavu and gold",
        time: "08:00",
      },
    },
  ),
  scene(
    "vinyl-vows",
    "Vinyl Vows",
    "After hours",
    "A spinning record slides out of a gilded sleeve.",
    ["Rhea", "Armaan"],
    "Studio Eight",
    "Bandra, Mumbai",
    "2027-12-31",
    "Cocktail hour",
    {
      motion: "vinyl",
      font: "deco",
      paper: "#171414",
      ink: "#ffe7b1",
      gold: "#f1bf70",
      foil: "#bd9045",
      firstEvent: {
        description: "A vinyl set, a few toasts and our favourite people in the room.",
        outfit: "Black and gold",
        time: "16:00",
      },
    },
  ),
  scene(
    "rang-rez",
    "Rangrez",
    "Jaipur block print",
    "A paper fan sweeps open in saffron and pink.",
    ["Avni", "Samar"],
    "The Haveli",
    "Civil Lines, Jaipur",
    "2027-11-26",
    "Phoolon ki Haldi",
    {
      motion: "fan",
      font: "festive",
      paper: "#ffe897",
      ink: "#8d153b",
      gold: "#762b17",
      foil: "#ff8152",
      firstEvent: {
        description: "Bring your brightest flowers for a morning of colour and music.",
        outfit: "Saffron and pink",
        time: "10:00",
      },
    },
  ),
  scene(
    "champaa-temple",
    "Champaa",
    "Temple brass",
    "Temple bells swing as jasmine flowers fall.",
    ["Meera", "Arjun"],
    "Mallige Mantapa",
    "Basavanagudi, Bengaluru",
    "2027-05-16",
    "Muhurtham",
    {
      motion: "bells",
      font: "script",
      paper: "#581b16",
      ink: "#ffefc8",
      gold: "#f9cf7b",
      foil: "#daa04e",
      firstEvent: {
        description: "Join our families for the exchange of garlands as the bells ring.",
        outfit: "Temple silks",
        time: "08:00",
      },
    },
  ),
  scene(
    "chand-bagh",
    "Chand Bagh",
    "Moon garden",
    "A silver moon rises through a garden of night lilies.",
    ["Ira", "Yash"],
    "The Lily Pavilion",
    "Lake Pichola, Udaipur",
    "2027-10-16",
    "Mehendi",
    {
      motion: "moon",
      font: "moon",
      paper: "#222744",
      ink: "#fff4de",
      gold: "#e4d9ff",
      foil: "#b2b8e9",
      firstEvent: {
        description: "Meet under the flowering vines for mehendi and music by the lake.",
        outfit: "Lilac and silver",
        time: "10:00",
      },
    },
  ),
  scene(
    "patang-sky",
    "Patang",
    "Kite festival",
    "Paper kites climb into a rose-gold sky above the old city.",
    ["Meher", "Arjun"],
    "Hawa Terrace",
    "Johari Bazaar, Jaipur",
    "2028-01-15",
    "Kite-flying brunch",
    {
      motion: "kites",
      font: "breeze",
      paper: "#fff1dc",
      ink: "#4a1d3f",
      gold: "#a23b52",
      foil: "#f08c5a",
      firstEvent: {
        description: "Bring your steadiest hands for kites, til laddoos and chai on the terrace.",
        outfit: "Bright and breezy",
        time: "10:30",
      },
    },
  ),
  scene(
    "rangoli-aangan",
    "Rangoli",
    "Festive courtyard",
    "A rangoli draws itself petal by petal beneath garlands of marigold.",
    ["Saanvi", "Aditya"],
    "Aangan Haveli",
    "Old City, Ahmedabad",
    "2027-11-06",
    "Haldi",
    {
      motion: "rangoli",
      font: "regal",
      paper: "#fff3d6",
      ink: "#7a1c3c",
      gold: "#b3521a",
      foil: "#e39a2d",
      firstEvent: {
        description: "Help us fill the courtyard with colour, then stay for haldi and garba.",
        outfit: "Sunshine yellow",
        time: "09:30",
      },
    },
  ),
  scene(
    "akash-deep",
    "Akash Deep",
    "Sky lanterns",
    "Paper lanterns drift up over a still lake as dusk settles.",
    ["Naina", "Kunal"],
    "Taal Mahal",
    "Upper Lake, Bhopal",
    "2028-02-12",
    "Lakeside mehendi",
    {
      motion: "lanterns",
      font: "script",
      paper: "#0c2a3d",
      ink: "#fff1d6",
      gold: "#ffcf8a",
      foil: "#f2a65a",
      firstEvent: {
        description: "Mehendi, chaat and old film songs on the lawns by the water.",
        outfit: "Dusk pinks and gold",
        time: "11:00",
      },
    },
  ),
];
export type Scene = (typeof scenes)[number];
export const findScene = (id: string) => scenes.find((scene) => scene.id === id);
const entryHints: Record<EntrancePlace, string> = {
  lakshmi: "receive Maa Lakshmi’s blessings",
  kedar: "walk up to the temple",
  vrindavan: "set the flower swing in motion",
  khatu: "draw back the temple curtains",
  ayodhya: "enter Ram Mandir",
  temple: "step through the doors",
  haveli: "step through the doors",
  jasmine: "part the jasmine curtain",
  lake: "glide across the lake",
  train: "arrive at the station",
  pine: "follow the path through the pines",
  fort: "watch the fireworks",
};
/** What the first scroll does, for designs whose opening is more than "open". */
const openingActs: Partial<Record<Scene["id"], string>> = {
  "jashn-noir": "light the sky",
  "patang-sky": "fly the kites",
  "rangoli-aangan": "draw the rangoli",
  "akash-deep": "release the lanterns",
};
/** The line on the cover that asks a guest to scroll. */
export const openingHint = (id: Scene["id"]) => "Scroll to " + (openingActs[id] ?? "open");
export const previewInstruction = (id: string) => {
  const entry = findScene(id)?.entry;
  if (entry) return "Scroll inside the invitation to " + entryHints[entry.place] + ".";
  const act = id === "jashn-noir" ? undefined : openingActs[id as Scene["id"]];
  if (act) return "Scroll inside the invitation to " + act + ".";
  return id === "lotus-dawn"
    ? "Scroll inside the invitation to open the lotus envelope."
    : id === "mor-bagh"
      ? "Scroll inside the invitation to open the peacock doors."
      : id === "jashn-noir"
        ? "Scroll inside the invitation to start the fireworks."
        : "Scroll inside the invitation to reveal the wedding details.";
};
