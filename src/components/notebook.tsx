import { notebookEntries } from "@/content/workshop";

export function Notebook() {
  return (
    <section id="notebook" className="notebook-section" aria-labelledby="notebook-heading">
      <div className="section-heading">
        <h2 id="notebook-heading">The notebook.</h2>
        <span className="heading-rule" />
        <span className="eyebrow">Thinking out loud, occasionally</span>
      </div>
      <div className="notebook-entries">
        {notebookEntries.map((entry, index) => (
          <details className="notebook-entry" key={entry.id}>
            <summary>
              <span className="notebook-number">{String(index + 1).padStart(2, "0")}</span>
              <span className="notebook-kind">{entry.kind}</span>
              <span className="notebook-title">{entry.title}</span>
              <span className="notebook-indicator" aria-hidden="true">
                <span className="notebook-plus">+</span>
                <span className="notebook-minus">−</span>
              </span>
            </summary>
            <div className="notebook-preview">
              <p className="eyebrow">Draft preview</p>
              <p>{entry.excerpt}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
