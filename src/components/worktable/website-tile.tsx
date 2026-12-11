"use client";

import { useOptionalWorkshopMode } from "@/components/xray/workshop-mode";
import { ProjectObject, type TileProps } from "./project-object";

export function WebsiteTile(props: TileProps) {
  const workshop = useOptionalWorkshopMode();

  return (
    <ProjectObject {...props} className="website-object">
      <h3 className="visually-hidden">This website</h3>
      <button
        id="website-xray-button"
        type="button"
        className="website-entrance"
        aria-label="This website: Show underneath — enter X-Ray"
        disabled={!workshop || workshop.isTransitioning}
        onClick={() => workshop?.enterXRay("website")}
      >
        <span className="website-shadow" aria-hidden="true" />
        <span className="website-sheet">
          <span className="website-title">This website</span>
          <span className="website-subtitle">Still rearranging.</span>
        </span>
        <span className="website-shadow-words" aria-hidden="true">
          Show underneath
        </span>
      </button>
    </ProjectObject>
  );
}
