import { useState } from "react";
import { Download, Share2 } from "lucide-react";
import s from "./journey.module.css";

export function ReplyActions({ text, title = "Wedding RSVP" }: { text: string; title?: string }) {
  const [status, setStatus] = useState("");
  async function share() {
    setStatus("");
    if (navigator.share) {
      try {
        await navigator.share({ title, text });
        setStatus("Check your conversation to confirm delivery.");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Reply copied. Paste it into a message to share it.");
    } catch {
      setStatus("Select and copy the reply above, or download it to share.");
    }
  }
  return (
    <>
      <button type="button" className={s.button} onClick={share}>
        <Share2 size={16} />
        Share reply
      </button>
      <a
        className={s.button}
        download={title === "Wedding RSVP" ? "Wedding-RSVP.txt" : "RSVP.txt"}
        href={"data:text/plain;charset=utf-8," + encodeURIComponent(text)}
      >
        <Download size={16} />
        Download reply
      </a>
      {status && <p>{status}</p>}
    </>
  );
}
