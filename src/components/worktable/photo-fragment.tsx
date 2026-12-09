import Image from "next/image";
import { useId, useState } from "react";
import { photoStudy } from "@/content/workshop";

export function PhotoFragment() {
  const [expanded, setExpanded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const captionId = useId();

  return (
    <figure className="photo-object" data-assemble="photo">
      <button
        type="button"
        className="photo-print"
        aria-label="Show photo caption"
        aria-describedby={captionId}
        aria-expanded={expanded}
        aria-controls={captionId}
        onClick={() => setExpanded((visible) => !visible)}
      >
        {imageFailed ? (
          <span className="photo-fallback" role="img" aria-label="Photo placeholder">
            <svg viewBox="0 0 80 62" fill="none" aria-hidden="true">
              <path d="M10 12H70V52H10ZM16 45L31 28L43 39L52 31L64 45" stroke="currentColor" />
              <circle cx="54" cy="24" r="5" stroke="currentColor" />
            </svg>
            <span>Room for a photograph.</span>
          </span>
        ) : (
          <Image
            src={photoStudy.src}
            alt={photoStudy.alt}
            width={800}
            height={500}
            preload
            onError={() => setImageFailed(true)}
          />
        )}
        <span id={captionId} className="photo-caption">
          {photoStudy.caption}
        </span>
        <span className="photo-print-label">
          <span>{photoStudy.frameLabel}</span>
          <span>{photoStudy.specLabel}</span>
        </span>
      </button>
      <figcaption>
        <div>
          <span className="eyebrow">02 / Camera roll</span>
          <h3>{photoStudy.title}</h3>
        </div>
        {photoStudy.isPlaceholder && (
          <span className="photo-disclosure">{photoStudy.disclosure}</span>
        )}
      </figcaption>
    </figure>
  );
}
