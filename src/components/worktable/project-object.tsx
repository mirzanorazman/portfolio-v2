import type { ReactNode } from "react";
import type { NoteSummary } from "@/content/note-types";
import { PROJECT_STATE_LABEL, type Project } from "@/content/workshop";

export type TileProps = {
  project: Project;
  story?: NoteSummary;
  /** Two-digit table number. */
  number: string;
  span: number;
  onOpen: (project: Project, initialMediaIndex?: number) => void;
};

type ProjectObjectProps = TileProps & {
  className?: string;
  /** Laid under the topline, such as the court drawing behind Versus. */
  backdrop?: ReactNode;
  /** Replaces the footnote at the start of the footer, such as a view switcher. */
  footerStart?: ReactNode;
  footerClassName?: string;
  children: ReactNode;
};

/**
 * The shared frame every project object sits in: a numbered mono topline with
 * the project's state, the object's own artifact, and a footer with a note and
 * the Notes button. The artifact inside stays interactive; the frame never
 * becomes one big click target.
 */
export function ProjectObject({
  project,
  number,
  span,
  onOpen,
  className,
  backdrop,
  footerStart,
  footerClassName,
  children,
}: ProjectObjectProps) {
  return (
    <article
      className={["project-object", className].filter(Boolean).join(" ")}
      data-assemble={project.id}
      data-span={span}
      data-sheet={project.sheet ?? "paper"}
      data-state={project.state}
    >
      {backdrop}

      <div className="object-topline">
        <span>
          {number} / {project.tag}
        </span>
        <span className="object-state">
          {project.version && <span className="object-version">{project.version}</span>}
          <span className="status-dot">{PROJECT_STATE_LABEL[project.state]}</span>
        </span>
      </div>

      {children}

      <div className={["tile-footer", footerClassName].filter(Boolean).join(" ")}>
        {footerStart ??
          (project.liveUrl ? (
            <a
              className="tile-footer-note tile-footer-link"
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {project.footnote ?? project.liveLabel ?? project.liveUrl} <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span className="tile-footer-note">{project.footnote}</span>
          ))}
        <button
          type="button"
          className="tile-notes-trigger"
          aria-label={`Notes on ${project.title}`}
          onClick={() => onOpen(project)}
        >
          Notes <span aria-hidden="true">+</span>
        </button>
      </div>
    </article>
  );
}
