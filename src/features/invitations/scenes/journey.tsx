import { GardenTrim } from "./garden";
import { FestivalTrim, FestivalFinale } from "./festival";
import { Ornament, LastMark } from "./landscapes";
import { SarayuLamp } from "./ram-mandir";
import { Wishes } from "./wishes";
import { Album } from "./album";
import { Scenery } from "./scenery";
import { Countdown, Reply, Photos, EventCalendar } from "./guest-tools";
import { Fragment, type ReactNode } from "react";
import {
  Disc3,
  Moon,
  Wind,
  Shell,
  Leaf,
  Mail,
  Flower,
  Flame,
  Snowflake,
  Castle,
  ScrollText,
  Rose,
  MountainSnow,
  Bell,
  Sun,
  Flower2,
  Waves,
  TrainFront,
  Trees,
  Star,
  MapPin,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import type { BloomInvitation } from "../bloom/content";
import { scheduleTime, weddingDateLabel } from "../bloom/calendar";
import {
  hasLandscape,
  isSixthPlace,
  isFifthPlace,
  isFourthPlace,
  type ScrollPlace,
} from "./content";
import s from "./journey.module.css";

const illustrations: Partial<Record<ScrollPlace, [string, string]>> = {
  haveli: ["jaipur/wedding", "jaipur/reception"],
  silk: ["rosewater-folio/portrait-two", "rosewater-folio/portrait-one"],
  jasmine: ["bloom-and-brass/procession", "bloom-and-brass/salon"],
  lake: ["jaipur/walk", "jaipur/moonlight"],
  train: ["jaipur/rings", "jaipur/reception"],
  pine: ["sheesh-mahal/fn-wedding", "sheesh-mahal/fn-sangeet"],
  fort: ["jaipur/couple", "scenes/jashn-noir"],
  lakshmi: ["rosewater-folio/programme-wedding", "jaipur/palace"],
  kedar: ["scenes/kedar-yatra", "scenes/blue-hour"],
  vrindavan: ["jaipur/wedding", "rosewater-folio/programme-sangeet"],
  khatu: ["scenes/khatu-shyam-darshan", "jaipur/sangeet"],
  ayodhya: ["jaipur/rings", "scenes/deep-ganga"],
};
const settings: Record<
  ScrollPlace,
  {
    mark: LucideIcon;
    story: string;
    travel: string;
    places: string[];
    family: string[];
    outfit: string;
    title: string;
  }
> = {
  rangoli: {
    mark: Flower2,
    title: "In the courtyard at Aangan Haveli",
    story:
      "Saanvi drew the first circle. Aditya brought the colours and spilled pink across her careful lines. They made a flower out of it.",
    travel:
      "Come through the carved gate off the market lane. Rooms for our guests are upstairs, around the inner courtyard.",
    places: ["Marigold courtyard", "The painted mandap", "The garba floor"],
    family: ["Hema & Rajesh", "Jaya & Mahesh"],
    outfit: "Bandhani, bright pinks and saffron",
  },
  akash: {
    mark: Flame,
    title: "A night of lanterns",
    story:
      "Naina and Kunal used to count the lights along the opposite shore. One evening he pointed to a single light on their own jetty. A little table was set for two.",
    travel:
      "The hotel car meets guests at the east gate. Rooms overlook the lake. A shawl will be handy after sunset.",
    places: ["The lakeside lawn", "The floating pavilion", "The upper terrace"],
    family: ["Alka & Ravi", "Veena & Pankaj"],
    outfit: "Dusty blue, copper and warm silk",
  },
  lotus: {
    mark: Mail,
    title: "A letter from Gulab Mahal",
    story:
      "For two years, Anika and Rohan sent each other a letter every Sunday. Tucked in the last one was a pressed pink flower and a question.",
    travel:
      "Our family will meet you at the rose gate on Amer Road. Guest rooms are in the palace wing behind the lotus pond.",
    places: ["The rose courtyard", "The lakeside chhatri", "The palace veranda"],
    family: ["Lata & Vikram", "Seema & Ajay"],
    outfit: "Blush, peach and ivory",
  },
  jashn: {
    mark: Star,
    title: "Under the lights of Jodhpur",
    story:
      "Tara and Veer climbed to the terrace for a better view of the fireworks. By the time they finished talking, the city had gone quiet.",
    travel:
      "The lanes get narrow near the fort. Leave your car at the hotel and take the shuttle up to the terrace.",
    places: ["The blue courtyard", "The fort parapet", "The rooftop ballroom"],
    family: ["Tanu & Mohan", "Kavita & Bharat"],
    outfit: "Midnight blue, mirror work and gold",
  },
  mor: {
    mark: Leaf,
    title: "In the jasmine garden",
    story:
      "Diya and Kabir stopped under the same tree to wait out a monsoon shower. They walked home in the rain anyway, sharing one small umbrella.",
    travel:
      "Enter through the garden gate facing Fateh Sagar. The guest cottages are just beyond the jasmine walk.",
    places: ["The mango grove", "The garden mandap", "The jasmine lawn"],
    family: ["Asha & Anil", "Shalini & Rakesh"],
    outfit: "Emerald, peacock blue and antique gold",
  },
  vinyl: {
    mark: Disc3,
    title: "An evening at Studio Eight",
    story:
      "Rhea and Armaan reached for the same record in a little shop in Bandra. They took turns keeping it until they had a shelf of their own.",
    travel:
      "Enter through the brass doors on the seafront. Our hotel shuttle runs to the studio from 3 pm and back after midnight.",
    places: ["The listening room", "The gold lounge", "Studio floor"],
    family: ["Kiran & Deepak", "Simran & Kabir"],
    outfit: "Velvet, satin and vintage gold",
  },
  rangrez: {
    mark: Flower,
    title: "A wedding in full colour",
    story:
      "Avni and Samar met at a block-printing workshop in Jaipur. On their first try they made a crooked row of roses. It still hangs in their kitchen.",
    travel:
      "Choose a room in the old haveli when you arrive. Our family will meet you at the blue gate on the Civil Lines side.",
    places: ["Marigold chowk", "The rose mandap", "The painted courtyard"],
    family: ["Rajni & Mukesh", "Pooja & Dinesh"],
    outfit: "Leheriya and bright silks",
  },
  champaa: {
    mark: Bell,
    title: "With the blessings of our elders",
    story:
      "Each morning Meera bought jasmine for her mother. Each morning Arjun found a reason to go to the same flower stall. One day he bought her a string, too.",
    travel:
      "The family guest house is a short walk from the hall. A car leaves the south gate every fifteen minutes from 7 am.",
    places: ["The jasmine hall", "The inner mandapa", "The lamp courtyard"],
    family: ["Padma & Suresh", "Latha & Ravi"],
    outfit: "Kanjeevaram silk and cream",
  },
  chand: {
    mark: Moon,
    title: "A wedding by moonlight",
    story:
      "Ira and Yash first spoke on the last boat across Lake Pichola. The moon was so bright that they stayed on for the return trip.",
    travel:
      "Boats leave the hotel jetty at half past each hour. Bring a light wrap for the journey back across the lake.",
    places: ["The lily garden", "The moon pavilion", "The lakeside terrace"],
    family: ["Rekha & Vinay", "Smita & Nitin"],
    outfit: "Pearl, lavender and midnight blue",
  },
  patang: {
    mark: Wind,
    title: "On the rooftops of Jaipur",
    story:
      "Meher’s kite landed on Arjun’s terrace one January. He sent it back with a note on the tail. She still has the note.",
    travel:
      "The entrance is beside the spice market. Take the lift to the top floor. The guest rooms are one floor below the terrace.",
    places: ["The east rooftop", "The sunset mandap", "The lantern terrace"],
    family: ["Neeta & Vikram", "Anita & Raj"],
    outfit: "Rose, coral and sky blue",
  },
  ganga: {
    mark: Flame,
    title: "A wedding by the Ganga",
    story:
      "Every November, Radhika and Neel light two diyas on the steps at Assi Ghat. This year they’ll light one together, with both families beside them.",
    travel:
      "Meet our family at the hotel lobby at 6 am for the walk to the ghat. For a ride to the wedding, ask for the car at reception.",
    places: ["The river steps", "The lamp courtyard", "The roof terrace"],
    family: ["Sarita & Anand", "Shalini & Vinod"],
    outfit: "Banarasi silk and warm gold",
  },
  postcard: {
    mark: Mail,
    title: "An invitation from Jaipur",
    story:
      "Kiara mailed Dhruv a postcard after their first trip to Jaipur. He kept it on his desk for three years, then wrote his proposal on the back.",
    travel:
      "Rooms are reserved at the garden guest house from noon the day before the wedding. Our shuttle will meet you at the station’s main entrance.",
    places: ["The kite terrace", "The rose garden", "The mirror hall"],
    family: ["Kavita & Hemant", "Jyoti & Anil"],
    outfit: "Bandhani and jewel tones",
  },
  konkan: {
    mark: Shell,
    title: "Barefoot by the sea",
    story:
      "Zoya and Kian met on a morning swim. Now they walk this stretch of sand every December, always stopping for two cups of chai at the same little shack.",
    travel:
      "From the beach road, take the palm-lined path beside the café. We’ve reserved sea-facing cottages just behind the deck.",
    places: ["The coconut grove", "The beach mandap", "The lantern deck"],
    family: ["Asha & Zubin", "Leela & Joseph"],
    outfit: "Sea glass, sand and soft coral",
  },
  nilgiri: {
    mark: Leaf,
    title: "A morning in the tea hills",
    story:
      "Nila and Karthik took the long way home through the tea gardens after their first date. They still take that path whenever they’re in Coonoor.",
    travel:
      "Our jeep will meet the morning train at Coonoor station. Rooms are in the old bungalow. Pack a shawl for the evening walk.",
    places: ["The verandah", "The tea garden", "The glasshouse"],
    family: ["Revathi & Kumar", "Lakshmi & Ramesh"],
    outfit: "Garden greens and ivory",
  },
  malabar: {
    mark: Flower2,
    title: "A wedding on the lake",
    story:
      "On Sunday afternoons Anjali and Vishnu used to wave across the water from their grandparents’ verandahs. One summer he finally rowed across.",
    travel:
      "A boat leaves the guest house jetty every half hour from 7 am. Our hosts will guide you to the cottages beside the lake.",
    places: ["The courtyard", "The lakeside mandapam", "The boat pavilion"],
    family: ["Geetha & Rajan", "Uma & Mohan"],
    outfit: "Ivory kasavu and temple gold",
  },
  temple: {
    mark: Flame,
    title: "With our families’ blessings",
    story:
      "Kavya and Arun met at a December concert in Mylapore. Even now, they keep the two tickets tucked inside the same book of songs.",
    travel:
      "The entrance is beside the flower market. A shuttle leaves the family guest house at 7 am. Leave your footwear at the counter inside the gate.",
    places: ["The lamp hall", "The wedding mandapam", "The jasmine courtyard"],
    family: ["Lalitha & Sundar", "Meena & Ravi"],
    outfit: "Kanjivaram silks and veshtis",
  },
  haveli: {
    mark: Castle,
    title: "Our courtyard wedding",
    story:
      "Anaya was taking a family photograph when Reyansh offered to hold the camera. The next year, her cousins made sure he was in the picture.",
    travel:
      "Please enter through the pink gate on the garden side. Valet parking and the guest rooms are both by the east courtyard.",
    places: ["Garden verandah", "The flower courtyard", "The rooftop pavilion"],
    family: ["Poonam & Rakesh", "Diya & Anand"],
    outfit: "Jewel tones and hand embroidery",
  },
  saffron: {
    mark: ScrollText,
    title: "A wedding in Amer",
    story:
      "Ishaan first noticed Devika at his sister’s baraat. She knew every word to the song the band was playing. He’s asked them to play it again for her.",
    travel:
      "Coaches leave the hotel at 9 am. The procession will start at the lower arch. Our cousins will meet you there with your room keys.",
    places: ["Sun terrace", "The saffron mandap", "The mirror hall"],
    family: ["Kiran & Deepak", "Leela & Ajit"],
    outfit: "Bandhani, leheriya and fine brocade",
  },
  alpine: {
    mark: Snowflake,
    title: "A winter wedding",
    story:
      "A sudden snowstorm brought Aarav and Noor to the same little bakery on the hill. They shared the last cinnamon roll and stayed until the road cleared.",
    travel:
      "Our cars leave Dehradun station at 8 am for Cedar House. Pack a warm coat and shoes for the walk along the ridge.",
    places: ["Cedar library", "The glasshouse", "Fireside dining room"],
    family: ["Neelam & Rohit", "Amina & Zafar"],
    outfit: "Midnight blue and soft silver",
  },
  silk: {
    mark: Rose,
    title: "An evening in Colaba",
    story:
      "On their first walk through Colaba, Saira bought a single rose. Aditya pressed it between the pages of a book. Years later, he slipped the ring inside.",
    travel:
      "Please use the sea-facing entrance. Our family has reserved rooms upstairs, and cars will be available after dinner.",
    places: ["Rose terrace", "The silk pavilion", "The ballroom"],
    family: ["Farah & Sameer", "Kavita & Vinay"],
    outfit: "Rose silk and champagne",
  },
  lakshmi: {
    mark: Flower,
    title: "A lotus blessing",
    story:
      "Ishani and Viren first met while lighting diyas by the lake. Every Diwali since, they’ve saved the last two lamps to light together.",
    travel:
      "Cars leave the railway station at 7 am. Please leave your bags at the Padma Mahal reception before joining us for puja.",
    places: ["Lotus courtyard", "The lakeside mandap", "Palace lawns"],
    family: ["Nandita & Sudhir", "Veena & Ashwin"],
    outfit: "Ruby silk and antique gold",
  },
  kedar: {
    mark: MountainSnow,
    title: "Beneath the Himalayas",
    story:
      "Avni stopped to sketch a snowy ridge. Ishaan offered her tea from his flask. That sketch now hangs above their breakfast table.",
    travel:
      "Our families are staying at Mandakini House the night before the ceremony. Meet in the lobby at 6:30 am for the short walk to morning prayers.",
    places: ["Prayer hall", "Mandakini terrace", "The cedar dining room"],
    family: ["Sushma & Harish", "Archana & Sanjay"],
    outfit: "Saffron and warm ivory",
  },
  vrindavan: {
    mark: Flower2,
    title: "A garden of roses",
    story:
      "Meera and Naman met while stringing roses for a family wedding. This time, their cousins are making the garlands for them.",
    travel:
      "Our shuttle leaves Mathura Junction at 9 am. The guest rooms are beside the garden, through the gate draped in pink flowers.",
    places: ["Kadamb grove", "Rose mandap", "Yamuna lawns"],
    family: ["Renu & Mohan", "Lata & Deepak"],
    outfit: "Rose pink and leaf green",
  },
  khatu: {
    mark: Bell,
    title: "With Shyam Ji’s blessings",
    story:
      "Radha sang the first line of a bhajan and Madhav joined in from the back row. They have sung together at every family gathering since.",
    travel:
      "Cars leave the guest house at 8:15 am for kirtan. Our cousins will meet you at the courtyard gate and help you find your room.",
    places: ["Silver courtyard", "Gulab mandap", "The garden pavilion"],
    family: ["Madhu & Rakesh", "Sarita & Vijay"],
    outfit: "Rose velvet and silver",
  },
  ayodhya: {
    mark: Sun,
    title: "On the banks of the Sarayu",
    story:
      "Maithili and Raghav took their first walk together along the Sarayu at dusk. They chose the same stretch of river for their wedding.",
    travel:
      "Meet our family at the station entrance at 8 am for the ride to Sarayu Bagh. Guest rooms are in the eastern courtyard.",
    places: ["Marigold court", "The river mandap", "Diya terrace"],
    family: ["Chitra & Prakash", "Uma & Manoj"],
    outfit: "Saffron, cream and gold",
  },
  jasmine: {
    mark: Flower2,
    title: "By the sea",
    story:
      "Ravi took the long way home past the jasmine stalls, hoping to see Ishita. Six summers later, they still take that walk together.",
    travel:
      "Meet the shuttle outside the arrivals hall at 8 am. Our families are staying in the cottages beside the beach.",
    places: ["Coconut grove", "Seafront mandap", "The beach pavilion"],
    family: ["Anita & Mahesh", "Kavita & Dev"],
    outfit: "Pearl and sea green",
  },
  lake: {
    mark: Waves,
    title: "Across the water",
    story:
      "Zara borrowed a book from Rehan and returned it with a pressed chinar leaf. Their first date was a boat ride on Dal Lake.",
    travel:
      "Our shikaras leave the main jetty from 10 am. Leave your bags with the welcome desk before boarding for the houseboats.",
    places: ["The houseboat", "Lotus deck", "Chinar lawns"],
    family: ["Saira & Imran", "Farah & Adil"],
    outfit: "Kashmiri embroidery",
  },
  train: {
    mark: TrainFront,
    title: "The wedding special",
    story:
      "Mira and Abeer met on a delayed train to Jaipur. One shared flask of chai turned into a standing date on every trip home.",
    travel:
      "Look for the marigold sign at the station exit. Cars leave at 9 am and 10 am for the guest suites at The Station House.",
    places: ["Platform one", "Clock tower court", "The dining saloon"],
    family: ["Nandini & Raj", "Leela & Mohan"],
    outfit: "Brocade and gold",
  },
  pine: {
    mark: Trees,
    title: "Among the cedars",
    story:
      "Riya taught Varun to ski. He taught her to make kahwa. Every winter since, they have returned to the same little lodge.",
    travel:
      "Shared cars leave Srinagar at 7 am. Lodge check-in opens at 10 am. Bring warm layers and shoes for the snow.",
    places: ["The hearth", "Glass conservatory", "Cedar ballroom"],
    family: ["Meena & Arun", "Asha & Vikram"],
    outfit: "Velvet and silver",
  },
  fort: {
    mark: Star,
    title: "Under the stars",
    story:
      "Tara and Neil counted shooting stars on their first night in Jodhpur. Three years later, Neil proposed on that same terrace.",
    travel:
      "Cars meet guests at the lower gate from noon. Rooms are in the east courtyard, a short walk from the terrace.",
    places: ["Sun court", "The ramparts", "Mirror courtyard"],
    family: ["Uma & Ajay", "Ritu & Ashok"],
    outfit: "Midnight blue and gold",
  },
};

export function Journey({
  place,
  invitation: inv,
  sample,
  replay,
}: {
  place: ScrollPlace;
  invitation: BloomInvitation;
  sample: boolean;
  replay: () => void;
}) {
  const theme = settings[place],
    Mark = theme.mark;
  const { names, family, events, weddingDate, venue, address, galleryUrl, hostPhone } = inv;
  const story = sample ? theme.story : inv.storyNote,
    travel = sample ? theme.travel : inv.travel;
  const ceremony =
    events.find((e) => e.date === weddingDate && /phera|wedding|vivah|ceremony/i.test(e.title)) ??
    events.find((e) => e.date === weddingDate);
  const maps =
    inv.mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(venue + ", " + address);
  const blessings = sample ? theme.family : family?.blessings;
  const captions = {
    rangoli: ["A splash of pink", "The festivities", "Into the courtyard", "With colours and love"],
    akash: [
      "Two by the lake",
      "Lakeside celebrations",
      "Along the shore",
      "A light for each of you",
    ],
    lotus: ["Sunday letters", "From our families", "At the rose gate", "With all our love"],
    jashn: ["After the fireworks", "On the terrace", "Over the blue city", "A sky full of wishes"],
    mor: ["The first rain", "In the garden", "Through the gates", "Until we meet again"],
    vinyl: ["Our first record", "Track", "The studio", "One last dance"],
    rangrez: [
      "A row of roses",
      "The festivities",
      "Through the blue gate",
      "With love from Jaipur",
    ],
    champaa: ["At the flower stall", "Our celebrations", "At the mantapa", "With our gratitude"],
    chand: ["The last boat", "By the lake", "Across the water", "Under the same moon"],
    patang: ["A note on a kite", "Above the city", "Up to the terrace", "See you on the rooftop"],
    ganga: ["Two little flames", "By the river", "At Assi Ghat", "Until the lamps are lit"],
    postcard: [
      "A note from Jaipur",
      "The Jaipur itinerary",
      "Our address",
      "With love from Jaipur",
    ],
    konkan: ["The morning tide", "Down by the water", "At the shore", "See you by the sea"],
    nilgiri: [
      "The long way home",
      "On the estate",
      "Up in the Nilgiris",
      "With love from the hills",
    ],
    malabar: [
      "Across the water",
      "Beside the kayal",
      "At the water’s edge",
      "With our families’ love",
    ],
    temple: ["Two seats together", "Wedding rituals", "The mandapam", "With your blessings"],
    haveli: [
      "In the picture",
      "At Gulmohar House",
      "Through the pink gate",
      "Under the courtyard lights",
    ],
    saffron: [
      "The first dance",
      "The wedding programme",
      "At the palace gate",
      "Until the band plays again",
    ],
    alpine: ["The first snowfall", "On the ridge", "Up the hill", "With love from Landour"],
    silk: ["A pressed rose", "In celebration", "By the sea", "With all our love"],
    jasmine: ["Our first summer", "By the shore", "A little sea breeze", "Until sunset"],
    lake: ["Our crossing", "Along the lake", "At the jetty", "Until we meet on the water"],
    train: ["How we met", "The itinerary", "Arrival station", "Until the next journey"],
    pine: ["Our winter story", "At the lodge", "Your destination", "With warmth"],
    fort: ["Written in the stars", "Under the night sky", "The fort", "Under the same stars"],
    lakshmi: ["A light we share", "Auspicious moments", "The palace", "With gratitude"],
    kedar: ["Our path", "The wedding yatra", "In the valley", "With blessings"],
    vrindavan: ["In full bloom", "The festivities", "The garden", "With love in bloom"],
    khatu: ["Our song", "Days of joy", "The courtyard", "With a song in our hearts"],
    ayodhya: ["Where it began", "The wedding rituals", "By the Sarayu", "With light and love"],
  }[place];
  // Use the full photographs for both the moving thumbnails and the viewer.
  const dance = "rambagh-palace/portrait-one";
  const garden = "rambagh-palace/portrait-four";
  const walk = "rosewater-folio/portrait-one";
  const flowers = "rosewater-folio/portrait-two";
  const rings = "jaipur/rings";
  const palace = "jaipur/walk";
  const photos = {
    rangoli: [rings, dance, flowers],
    akash: [walk, palace, garden],
    lotus: [dance, flowers, rings],
    jashn: [garden, palace, walk],
    mor: [flowers, garden, dance],
    vinyl: [garden, dance, palace],
    rangrez: [flowers, rings, dance],
    champaa: [palace, flowers, walk],
    chand: [walk, dance, rings],
    patang: [rings, walk, garden],
    ganga: [walk, garden, dance],
    postcard: [dance, flowers, palace],
    konkan: [rings, walk, flowers],
    nilgiri: [palace, dance, rings],
    malabar: [garden, palace, walk],
    temple: [walk, garden, palace],
    haveli: [dance, rings, flowers],
    saffron: [flowers, palace, garden],
    alpine: [rings, walk, dance],
    silk: [garden, flowers, rings],
    lakshmi: [rings, dance, garden],
    kedar: [palace, walk, garden],
    vrindavan: [flowers, rings, walk],
    khatu: [dance, garden, flowers],
    ayodhya: [palace, "jaipur/couple", "jaipur/moonlight"],
    jasmine: [flowers, dance, rings],
    lake: [garden, palace, walk],
    train: [dance, walk, flowers],
    pine: [palace, garden, rings],
    fort: [walk, rings, dance],
  }[place];

  const pages = {
    welcome: (
      <Passage place={place} act="welcome">
        <section data-editor-section="family" className={s.letter}>
          {place === "ayodhya" ? (
            <SarayuLamp />
          ) : (
            <div className={s.seal}>{place === "temple" ? <Kolam /> : <Mark size={34} />}</div>
          )}
          <small>{theme.title}</small>
          {family?.hosts && <p>{family.hosts}</p>}
          <h2>
            {family?.fullNames?.[0] || names[0]} <i>&amp;</i> {family?.fullNames?.[1] || names[1]}
          </h2>
          <p>invite you to celebrate their wedding</p>
          <strong>{weddingDateLabel(weddingDate)}</strong>
          <p>
            {venue} · {address}
          </p>
          {blessings?.some(Boolean) && (
            <>
              <small>With the blessings of</small>
              <p>{blessings.filter(Boolean).join("  ·  ")}</p>
            </>
          )}
        </section>
      </Passage>
    ),
    date: (
      <Passage place={place} act="date">
        <Countdown start={weddingDate + "T" + (ceremony?.time ?? "00:00") + ":00+05:30"} />
      </Passage>
    ),
    story: story && (
      <Passage place={place} act="story">
        <section className={s.story} data-editor-target="story-note">
          <div aria-hidden="true" className={s.portrait}>
            <span>
              {names[0].slice(0, 1)} <i>&amp;</i> {names[1].slice(0, 1)}
            </span>
          </div>
          <article>
            <Mark />
            <small>{names.join(" & ")}</small>
            <h2>{captions[0]}</h2>
            <p>{story}</p>
          </article>
        </section>
      </Passage>
    ),
    album: (sample || galleryUrl) && (
      <Passage place={place} act="album">
        <section
          className={s.gallery}
          data-editor-target="gallery-url"
          data-editor-section="extras"
        >
          <small>Little moments</small>
          <h2>Our photo album</h2>
          {sample && <Album images={photos} />}
          {galleryUrl && (
            <a className={s.button} target="_blank" rel="noreferrer" href={galleryUrl}>
              Open photo album
            </a>
          )}
        </section>
      </Passage>
    ),
    venue: (
      <Passage place={place} act="venue">
        <section data-editor-section="venue" className={s.venue}>
          <article>
            <MapPin />
            <small>{captions[2]}</small>
            <h2>{venue}</h2>
            <p>{address}</p>
            <a className={s.button} href={maps} target="_blank" rel="noreferrer">
              Get directions ↗
            </a>
            {travel && (
              <>
                <h3>Travel &amp; stay</h3>
                <p>{travel}</p>
              </>
            )}
          </article>
        </section>
      </Passage>
    ),
    events: events.map((e, i) => {
      const room = e.location || (sample ? theme.places[i] : undefined);
      const outfit =
        e.outfit || (sample ? (i === 1 ? theme.outfit : "Evening festive") : undefined);
      const timing =
        e.subSchedule || (sample && i === 1 ? "5 pm · Welcome | 5:30 pm · Pheras" : undefined);
      const ceremony = /phera|vivah|wedding|ceremony/i.test(e.title);
      const dancing = /sangeet|reception|danc/i.test(e.title);

      const images = illustrations[place];
      const picture = ceremony
        ? images?.[0]
        : dancing
          ? images?.[1]
          : place === "silk"
            ? "rosewater-folio/bouquet"
            : undefined;
      return (
        <Passage
          place={place}
          key={e.id ?? i}
          act={ceremony ? "vows" : dancing ? "dance" : "gathering"}
        >
          <article data-editor-target={e.id} data-editor-section="functions" className={s.function}>
            {images && (
              <div
                className={s.picture}
                style={
                  picture
                    ? {
                        backgroundImage:
                          "linear-gradient(0deg,#0b122566,transparent 55%),url(/images/invitation-templates/" +
                          picture +
                          ".webp)",
                        backgroundPosition: picture.startsWith("scenes/")
                          ? "center 88%"
                          : "center 42%",
                      }
                    : {
                        backgroundPosition:
                          place === "ayodhya" ? "center" : ["20% 60%", "center", "80% 55%"][i % 3],
                      }
                }
              >
                <span>
                  {place === "train"
                    ? "Stop "
                    : place === "lake"
                      ? "Jetty "
                      : place === "kedar"
                        ? "Trail "
                        : ""}
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
            )}
            <div className={s.copy}>
              {isFourthPlace(place) && (
                <span className={s.number}>{String(i + 1).padStart(2, "0")}</span>
              )}
              {place === "temple" && <Kolam />}
              {place === "alpine" && <Snowflake strokeWidth={1.1} size={42} />}
              {place === "saffron" && (
                <span className={s.ordinal}>{String(i + 1).padStart(2, "0")}</span>
              )}
              <small>
                {captions[1]}
                {place === "vinyl" && " " + String(i + 1).padStart(2, "0")}
              </small>
              <h3>{e.title}</h3>
              <small>{weddingDateLabel(e.date)}</small>
              <strong>{scheduleTime(e.date, e.time)} IST</strong>
              <p>{[room, venue].filter(Boolean).join(" · ")}</p>
              {e.description && <p>{e.description}</p>}
              {timing && <p>{timing.split("|").join("  •  ")}</p>}
              {outfit && (
                <p>
                  <em>Dress code</em> · {outfit}
                </p>
              )}
              <EventCalendar inv={inv} index={i} room={room} />
            </div>
          </article>
        </Passage>
      );
    }),
  };
  return (
    <div
      id="journey"
      className={s.journey}
      data-theme={place}
      data-landscape={hasLandscape(place) || undefined}
      data-festival={isFifthPlace(place) || undefined}
      data-garden={isSixthPlace(place) || undefined}
    >
      <Scenery place={place} />
      {sequence[place].map((key) => (
        <Fragment key={key}>{pages[key]}</Fragment>
      ))}
      <section className={s.extras} data-editor-section="extras">
        <Passage place={place} act="reply">
          <Reply key={events.map((e) => e.id ?? e.title).join("|")} inv={inv} sample={sample} />
        </Passage>
        <Passage place={place} act="wishes">
          <Wishes inv={inv} sample={sample} design={place} mark={Mark} />
        </Passage>
        <Passage place={place} act="photos">
          <Photos />
        </Passage>
        {(sample || hostPhone) && (
          <Passage place={place} act="contact">
            <div className={s.contact} data-editor-target="host-phone">
              <small>Need a hand?</small>
              <h3>Contact the hosts</h3>
              {sample ? (
                <p>WhatsApp · Sample contact</p>
              ) : (
                <a
                  className={s.button}
                  href={"https://wa.me/" + hostPhone}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp +{hostPhone}
                </a>
              )}
            </div>
          </Passage>
        )}
      </section>
      <Passage place={place} act="finale">
        <footer>
          {isSixthPlace(place) ? (
            <GardenTrim place={place} act="finale" />
          ) : isFifthPlace(place) ? (
            <FestivalFinale place={place} />
          ) : isFourthPlace(place) ? (
            <LastMark place={place} />
          ) : place === "ayodhya" ? (
            <SarayuLamp />
          ) : place === "temple" ? (
            <Kolam />
          ) : (
            <Mark size={34} />
          )}
          <small>{captions[3]}</small>
          <h2 data-reflection={place === "lake" ? "Thank you" : undefined}>Thank you</h2>
          <p>With love, {names.join(" & ")}</p>
          <button type="button" data-replay-opening className={s.button} onClick={replay}>
            <RotateCcw size={15} />
            Replay opening
          </button>
        </footer>
      </Passage>
    </div>
  );
}

const sequence = {
  rangoli: ["welcome", "events", "album", "story", "date", "venue"],
  akash: ["date", "story", "welcome", "venue", "events", "album"],
  lotus: ["welcome", "story", "date", "album", "events", "venue"],
  jashn: ["welcome", "album", "events", "date", "story", "venue"],
  mor: ["story", "welcome", "date", "events", "venue", "album"],
  vinyl: ["welcome", "story", "events", "album", "date", "venue"],
  rangrez: ["welcome", "album", "date", "events", "story", "venue"],
  champaa: ["welcome", "date", "events", "venue", "album", "story"],
  chand: ["story", "date", "welcome", "events", "album", "venue"],
  patang: ["date", "welcome", "story", "album", "venue", "events"],
  ganga: ["welcome", "story", "date", "events", "venue", "album"],
  postcard: ["story", "welcome", "date", "venue", "events", "album"],
  konkan: ["welcome", "date", "album", "story", "events", "venue"],
  nilgiri: ["story", "welcome", "venue", "date", "events", "album"],
  malabar: ["welcome", "date", "events", "album", "story", "venue"],
  temple: ["welcome", "date", "events", "story", "album", "venue"],
  haveli: ["story", "welcome", "album", "events", "venue", "date"],
  saffron: ["welcome", "events", "date", "venue", "story", "album"],
  alpine: ["date", "story", "welcome", "venue", "events", "album"],
  silk: ["welcome", "album", "story", "date", "events", "venue"],
  jasmine: ["welcome", "story", "album", "date", "events", "venue"],
  lake: ["story", "welcome", "date", "events", "venue", "album"],
  train: ["welcome", "date", "events", "venue", "story", "album"],
  pine: ["album", "story", "welcome", "date", "events", "venue"],
  fort: ["date", "welcome", "story", "events", "album", "venue"],
  lakshmi: ["welcome", "date", "story", "events", "album", "venue"],
  kedar: ["welcome", "venue", "story", "date", "events", "album"],
  vrindavan: ["story", "album", "welcome", "events", "date", "venue"],
  khatu: ["welcome", "story", "date", "events", "album", "venue"],
  ayodhya: ["date", "welcome", "events", "story", "album", "venue"],
} as const satisfies Record<ScrollPlace, readonly string[]>;

function Passage({
  place,
  act,
  children,
}: {
  place: ScrollPlace;
  act: string;
  children: ReactNode;
}) {
  const form = act === "reply" || act === "wishes";
  // Apply each design’s quieter form decorations to both guest interactions.
  const trim = form ? "reply" : act;
  return (
    <div data-act={act} data-still={form || undefined} className={s.passage}>
      {place === "kedar" && (
        <svg
          className={s.route}
          aria-hidden="true"
          viewBox="0 0 100 500"
          preserveAspectRatio="none"
        >
          <path pathLength="1" d="M50 0 Q-20 100 50 250 T50 500" />
          <circle cx="50" cy="250" r="7" />
        </svg>
      )}
      <div className={s.frame}>
        {place === "temple" && (
          <div className={s.colonnade} aria-hidden="true">
            <i />
            <i />
          </div>
        )}
        {place === "haveli" && !form && (
          <div className={s.arcade} aria-hidden="true">
            <i />
            <i />
          </div>
        )}
        {place === "saffron" && !form && (
          <div className={s.spindles} aria-hidden="true">
            <i />
            <i />
          </div>
        )}
        {place === "alpine" && !form && (
          <div className={s.cloudBank} aria-hidden="true">
            <b />
            <i />
            <i />
          </div>
        )}
        {place === "silk" && !form && (
          <div className={s.sashes} aria-hidden="true">
            <i />
            <i />
          </div>
        )}
        {place === "fort" && (
          <svg className={s.orbit} aria-hidden="true" viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="194" />
            <circle cx="200" cy="200" r="181" strokeDasharray="1 7" strokeWidth="5" />
            <path pathLength="1" d="M200 6 337 337 6 200 337 63 200 394 63 63 394 200 63 337Z" />
            {Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                transform={`rotate(${45 * i} 200 200)`}
                fill="#ffe29b"
                d="M200 -7Q200 6 211 6Q200 6 200 19Q200 6 189 6Q200 6 200 -7"
              />
            ))}
          </svg>
        )}
        {place === "lakshmi" && (
          <div className={s.bloom} aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} style={{ transform: `rotate(${(i - 4) * 19}deg)` }} />
            ))}
          </div>
        )}

        {place === "ayodhya" && act === "date" && (
          <div className={s.templeSteps} aria-hidden="true" />
        )}
        {place === "khatu" && !form && (
          <div className={s.doors} aria-hidden="true">
            <i />
            <i />
          </div>
        )}
        {hasLandscape(place) ? (
          <div className={s.folio}>
            {isSixthPlace(place) ? (
              act !== "finale" && <GardenTrim place={place} act={trim} />
            ) : isFifthPlace(place) ? (
              <FestivalTrim place={place} act={trim} />
            ) : (
              <Ornament place={place} act={trim} />
            )}
            {children}
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

function Kolam() {
  return (
    <svg
      className={s.kolam}
      viewBox="-60 -60 120 120"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${45 * i})`}>
          <path d="M0 0 C-26 -22 -3 -28 0 -50 C3 -28 26 -22 0 0Z" />
          <circle cy="-54" r="1.6" fill="currentColor" />
          <circle cy="-39" r="2.2" transform="rotate(22.5)" />
        </g>
      ))}
      <circle r="18" />
      <circle r="33" strokeDasharray="1 4" />
    </svg>
  );
}
