"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useWorkshopSession } from "@/components/workshop-session";
import { salareadViews, type SalareadViewId } from "@/content/workshop";
import { MissingScreen, useFailedScreens } from "./missing-screen";
import { ProjectObject, type TileProps } from "./project-object";

/**
 * Salaread, laid as a hand of three phones. The chosen time sits in front; the
 * past fans out to its left and the future to its right, so switching views
 * shuffles the deck along the direction time runs.
 */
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

  return (
    <ProjectObject
      {...props}
      className="salaread-object"
      actions={
        <div className="salaread-actions">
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
            className="artifact-link"
            onClick={() => props.onOpen(project, activeViewIndex)}
          >
            Open Salaread prototype
          </button>
        </div>
      }
    >
      {/* The pills are the control. A card behind the front one is a pointer shortcut to the same switch,
          so it stays out of the tab order and the accessibility tree; only the front screen is described. */}
      <div className="salaread-deck" data-salaread-frame="">
        {salareadViews.map((view, index) => {
          const offset = index - activeViewIndex;
          const isFront = offset === 0;
          return (
            <div
              key={view.id}
              className="salaread-card"
              data-front={isFront ? "" : undefined}
              aria-hidden={isFront ? undefined : true}
              style={{ "--deck-offset": offset, "--deck-depth": Math.abs(offset) } as CSSProperties}
              onClick={isFront ? undefined : () => setViewId(view.id)}
            >
              {failedScreens.has(view.src) ? (
                <MissingScreen label="Screen didn’t load" detail={view.alt} />
              ) : (
                <Image
                  src={view.src}
                  alt={isFront ? view.alt : ""}
                  width={420}
                  height={910}
                  unoptimized
                  className="salaread-screen-img"
                  onError={() => markFailed(view.src)}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="salaread-head">
        <p className="project-status">
          In progress · <span className="salaread-callout" data-salaread-callout="">{activeView.callout}</span>
        </p>
        <h3>{project.title}</h3>
        <p>{project.label}.</p>
      </div>
    </ProjectObject>
  );
}
