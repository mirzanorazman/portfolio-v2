import Image from "next/image";
import { useId, useState } from "react";

export function PhotoFragment() {
  const [expanded, setExpanded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const captionId = useId();

  return (
    <figure className="photo-object" data-assemble="photo">
      <button type="button" className="photo-print" aria-label="Show photo caption" aria-describedby={captionId} aria-expanded={expanded} aria-controls={captionId} onClick={() => setExpanded((visible) => !visible)}>
        {imageFailed ? (
          <span className="photo-fallback" role="img" aria-label="Photo placeholder">
            <svg viewBox="0 0 80 62" fill="none" aria-hidden="true"><path d="M10 12H70V52H10ZM16 45L31 28L43 39L52 31L64 45" stroke="currentColor" /><circle cx="54" cy="24" r="5" stroke="currentColor" /></svg>
            <span>Room for a photograph.</span>
          </span>
        ) : (
          <Image src="/images/photo-study.svg" alt="Illustration study of warm concrete buildings, deep shadows, and a pale blue sky." width={800} height={500} preload onError={() => setImageFailed(true)} />
        )}
        <span id={captionId} className="photo-caption">An illustration study, holding a place for a future photograph. Looking for light, lines, and the in-between.</span>
        <span className="photo-print-label">LIGHT, LINES & THE IN-BETWEEN</span>
      </button>
      <figcaption>
        <div><span className="eyebrow">02 / Looking around</span><h3>From the camera roll.</h3></div>
        <span className="photo-disclosure">Photo placeholder <span aria-hidden="true">/</span> illustration study</span>
      </figcaption>
    </figure>
  );
}
