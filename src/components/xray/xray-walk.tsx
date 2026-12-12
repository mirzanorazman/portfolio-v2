"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { Project } from "@/content/workshop";
import { MakingOf } from "./making-of";
import { getSpecimenAccent } from "./specimens";

/** How long a section stays current before the specimen follows it. */
export const SETTLE_MS = 120;
/** Below the stage's bottom edge, where a section starts to count as the one in view. */
const LINE_BELOW_STAGE = 140;
/** The strip above the stage. */
const STRIP_HEIGHT = 40;

/** A strip jump in flight: the specimen waits for its target (or the deadline) instead of morphing through each section on the way. */
export type WalkJump = { index: number; until: number };
/** The longest a smooth jump holds the specimen. */
export const JUMP_HOLD_MS = 1000;

export type XRayWalkProps = {
  projects: readonly Project[];
  activeIndex: number;
  /** Called at once when the current section changes (drives the strip). */
  onCurrent: (index: number) => void;
  /** Called after SETTLE_MS of a stable current section (drives the specimen). */
  onSettle: (index: number) => void;
  /** The sticky stage, for the crossing line. */
  stageRef: React.RefObject<HTMLElement | null>;
  /** Set by the stage when a strip tap starts a jump; cleared here once the specimen settles. */
  jumpRef: React.RefObject<WalkJump | null>;
  kickerFor: (project: Project) => string;
  onOpenNotes: (project: Project) => void;
};

/** One section per project, scrolling under the sticky stage. The section that has crossed the line is current. */
export function XRayWalk({
  projects,
  activeIndex,
  onCurrent,
  onSettle,
  stageRef,
  jumpRef,
  kickerFor,
  onOpenNotes,
}: XRayWalkProps): React.JSX.Element {
  const rootRef = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onCurrent, onSettle });
  useEffect(() => {
    handlers.current = { onCurrent, onSettle };
  });

  // Entry: a visitor who left on another project lands on its section, instantly.
  const entryIndex = useRef(activeIndex);
  useLayoutEffect(() => {
    if (entryIndex.current <= 0) return;
    rootRef.current
      ?.querySelectorAll<HTMLElement>("[data-walk]")
      [entryIndex.current]?.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage || typeof IntersectionObserver === "undefined") return;
    const sections = Array.from(root.querySelectorAll<HTMLElement>("[data-walk]"));
    let current = entryIndex.current;
    let timer: number | null = null;
    let observer: IntersectionObserver | null = null;

    // The last section whose top has passed the line; the first before any has.
    const read = (line: number) => {
      let at = 0;
      sections.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= line) at = index;
      });
      if (at === current) return;
      current = at;
      handlers.current.onCurrent(at);
      arm();
    };

    const arm = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = null;
        const jump = jumpRef.current;
        if (jump && current !== jump.index && Date.now() < jump.until) return arm();
        jumpRef.current = null;
        handlers.current.onSettle(current);
      }, SETTLE_MS);
    };

    // A one-pixel band at the line: a section entering or leaving it is the change.
    const observe = () => {
      observer?.disconnect();
      const line = Math.round(STRIP_HEIGHT + stage.getBoundingClientRect().height + LINE_BELOW_STAGE);
      const below = Math.max(0, window.innerHeight - line - 1);
      observer = new IntersectionObserver(() => read(line), {
        rootMargin: `-${line}px 0px -${below}px 0px`,
      });
      sections.forEach((section) => observer?.observe(section));
    };

    observe();
    const resize = new ResizeObserver(observe);
    resize.observe(stage);
    window.addEventListener("resize", observe);
    return () => {
      observer?.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", observe);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [stageRef, jumpRef, projects]);

  return (
    <div ref={rootRef} className="xray-walk">
      {projects.map((project) => {
        const headingId = `xray-walk-${project.id}`;
        return (
          <section
            key={project.id}
            className="xray-walk-section"
            data-walk={project.id}
            aria-labelledby={headingId}
            style={{ "--stage-accent": getSpecimenAccent(project.id).hex } as React.CSSProperties}
          >
            <MakingOf
              project={project}
              kicker={kickerFor(project)}
              headingId={headingId}
              onOpenNotes={onOpenNotes}
            />
          </section>
        );
      })}
    </div>
  );
}
