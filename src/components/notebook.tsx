import { ArticleLink } from "@/components/notes/article-link";
import type { NoteSummary } from "@/content/note-types";

export function Notebook({ notes }: { notes: readonly NoteSummary[] }) {
  return (
    <section id="notebook" className="notebook-section" aria-labelledby="notebook-heading">
      <div className="section-heading">
        <h2 id="notebook-heading">Notebook.</h2>
      </div>
      {notes.length > 0 ? (
        <div className="notebook-entries">
          {notes.map((note) => (
            <div className="notebook-entry" key={note.slug}>
              <p className="notebook-meta">
                {note.kind}
                {note.publishedAt && (
                  <> · <time dateTime={note.publishedAt}>{note.publishedAt}</time></>
                )}
              </p>
              <h3>
                <ArticleLink
                  slug={note.slug}
                  source="notebook"
                  id={`notebook-${note.slug}-link`}
                  className="notebook-title"
                >
                  {note.title}
                </ArticleLink>
              </h3>
              <p className="notebook-excerpt">{note.summary}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="notebook-empty">
          <p className="notebook-empty-status">
            <span className="notebook-empty-dot" aria-hidden="true" />
            Page one · in draft
          </p>
          <p className="notebook-empty-title">
            Saving this corner for how things were actually made.
          </p>
          <p className="notebook-empty-copy">
            Notes stay off the page until there’s a real story behind them. Check back when the ink dries.
          </p>
        </div>
      )}
    </section>
  );
}
