import { Scenery } from "./scenery";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import {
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
  CalendarPlus,
  MapPin,
  Camera,
  RotateCcw,
  Minus,
  Plus,
  Send,
  type LucideIcon,
} from "lucide-react";
import type { BloomInvitation } from "../bloom/content";
import { scheduleTime, weddingDateLabel, weddingCalendar } from "../bloom/calendar";
import type { ScrollPlace } from "./content";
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
  ayodhya: ["scenes/ram-mandir-hall", "scenes/deep-ganga"],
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

function Countdown({ start }: { start: string }) {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 1000);
    const first = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(id);
    };
  }, []);
  const diff = Date.parse(start) - (now ?? Date.parse(start));
  if (now && diff <= 0) return null;
  return (
    <div className={s.clock}>
      <small>Counting down to the wedding</small>
      <div>
        {["Days", "Hours", "Minutes", "Seconds"].map((label, i) => (
          <span key={label}>
            <b>
              {now
                ? String(
                    Math.floor(diff / [86400000, 3600000, 60000, 1000][i]) %
                      [Infinity, 24, 60, 60][i],
                  ).padStart(2, "0")
                : "–"}
            </b>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function Reply({ inv, sample }: { inv: BloomInvitation; sample: boolean }) {
  const [counts, setCounts] = useState(() => inv.events.map(() => 1));
  const [result, setResult] = useState("");
  function submit(form: HTMLFormElement) {
    const values = new FormData(form);
    const message = [
      inv.names.join(" & ") + " · RSVP from " + String(values.get("guest")).trim(),
      ...inv.events.map(
        (e, i) =>
          e.title +
          " · " +
          scheduleTime(e.date, e.time) +
          " · " +
          e.date +
          " — " +
          (counts[i] || "Unable to attend"),
      ),
      String(values.get("wish")).trim(),
    ].join("\n");
    setResult(message);
    if (!sample && inv.hostPhone)
      window.open(
        "https://wa.me/" + inv.hostPhone + "?text=" + encodeURIComponent(message),
        "_blank",
        "noopener,noreferrer",
      );
  }
  return (
    <form
      className={s.reply}
      onChange={() => setResult("")}
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget);
      }}
    >
      <small>Kindly reply</small>
      <h2>Will you join us?</h2>
      <p>Choose a guest count for each gathering. Set it to zero if you can’t attend.</p>
      <label>
        Your name
        <input name="guest" required pattern=".*\S.*" autoComplete="name" maxLength={70} />
      </label>
      {inv.events.map((e, i) => (
        <div key={e.id ?? i} className={s.row}>
          <span>
            {e.title}
            <small>
              {e.date} · {scheduleTime(e.date, e.time)}
            </small>
          </span>
          {[-1, 1].map((n) => (
            <span key={n}>
              {n === 1 && <strong>{counts[i]}</strong>}
              <button
                type="button"
                aria-label={(n > 0 ? "Add guest for " : "Remove guest for ") + e.title}
                disabled={n < 0 ? !counts[i] : counts[i] >= 99}
                onClick={() => {
                  setResult("");
                  setCounts((old) => old.map((v, j) => (j === i ? v + n : v)));
                }}
              >
                {n < 0 ? <Minus size={16} /> : <Plus size={16} />}
              </button>
            </span>
          ))}
        </div>
      ))}
      <label>
        Wishes for the couple
        <textarea name="wish" rows={3} maxLength={500} placeholder="Leave a little note…" />
      </label>
      <button className={s.button}>
        <Send size={16} />
        {sample ? "Preview my reply" : inv.hostPhone ? "Continue to WhatsApp" : "Prepare my reply"}
      </button>
      {result && (
        <div role="status">
          <p>
            {sample
              ? "Sample only. Nothing was sent."
              : inv.hostPhone
                ? "Finish sending in WhatsApp, or copy the reply below and send it to your hosts."
                : "Copy and send this reply to your hosts."}
          </p>
          <p className={s.message}>{result}</p>
        </div>
      )}
    </form>
  );
}

function Photos() {
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState("");
  async function share() {
    if (!navigator.canShare?.({ files })) {
      setStatus("Open your photo app and share these pictures with the hosts directly.");
      return;
    }
    try {
      await navigator.share({ files });
      setStatus("Check the conversation to confirm delivery.");
    } catch {
      setStatus("Sharing cancelled or unavailable. You can also share from your photo app.");
    }
  }
  return (
    <div className={s.photos}>
      <Camera size={28} />
      <h3>Through your eyes</h3>
      <p>Share your favourite photographs with the family.</p>
      <label className={s.button}>
        {files.length ? files.length + " selected" : "Choose photos"}
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => {
            setStatus("");
            setFiles(Array.from(e.target.files ?? []));
          }}
        />
      </label>
      {files.length > 0 && (
        <button className={s.button} onClick={share}>
          Share photos
        </button>
      )}
      <p role="status">{status}</p>
    </div>
  );
}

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
  const photos = {
    temple: ["two", "four", "six"],
    haveli: ["one", "five", "three"],
    saffron: ["three", "six", "four"],
    alpine: ["five", "two", "one"],
    silk: ["four", "three", "five"],
    lakshmi: ["five", "one", "four"],
    kedar: ["six", "two", "four"],
    vrindavan: ["three", "five", "two"],
    khatu: ["one", "four", "three"],
    ayodhya: ["two", "six", "five"],
    jasmine: ["three", "one", "five"],
    lake: ["four", "six", "two"],
    train: ["one", "two", "three"],
    pine: ["six", "four", "five"],
    fort: ["two", "five", "one"],
  }[place];

  const pages = {
    welcome: (
      <Passage place={place} act="welcome">
        <section data-editor-section="family" className={s.letter}>
          <div className={s.seal}>{place === "temple" ? <Kolam /> : <Mark size={34} />}</div>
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
        <section className={s.story}>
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
        <section className={s.gallery} data-editor-section="extras">
          <small>Little moments</small>
          <h2>Our photo album</h2>
          {sample && (
            <div>
              {photos.map((n) => (
                <div
                  key={n}
                  role="img"
                  aria-label="Illustrated wedding portrait"
                  style={{
                    backgroundImage:
                      "url(/images/invitation-templates/rambagh-palace/portrait-" + n + ".webp)",
                  }}
                />
              ))}
            </div>
          )}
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
          <article data-editor-section="functions" className={s.function}>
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
                    : { backgroundPosition: ["20% 60%", "center", "80% 55%"][i % 3] }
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
              {place === "temple" && <Kolam />}
              {place === "alpine" && <Snowflake strokeWidth={1.1} size={42} />}
              {place === "saffron" && (
                <span className={s.ordinal}>{String(i + 1).padStart(2, "0")}</span>
              )}
              <small>{captions[1]}</small>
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
              <button
                className={s.button}
                onClick={() =>
                  weddingCalendar(
                    { ...inv, weddingDate: e.date },
                    {
                      time: e.time,
                      durationMinutes: 120,
                      title: e.title + " · " + names.join(" & "),
                      location: [room, venue, address].filter(Boolean).join(", "),
                      filename: "celebration-" + (i + 1) + ".ics",
                    },
                  )
                }
              >
                <CalendarPlus size={16} />
                Add to calendar
              </button>
            </div>
          </article>
        </Passage>
      );
    }),
  };
  return (
    <div id="journey" className={s.journey} data-theme={place}>
      <Scenery place={place} />
      {sequence[place].map((key) => (
        <Fragment key={key}>{pages[key]}</Fragment>
      ))}
      <section className={s.extras} data-editor-section="extras">
        <Passage place={place} act="reply">
          <Reply key={events.map((e) => e.id ?? e.title).join("|")} inv={inv} sample={sample} />
        </Passage>
        <Passage place={place} act="photos">
          <Photos />
        </Passage>
        {(sample || hostPhone) && (
          <Passage place={place} act="contact">
            <div className={s.contact}>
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
          {place === "temple" ? <Kolam /> : <Mark size={34} />}
          <small>{captions[3]}</small>
          <h2 data-reflection={place === "lake" ? "Thank you" : undefined}>Thank you</h2>
          <p>With love, {names.join(" & ")}</p>
          <button className={s.button} onClick={replay}>
            <RotateCcw size={15} />
            Replay opening
          </button>
        </footer>
      </Passage>
    </div>
  );
}

const sequence = {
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
  return (
    <div data-act={act} className={s.passage}>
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
        {place === "haveli" && act !== "reply" && (
          <div className={s.arcade} aria-hidden="true">
            <i />
            <i />
          </div>
        )}
        {place === "saffron" && act !== "reply" && (
          <div className={s.spindles} aria-hidden="true">
            <i />
            <i />
          </div>
        )}
        {place === "alpine" && act !== "reply" && (
          <div className={s.cloudBank} aria-hidden="true">
            <b />
            <i />
            <i />
          </div>
        )}
        {place === "silk" && act !== "reply" && (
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

        {(place === "ayodhya" || place === "khatu") && act !== "reply" && (
          <div className={s.doors} aria-hidden="true">
            <i />
            <i />
          </div>
        )}
        {children}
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
