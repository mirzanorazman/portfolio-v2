import { useEffect, useId, useRef } from "react";
import type { Project } from "@/content/workshop";

type ProjectDialogProps = { project: Project | null; onClose: () => void };

export function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const headingId = useId();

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

  return (
    <dialog ref={dialogRef} className="project-dialog" aria-labelledby={headingId} onClose={onClose}>
      {project && (
        <>
          <div className="dialog-topline">
            <span className="eyebrow">A little more about this one</span>
            <button ref={closeRef} className="dialog-close" type="button" aria-label="Close details" onClick={() => dialogRef.current?.close()}>
              Close <span aria-hidden="true">×</span>
            </button>
          </div>
          <h2 id={headingId}>{project.title}</h2>
          <p className="dialog-status">{project.status}</p>
          <p className="dialog-summary">{project.summary}</p>
          <div className="dialog-making-note"><h3>Making note</h3><p>{project.makingNote}</p></div>
        </>
      )}
    </dialog>
  );
}
