"use client";

import Image from "next/image";
import { useWorkshopSession } from "@/components/workshop-session";
import { salareadViews, type SalareadViewId } from "@/content/workshop";
import { MissingScreen, useFailedScreens } from "./missing-screen";
import { ProjectObject, type TileProps } from "./project-object";

export function SalareadTile(props: TileProps) {
  const { project } = props;
  const { home, patchHome } = useWorkshopSession();
  const foundIndex = salareadViews.findIndex((view) => view.id === home.salareadView);
  const activeViewIndex = foundIndex >= 0 ? foundIndex : 1;
  const activeView = salareadViews[activeViewIndex];
  const [failedScreens, markFailed] = useFailedScreens();

  function setViewId(salareadView: SalareadViewId) {
    patchHome({ salareadView });
  }

  const switcher = (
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
  );

  return (
    <ProjectObject
      {...props}
      className="salaread-object"
      metadata={<p className="project-status">In progress</p>}
      actions={
        <button
          type="button"
          className="artifact-link"
          onClick={() => props.onOpen(project, activeViewIndex)}
        >
          Open Salaread prototype
        </button>
      }
    >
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
            {failedScreens.has(activeView.src) ? (
              <MissingScreen label="Screen didn’t load" detail={activeView.alt} />
            ) : (
              <Image
                key={activeView.id}
                src={activeView.src}
                alt={activeView.alt}
                width={420}
                height={910}
                unoptimized
                className="salaread-screen-img"
                onError={() => markFailed(activeView.src)}
              />
            )}
          </div>
        </div>
      </div>

      {switcher}
    </ProjectObject>
  );
}
