"use client";

import Image from "next/image";
import { useState } from "react";
import { MissingScreen } from "./missing-screen";
import { ProjectObject, type TileProps } from "./project-object";

/**
 * The object any project gets until it has an artifact of its own: its first
 * screen in a plain frame, or a drawn, empty plan when there is nothing to show yet.
 */
export function DefaultTile(props: TileProps) {
  const { project } = props;
  const screen = project.media?.[0];
  const [failed, setFailed] = useState(false);

  return (
    <ProjectObject
      {...props}
      className="default-object"
      metadata={<p className="project-status">{project.status}</p>}
      actions={
        <button type="button" className="artifact-link" onClick={() => props.onOpen(project)}>
          About {project.title}
        </button>
      }
    >
      <div className="default-head">
        <h3>{project.title}</h3>
        <p>{project.label}.</p>
      </div>

      {screen && !failed ? (
        <div className="default-screen">
          <Image src={screen.src} alt={screen.alt} fill sizes="(max-width: 800px) 100vw, 40vw" unoptimized onError={() => setFailed(true)} />
        </div>
      ) : (
        <MissingScreen
          className="default-plan"
          label={screen ? "Screen didn’t load" : "No screens yet"}
          detail={screen?.alt}
        />
      )}

      {project.footnote && <p className="project-context">{project.footnote}</p>}
    </ProjectObject>
  );
}

/** A small object for the strip below the table. */
export function ShelfTile(props: TileProps) {
  const { project } = props;
  return (
    <ProjectObject
      {...props}
      className="shelf-object"
      metadata={<p className="project-status">{project.status}</p>}
      actions={
        <button type="button" className="artifact-link" onClick={() => props.onOpen(project)}>
          About {project.title}
        </button>
      }
    >
      <div className="default-head">
        <h3>{project.title}</h3>
        <p>{project.label}.</p>
      </div>
      {project.footnote && <p className="project-context">{project.footnote}</p>}
    </ProjectObject>
  );
}
