"use client";

import Image from "next/image";
import { useState } from "react";
import { salareadViews, type Project, type SalareadViewId } from "@/content/workshop";

type SalareadTileProps = {
  project: Project;
  onOpen: (project: Project) => void;
};

export function SalareadTile({ project, onOpen }: SalareadTileProps) {
  const [viewId, setViewId] = useState<SalareadViewId>("present");
  const activeView = salareadViews.find((view) => view.id === viewId) ?? salareadViews[1];

  return (
    <article className="project-object salaread-object" data-assemble="salaread">
      <div className="object-topline">
        <span>03 / Finance app</span>
        <span className="salaread-ver">v0.4 · WIP</span>
      </div>

      <div className="salaread-head">
        <h3>{project.title}</h3>
        <p>{project.label}.</p>
      </div>

      <div className="salaread-stage">
        <div className="salaread-frame-wrap">
          <span key={activeView.id} className="dev-callout" data-salaread-callout="">
            ← {activeView.callout}
          </span>
          <div className="salaread-proto-frame" data-salaread-frame="">
            <Image
              key={activeView.id}
              src={activeView.src}
              alt={activeView.alt}
              width={420}
              height={910}
              unoptimized
              className="salaread-screen-img"
            />
          </div>
        </div>
      </div>

      <div className="tile-footer salaread-footer">
        <div className="salaread-switcher" role="group" aria-label="Salaread prototype views">
          {salareadViews.map((view) => (
            <button
              key={view.id}
              type="button"
              className="salaread-pill"
              aria-pressed={view.id === activeView.id}
              onClick={() => setViewId(view.id)}
            >
              {view.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="tile-notes-trigger"
          aria-label={`Explore ${project.title}`}
          onClick={() => onOpen(project)}
        >
          Notes <span aria-hidden="true">↗</span>
        </button>
      </div>
    </article>
  );
}
