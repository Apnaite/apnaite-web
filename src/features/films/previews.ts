import { art, duration, films, timeline } from "./story";

export const videoItems = films.map((film) => {
  const seconds = Math.round(duration(timeline(film, film.sample)));
  return {
    kind: "video" as const,
    design: {
      id: film.slug,
      squareClip: !!film.clips && !film.portraitClips,
      title: film.name,
      description: film.description,
      style: film.motion ? film.sample.occasion + " film" : "Wedding film",
      editor: "/invitations/videos?film=" + encodeURIComponent(film.slug),
      poster: art(film, 1),
      video: "/films/" + film.slug + ".mp4",
      duration: Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0"),
    },
  };
});
