"use client";

import type { Project } from "@/content/workshop";

type WebsiteTileProps = {
  project: Project;
  onOpen: (project: Project) => void;
};

export function WebsiteTile({ project, onOpen }: WebsiteTileProps) {
  return (
    <article className="project-object website-object" data-assemble="website">
      <div className="object-topline">
        <span>05 / Meta</span>
        <span>v0.2</span>
      </div>

      <div className="wireframe-box" aria-hidden="true">
        <div className="wire-dim">
          <span>12-COL GRID</span>
          <span>26PX GAP</span>
        </div>
        <div className="wire-grid">
          <div className="wire-cell wire-c1" data-wire-cell="">01</div>
          <div className="wire-cell wire-c2" data-wire-cell="">02</div>
          <div className="wire-cell wire-c3" data-wire-cell="">03</div>
          <div className="wire-cell wire-c4" data-wire-cell="">04</div>
          <div className="wire-cell wire-c5" data-wire-cell="">05</div>
        </div>
        <div className="wire-note">← you are inside cell 05</div>
      </div>

      <div className="website-copy">
        <h3>{project.title}</h3>
        <p>{project.label}.</p>
      </div>

      <div className="tile-footer website-footer">
        <span className="tile-footer-note">Still rearranging</span>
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
