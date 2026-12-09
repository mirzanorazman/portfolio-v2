"use client";

import { notebookEntries, projectById, type Project } from "@/content/workshop";
import { useOptionalWorkshopMode } from "@/components/xray/workshop-mode";

export function Notebook() {
  const workshop = useOptionalWorkshopMode();

  return (
    <section id="notebook" className="notebook-section" aria-labelledby="notebook-heading">
      <div className="section-heading">
        <h2 id="notebook-heading">Notebook.</h2>
        <span className="heading-rule" />
      </div>
      <div className="notebook-entries">
        {notebookEntries.map((entry, index) => {
          const relatedProjects = (entry.relatedProjectIds ?? [])
            .map((id) => projectById[id])
            .filter((project): project is Project => Boolean(project));

          return (
            <details className="notebook-entry" key={entry.id}>
              <summary>
                <span className="notebook-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="notebook-kind">
                  <span>{entry.kind}</span>
                  {(entry.draft || entry.updated) && (
                    <span className="notebook-meta-sub">
                      {[entry.draft ? "Draft" : null, entry.updated ?? null].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </span>
                <span className="notebook-title">{entry.title}</span>
                <span className="notebook-indicator" aria-hidden="true">+</span>
              </summary>
              <div className="notebook-preview">
                <p className="eyebrow">Draft preview</p>
                <p className="notebook-excerpt">{entry.excerpt}</p>
                {relatedProjects.length > 0 && (
                  <div className="notebook-related" aria-label="Related projects on the table">
                    <span className="notebook-related-label">On the table:</span>
                    {relatedProjects.map((project) => (
                      <button
                        key={project.id}
                        type="button"
                        className="notebook-project-link"
                        onClick={() => workshop?.openProject(project)}
                      >
                        {project.title} <span aria-hidden="true">+</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
