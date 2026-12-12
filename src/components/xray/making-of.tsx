import type { Project } from "@/content/workshop";

export type MakingOfProps = {
  project: Project;
  kicker: string;
  headingId: string;
  headingLevel?: 2 | 3;
  onOpenNotes: (project: Project) => void;
};

export function MakingOf({
  project,
  kicker,
  headingId,
  headingLevel = 2,
  onOpenNotes,
}: MakingOfProps) {
  const makingOf = project.makingOf ?? [];
  const Heading = headingLevel === 3 ? "h3" : "h2";
  return (
    <>
      <p className="xray-making-kicker">
        <span className="xray-stage-dot" aria-hidden="true" />
        <span>{kicker}</span>
      </p>
      <Heading id={headingId} className="xray-making-title">
        {project.title}
      </Heading>
      <p className="xray-making-summary">{project.label}</p>
      <div className="xray-making-note">
        <p className="xray-making-note-label">Making of</p>
        {makingOf.length > 0 ? (
          <ul data-testid="xray-making-log">
            {makingOf.map((line) => (
              <li key={line} className="xray-making-summary">
                {line}
              </li>
            ))}
          </ul>
        ) : (
          <p>{project.makingNote}</p>
        )}
      </div>
      <div className="xray-making-actions">
        <button
          type="button"
          className="xray-notes-trigger"
          aria-label={`Notes on ${project.title}`}
          onClick={() => onOpenNotes(project)}
        >
          Notes <span aria-hidden="true">+</span>
        </button>
        {project.liveUrl && (
          <a
            className="xray-live-link"
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {project.liveLabel ?? project.liveUrl} <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </>
  );
}
