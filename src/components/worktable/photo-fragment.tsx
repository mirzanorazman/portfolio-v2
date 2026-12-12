import Image from "next/image";
import { useId, useState } from "react";
import type { PhotoStudy } from "@/content/workshop";
import { usePhoneAttributes } from "./table-context";

type PhotoFragmentProps = {
  photo: PhotoStudy;
  assembleKey: string;
  number: string;
  span: number;
};

export function PhotoFragment({ photo, assembleKey, span }: PhotoFragmentProps) {
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const captionId = useId();
  const phone = usePhoneAttributes(assembleKey);
  const expanded = pinned || hovered || keyboardFocused;

  return (
    <figure className="photo-object" data-assemble={assembleKey} data-assemble-kind="photo" data-span={span} {...phone}>
      <button
        type="button"
        className="photo-print"
        aria-label={`Read caption: ${photo.title}`}
        aria-describedby={captionId}
        aria-expanded={expanded}
        aria-controls={captionId}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        onFocus={(event) => setKeyboardFocused(event.currentTarget.matches(":focus-visible"))}
        onBlur={() => setKeyboardFocused(false)}
        onClick={() => setPinned((previous) => !previous)}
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
            src={photo.src}
            alt={photo.alt}
            width={1600}
            height={1067}
            sizes="(max-width: 800px) 100vw, 520px"
            preload
            onError={() => setImageFailed(true)}
          />
        )}
        <span id={captionId} className="photo-caption">
          {photo.caption}
        </span>
        <span className="photo-print-label">
          <span>{photo.frameLabel}</span>
          <span className="photo-print-meta">
            <span>{photo.specLabel}</span>
            <span className="photo-caption-cue">Read caption</span>
          </span>
        </span>
      </button>
      <figcaption>
        <div>
          <h3>{photo.title}</h3>
        </div>
        {photo.isPlaceholder && photo.disclosure && (
          <span className="photo-disclosure">{photo.disclosure}</span>
        )}
      </figcaption>
    </figure>
  );
}
