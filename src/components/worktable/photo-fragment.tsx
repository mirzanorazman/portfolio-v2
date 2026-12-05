import Image from "next/image";

export function PhotoFragment() {
  return (
    <figure className="photo-object" data-assemble="photo">
      <div className="photo-print">
        <Image src="/images/photo-study.svg" alt="Illustration study of warm concrete buildings, deep shadows, and a pale blue sky." width={800} height={500} priority />
        <span className="photo-print-label">LIGHT, LINES & THE IN-BETWEEN</span>
      </div>
      <figcaption>
        <div><span className="eyebrow">02 / Looking around</span><h3>From the camera roll.</h3></div>
        <span className="photo-disclosure">Photo placeholder <span aria-hidden="true">/</span> illustration study</span>
      </figcaption>
    </figure>
  );
}
