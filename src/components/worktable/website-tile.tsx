"use client";

import type { CSSProperties } from "react";
import { ProjectObject, type TileProps } from "./project-object";
import { useTableCells } from "./table-context";
import { planItems } from "./table-plan";

export function WebsiteTile(props: TileProps) {
  const { project, number } = props;
  const cells = planItems(useTableCells());

  return (
    <ProjectObject {...props} className="website-object" footerClassName="website-footer">
      <div className="wireframe-box" aria-hidden="true">
        <div className="wire-dim">
          <span className="wire-dim-desktop">
            <span>12-COL GRID</span>
            <span>26PX GAP</span>
          </span>
          <span className="wire-dim-mobile">
            <span>1-COL STACK</span>
            <span>20PX GAP</span>
          </span>
        </div>
        <div className="wire-grid">
          {cells.map((cell) => (
            <div
              key={cell.key}
              className="wire-cell"
              data-wire-cell=""
              data-wire-tone={cell.tone}
              data-wire-self={cell.key === project.id ? "" : undefined}
              style={{ "--wire-span": cell.span } as CSSProperties}
            >
              {cell.number}
            </div>
          ))}
        </div>
        <div className="wire-note">← you are inside cell {number}</div>
      </div>

      <div className="website-copy">
        <h3>{project.title}</h3>
        <p>{project.label}.</p>
      </div>
    </ProjectObject>
  );
}
