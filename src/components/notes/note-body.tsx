import Image from "next/image";
import type { NoteBlock } from "@/content/note-types";

const MAX_FIGURE_HEIGHT = 640;

export function NoteBody({ blocks }: { blocks: readonly NoteBlock[] }) {
  return (
    <div className="article-prose">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "paragraph":
            return <p key={index}>{block.text}</p>;
          case "heading":
            return <h2 key={block.id} id={block.id}>{block.text}</h2>;
          case "figure":
            return (
              <figure key={index}>
                <a
                  href={block.src}
                  style={{
                    width: Math.min(block.width, MAX_FIGURE_HEIGHT * (block.width / block.height)),
                    aspectRatio: `${block.width} / ${block.height}`,
                  }}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View full-size image: ${block.alt}`}
                >
                  <Image
                    src={block.src}
                    alt={block.alt}
                    width={block.width}
                    height={block.height}
                    sizes="(max-width: 720px) 100vw, 720px"
                  />
                </a>
                <figcaption>{block.caption}</figcaption>
              </figure>
            );
          case "code":
            return <pre key={index}><code data-language={block.language}>{block.text}</code></pre>;
        }
      })}
    </div>
  );
}
