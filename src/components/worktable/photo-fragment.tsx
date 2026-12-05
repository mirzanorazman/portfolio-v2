import Image from "next/image";
import { useId, useState } from "react";

export function PhotoFragment() {
  const [expanded, setExpanded] = useState(false);
  const captionId = useId();

  return (
    <figure className="photo-object" data-assemble="photo">
      <button type="button" className="photo-print" aria-label="Show photo caption" aria-describedby={captionId} aria-expanded={expanded} aria-controls={captionId} onClick={() => setExpanded((visible) => !visible)}>
        <Image src="/images/photo-study.svg" alt="Illustration study of warm concrete buildings, deep shadows, and a pale blue sky." width={800} height={500} priority />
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
