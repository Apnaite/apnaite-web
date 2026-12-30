import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import s from "./album.module.css";

const asset = (image: string) => "url(/images/invitation-templates/" + image + ".webp)";

export function Album({
  images,
  extra = [],
  className,
}: {
  images: readonly string[];
  extra?: readonly string[];
  className?: string;
}) {
  const [index, select] = useState<number | null>(null);
  const photos = [...images, ...extra];
  function change(delta: number) {
    select((i) => (i === null ? null : (i + delta + photos.length) % photos.length));
  }
  return (
    <>
      <div className={className}>
        {images.map((image, i) => (
          <button
            key={image}
            className={s.thumbnail}
            data-photo=""
            aria-haspopup="dialog"
            type="button"
            aria-label={"Enlarge picture " + (i + 1)}
            onClick={() => select(i)}
            style={{ backgroundImage: asset(image) }}
          />
        ))}
      </div>
      <Dialog
        open={index !== null}
        onOpenChange={(open) => {
          if (!open) select(null);
        }}
        aria-label="Our pictures"
        closeLabel="Close picture"
        className={s.viewer}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            change(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        {index !== null && (
          <>
            <figure
              role="img"
              aria-label={"Wedding picture " + (index + 1) + " of " + photos.length}
              style={{ backgroundImage: asset(photos[index]) }}
            />
            <nav aria-label="Picture controls">
              <button type="button" aria-label="Previous picture" onClick={() => change(-1)}>
                <ChevronLeft />
              </button>
              <span aria-live="polite">
                {index + 1} / {photos.length}
              </span>
              <button type="button" aria-label="Next picture" onClick={() => change(1)}>
                <ChevronRight />
              </button>
            </nav>
          </>
        )}
      </Dialog>
    </>
  );
}
