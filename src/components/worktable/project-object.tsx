import type { ReactNode } from "react";
import type { NoteSummary } from "@/content/note-types";
import type { Project } from "@/content/workshop";
import { usePhoneAttributes } from "./table-context";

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
  /** Laid under the artifact body, such as the court drawing behind Versus. */
  backdrop?: ReactNode;
  metadata?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
};

/**
 * The shared frame every project object sits in: identity, placement geometry,
 * optional backdrop/metadata/actions, and the object's own interactive artifact.
 */
export function ProjectObject({
  project,
  span,
  className,
  backdrop,
  metadata,
  actions,
  children,
}: ProjectObjectProps) {
  const phone = usePhoneAttributes(project.id);
  return (
    <article
      id={project.id}
      className={["project-object", className].filter(Boolean).join(" ")}
      data-assemble={project.id}
      data-span={span}
      data-sheet={project.sheet ?? "paper"}
      data-state={project.state}
      {...phone}
    >
      {backdrop}
      {metadata}
      {children}
      {actions}
    </article>
  );
}
