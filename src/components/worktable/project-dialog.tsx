import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { Project, ProjectId } from "@/content/workshop";
import { MissingScreen, useFailedScreens } from "./missing-screen";

export type ProjectDialogProps = {
  project: Project | null;
  initialMediaIndex?: number;
  onClose: () => void;
  onReplayEntrance?: () => void;
  onReplayTeardown?: () => void;
  teardownReplayDisabled?: boolean;
};

export function ProjectDialog({
  project,
  initialMediaIndex,
  onClose,
  onReplayEntrance,
  onReplayTeardown,
  teardownReplayDisabled,
}: ProjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const [retainedProject, setRetainedProject] = useState<Project | null>(project);
  const [prevOpen, setPrevOpen] = useState<{ project: Project | null; initialMediaIndex: number | undefined }>({
    project,
    initialMediaIndex,
  });
  const [mediaSelection, setMediaSelection] = useState<{ projectId: ProjectId | null; index: number }>({
    projectId: project?.id ?? null,
    index: initialMediaIndex ?? 0,
  });

  if (project !== prevOpen.project || initialMediaIndex !== prevOpen.initialMediaIndex) {
    setPrevOpen({ project, initialMediaIndex });
    if (project) {
      setRetainedProject(project);
      setMediaSelection({ projectId: project.id, index: initialMediaIndex ?? 0 });
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!project || !dialog) return;

    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    headingRef.current?.focus();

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
    activeProject &&
    mediaSelection.projectId === activeProject.id &&
    mediaSelection.index >= 0 &&
    mediaSelection.index < mediaList.length
      ? mediaSelection.index
      : 0;
  const activeMedia = mediaList[activeIndex];
  const [failedScreens, markFailed] = useFailedScreens();
  const [loadedScreens, setLoadedScreens] = useState<string[]>([]);
  const mediaLoading = Boolean(
    activeMedia && !loadedScreens.includes(activeMedia.src) && !failedScreens.has(activeMedia.src),
  );

  return (
    <dialog
      ref={dialogRef}
      className="project-dialog"
      aria-labelledby={headingId}
      onClose={onClose}
      onClick={(event) => {
        const dialog = dialogRef.current;
        if (!dialog || event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isBackdrop =
          rect.width === 0 ||
          rect.height === 0 ||
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom;
        if (isBackdrop) dialog.close();
      }}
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
              <h2 ref={headingRef} id={headingId} tabIndex={-1}>
                {activeProject.title}
              </h2>
              <p className="dialog-status">
                <span>{activeProject.status}</span>
                {activeProject.updated && (
                  <span className="dialog-updated"> · Updated {activeProject.updated}</span>
                )}
              </p>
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
            {activeProject.id === "website" && (onReplayEntrance || onReplayTeardown) && (
              <div className="dialog-replay-actions">
                {onReplayEntrance && (
                  <button
                    type="button"
                    className="dialog-replay-button"
                    onClick={() => {
                      dialogRef.current?.close();
                      onReplayEntrance();
                    }}
                  >
                    Replay entrance <span aria-hidden="true">↺</span>
                  </button>
                )}
                {onReplayTeardown && (
                  <button
                    type="button"
                    className="dialog-replay-button"
                    disabled={teardownReplayDisabled}
                    onClick={() => {
                      dialogRef.current?.close();
                      onReplayTeardown();
                    }}
                  >
                    Replay X-Ray teardown <span aria-hidden="true">↺</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <p className="dialog-summary">{activeProject.summary}</p>

          <div className="dialog-making-note">
            <h3>Making note</h3>
            <p>{activeProject.makingNote}</p>
          </div>

          {activeMedia && (
            <div className="dialog-media">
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
                      <span>{item.shortLabel ?? item.caption}</span>
                    </button>
                  ))}
                </div>
              )}
              <div
                className="dialog-media-stage"
                data-orientation={activeMedia.orientation ?? "landscape"}
                aria-busy={mediaLoading}
              >
                {mediaLoading && (
                  <span className="dialog-media-loading" role="status">
                    Loading screen…
                  </span>
                )}
                {failedScreens.has(activeMedia.src) ? (
                  <MissingScreen label="Screen didn’t load" detail={activeMedia.alt} />
                ) : (
                  <Image
                    key={activeMedia.src}
                    src={activeMedia.src}
                    alt={activeMedia.alt}
                    width={960}
                    height={640}
                    unoptimized
                    className="dialog-media-img"
                    onLoad={() =>
                      setLoadedScreens((previous) =>
                        previous.includes(activeMedia.src) ? previous : [...previous, activeMedia.src],
                      )
                    }
                    onError={() => markFailed(activeMedia.src)}
                  />
                )}
              </div>
              <p className="dialog-media-caption">{activeMedia.caption}</p>
              <a
                className="artifact-link"
                href={activeMedia.src}
                target="_blank"
                rel="noopener noreferrer"
              >
                View full-size image
              </a>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
