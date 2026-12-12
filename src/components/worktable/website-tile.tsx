"use client";

import type { CSSProperties } from "react";
import { useOptionalWorkshopMode } from "@/components/xray/workshop-mode";
import { ProjectObject, type TileProps } from "./project-object";
import { useTableCells } from "./table-context";
import { phonePlanSlots, planItems } from "./table-plan";

/**
 * This website, drawn as the table it sits on. The map is read from the live
 * table plan, so pointing at any object on the table lights its cell here.
 */
export function WebsiteTile(props: TileProps) {
  const { project } = props;
  const workshop = useOptionalWorkshopMode();
  const placed = useTableCells();
  const cells = planItems(placed);

  // Both directions are built only from table-plan keys, never from visitors.
  // Forward: pointing at an object (or keyboard focus inside it) puts a red-pencil
  // ring on its cell. Reverse: pointing at a cell frames the real object on the table.
  const lit = (state: string) =>
    cells
      .map((cell) => `.worktable-grid:has([data-assemble="${cell.key}"]${state}) .wire-cell[data-wire-key="${cell.key}"]`)
      .join(",");
  const framed = cells
    .map((cell) => `.worktable-grid:has(.wire-cell[data-wire-key="${cell.key}"]:hover) [data-assemble="${cell.key}"]`)
    .join(",");
  const targets = cells.map((cell) => `.worktable-grid [data-assemble="${cell.key}"]`).join(",");
  // On a phone the map is the phone bench; the strip publishes the piece in view as html[data-table-at].
  const tablePhonePlan = phonePlanSlots(placed, { width: 100, rowHeight: 20, gap: 4 });
  const phoneSlots = new Map(tablePhonePlan.slots.map((slot) => [slot.key, slot]));
  const phoneHeight = tablePhonePlan.height || 100;
  const atRules = cells
    .map((cell) => `html[data-table-at="${cell.key}"] .wire-cell[data-wire-key="${cell.key}"] { outline-color: var(--accent); transition-duration: 140ms; }`)
    .join("\n");
  const litStyle = "{ border-color: var(--accent); outline-color: var(--accent); transition-duration: 140ms; }";
  const lightRules = cells.length
    ? `:where(${targets}) { outline: 1.5px solid transparent; outline-offset: 4px; transition: outline-color 100ms var(--ease-out); }
@media (hover: hover) and (pointer: fine) { ${lit(":hover")} ${litStyle} ${framed} { outline-color: var(--accent); transition-duration: 140ms; } }
${lit(" :focus-visible")} ${litStyle}
@media (max-width: 540px) { ${atRules} }
@media (prefers-reduced-motion: reduce) { :where(${targets}) { transition: none; } .wire-cell { transition: none; } }`
    : "";

  return (
    <ProjectObject
      {...props}
      className="website-object"
      actions={
        <div className="website-actions">
          <button
            id="website-xray-button"
            type="button"
            className="artifact-link website-xray-link"
            aria-label="Show underneath: enter X-Ray"
            disabled={!workshop || workshop.isTransitioning}
            onClick={() => workshop?.enterXRay("website")}
          >
            Show underneath <span aria-hidden="true">↘</span>
          </button>
        </div>
      }
    >
      {lightRules && (
        <style>{lightRules}</style>
      )}

      <span className="website-tape" aria-hidden="true" />
      {/* Drawn in the entrance sketch's hand: pencil outlines, table numbers, a red ring round this tile. */}
      <div id="website-map" className="wire-grid" aria-hidden="true" style={{ "--phone-map-ratio": `${100 / phoneHeight}` } as CSSProperties}>
        {cells.map((cell) => {
          const slot = phoneSlots.get(cell.key);
          return (
          <div
            key={cell.key}
            className="wire-cell"
            data-wire-key={cell.key}
            data-wire-tone={cell.tone}
            data-wire-num={cell.number}
            data-wire-self={cell.key === project.id ? "" : undefined}
            style={
              {
                "--wire-span": cell.span,
                ...(slot && {
                  "--phone-x": `${slot.x}%`,
                  "--phone-y": `${(slot.y / phoneHeight) * 100}%`,
                  "--phone-w": `${slot.width}%`,
                  "--phone-h": `${(slot.height / phoneHeight) * 100}%`,
                  "--phone-tilt": `${slot.tilt}deg`,
                }),
              } as CSSProperties
            }
          />
          );
        })}
      </div>
      <p className="website-here" aria-hidden="true">you are here</p>

      <div className="website-caption">
        <h3>
          <button type="button" className="website-title" aria-label={`About ${project.title}`} onClick={() => props.onOpen(project)}>
            {project.title}
          </button>
        </h3>
        <p>{project.label}.</p>
      </div>
    </ProjectObject>
  );
}
