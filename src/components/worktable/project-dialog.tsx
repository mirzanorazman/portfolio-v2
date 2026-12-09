import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { Project, ProjectId } from "@/content/workshop";

type ProjectDialogProps = { project: Project | null; onClose: () => void };

export function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const headingId = useId();
  const [retainedProject, setRetainedProject] = useState<Project | null>(project);
  const [mediaSelection, setMediaSelection] = useState<{ projectId: ProjectId | null; index: number }>({
    projectId: null,
    index: 0,
  });

  if (project && retainedProject !== project) {
    setRetainedProject(project);
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!project || !dialog) return;

    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
      trigger?.focus({ preventScroll: true });
    };
  }, [project]);

  useEffect(() => {
    if (project || !retainedProject) return;
    const timer = window.setTimeout(() => setRetainedProject(null), 220);
    return () => window.clearTimeout(timer);
  }, [project, retainedProject]);

  const activeProject = project ?? retainedProject;
  const mediaList = activeProject?.media ?? [];
  const activeIndex =
    activeProject && mediaSelection.projectId === activeProject.id && mediaSelection.index < mediaList.length
      ? mediaSelection.index
      : 0;
  const activeMedia = mediaList[activeIndex];

  return (
    <dialog
      ref={dialogRef}
      className="project-dialog"
      aria-labelledby={headingId}
      onClose={onClose}
      onTransitionEnd={(event) => {
        if (!project && event.target === dialogRef.current && event.propertyName === "opacity") {
          setRetainedProject(null);
        }
      }}
    >
      {activeProject && (
        <>
          <div className="dialog-topline">
            <span className="eyebrow">Project notes</span>
            <button
              ref={closeRef}
              className="dialog-close"
              type="button"
              aria-label="Close details"
              onClick={() => dialogRef.current?.close()}
            >
              Close <span aria-hidden="true">×</span>
            </button>
          </div>

          <div className="dialog-header-row">
            <div>
              <h2 id={headingId}>{activeProject.title}</h2>
              <p className="dialog-status">{activeProject.status}</p>
            </div>
            {activeProject.liveUrl && (
              <a
                className="dialog-live-link"
                href={activeProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {activeProject.liveLabel ?? activeProject.liveUrl} <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>

          <p className="dialog-summary">{activeProject.summary}</p>

          {activeMedia && (
            <div className="dialog-media">
              <div className="dialog-media-stage">
                <Image
                  key={activeMedia.src}
                  src={activeMedia.src}
                  alt={activeMedia.alt}
                  width={960}
                  height={640}
                  unoptimized
                  className="dialog-media-img"
                />
              </div>
              <p className="dialog-media-caption">{activeMedia.caption}</p>
              {mediaList.length > 1 && (
                <div className="dialog-media-thumbs" role="group" aria-label={`${activeProject.title} screenshots`}>
                  {mediaList.map((item, index) => (
                    <button
                      key={item.src}
                      type="button"
                      className="dialog-media-thumb"
                      aria-pressed={index === activeIndex}
                      onClick={() => setMediaSelection({ projectId: activeProject.id, index })}
                    >
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <span>{item.caption}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="dialog-making-note">
            <h3>Making note</h3>
            <p>{activeProject.makingNote}</p>
          </div>
        </>
      )}
    </dialog>
  );
}
