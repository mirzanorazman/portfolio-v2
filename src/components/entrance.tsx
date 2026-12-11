"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useWorkshopSession } from "@/components/workshop-session";
import { useWorkshopMode } from "@/components/xray/workshop-mode";
import { tablePlan } from "@/components/worktable/table-layout";
import { planBoxPath, type PlanTone } from "@/components/worktable/table-plan";

const PLAN_TONE_CLASS: Record<PlanTone, string | undefined> = {
  accent: "entrance-vermilion-line",
  plain: undefined,
  muted: "entrance-muted-line",
};

/** Objects with their own entrance choreography below; any other object settles in plainly. */
const CHOREOGRAPHED = new Set(["versus", "salaread", "metro", "website"]);

const sessionKey = "workshop:entrance-seen:v1";
let seenInMemory = false;

// Storage can be unavailable even when reading the window property itself.
function hasSeenEntrance() {
  try {
    return seenInMemory || window.sessionStorage.getItem(sessionKey) === "true";
  } catch {
    return seenInMemory;
  }
}

function rememberEntrance() {
  seenInMemory = true;
  try {
    window.sessionStorage.setItem(sessionKey, "true");
  } catch {
    // The current document can still remember completion and support replays.
  }
}

export function Entrance() {
  const { mode, isTransitioning, registerReplayEntrance } = useWorkshopMode();
  const { origin } = useWorkshopSession();
  const modeRef = useRef(mode);
  const transitioningRef = useRef(isTransitioning);
  const stageRef = useRef<HTMLDivElement>(null);
  const drawingRef = useRef<SVGSVGElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const finishRef = useRef<() => void>(() => {});

  useEffect(() => {
    modeRef.current = mode;
    transitioningRef.current = isTransitioning;
    if (mode === "xray" || isTransitioning) {
      finishRef.current();
    }
  }, [mode, isTransitioning]);

  useEffect(() => {
    const stage = stageRef.current;
    const drawing = drawingRef.current;
    const main = document.getElementById("main-content");
    if (!stage || !drawing || !main) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const strokes = Array.from(drawing.querySelectorAll<SVGPathElement>("[data-draw]"));
    let context: gsap.Context | undefined;
    let timeline: gsap.core.Timeline | undefined;
    let active = false;

    function restore() {
      active = false;
      // Hide first, so reverting the stage's opacity never flashes it back on.
      stage!.hidden = true;
      timeline?.kill();
      timeline = undefined;
      context?.revert();
      context = undefined;
    }

    function finish(moveSkipFocus = false) {
      if (!active) return;
      const skipHadFocus = moveSkipFocus && document.activeElement === skipRef.current;
      restore();
      rememberEntrance();
      if (skipHadFocus) main!.focus({ preventScroll: true });
    }

    function start() {
      restore();
      if (modeRef.current === "xray" || transitioningRef.current) return;
      if (reducedMotion.matches) {
        rememberEntrance();
        return;
      }

      const table = document.getElementById("table");
      if (!table) return;
      const objects = Array.from(table.querySelectorAll<HTMLElement>("[data-assemble]"));
      if (objects.length === 0) return;

      const versus = table.querySelector<HTMLElement>('[data-assemble="versus"]');
      const courtLines = Array.from(table.querySelectorAll<SVGPathElement>("[data-court-line]"));
      const shuttle = table.querySelector<SVGGElement>(".badminton-shuttle");
      const photoPrints = Array.from(table.querySelectorAll<HTMLElement>('[data-assemble-kind="photo"] .photo-print'));
      const salareadFrame = table.querySelector<HTMLElement>("[data-salaread-frame]");
      const salareadCallout = table.querySelector<HTMLElement>("[data-salaread-callout]");
      const metro = table.querySelector<HTMLElement>('[data-assemble="metro"]');
      const metroRail = table.querySelector<SVGPathElement>("[data-metro-rail]");
      const wireCells = Array.from(table.querySelectorAll<HTMLElement>("[data-wire-cell]"));
      const fragments = Array.from(table.querySelectorAll<HTMLElement>('[data-assemble-kind="note"]'));
      const pencilMarks = Array.from(document.querySelectorAll<SVGPathElement>("[data-pencil-mark]"));

      try {
        // Keep setup paused and the default-hidden stage out of the way until
        // the complete timeline has been constructed successfully.
        context = gsap.context(() => {}, drawing!);
        context.add(() => {
          timeline = gsap.timeline({ paused: true, onComplete: () => finish() });
          timeline
            .fromTo(
              strokes,
              { strokeDashoffset: 1 },
              { strokeDashoffset: 0, duration: 0.62, stagger: 0.02, ease: "sine.inOut", autoRound: false },
              0,
            )
            .to(drawing, { y: -14, scale: 1.03, opacity: 0, duration: 0.42, ease: "power3.out" }, 0.72)
            .to(stage, { opacity: 0, duration: 0.48, ease: "power2.out" }, 0.74);

          if (versus) {
            timeline.from(
              versus,
              { scale: 0.985, opacity: 0.45, duration: 0.46, ease: "power3.out", immediateRender: false },
              0.76,
            );
          }
          if (courtLines.length > 0) {
            timeline.fromTo(
              courtLines,
              { strokeDashoffset: 1 },
              { strokeDashoffset: 0, duration: 0.52, stagger: 0.04, ease: "power2.out", autoRound: false, immediateRender: false },
              0.78,
            );
          }
          if (shuttle) {
            timeline.from(
              shuttle,
              { x: -12, y: 10, opacity: 0.4, duration: 0.48, ease: "power3.out", immediateRender: false },
              0.82,
            );
          }
          if (photoPrints.length > 0) {
            timeline.from(
              photoPrints,
              { y: 12, rotate: 3.4, opacity: 0.5, stagger: 0.06, duration: 0.5, ease: "power3.out", immediateRender: false },
              0.81,
            );
          }
          if (pencilMarks.length > 0) {
            timeline.fromTo(
              pencilMarks,
              { strokeDashoffset: 1 },
              { strokeDashoffset: 0, duration: 0.56, stagger: 0.08, ease: "power2.out", autoRound: false, immediateRender: false },
              0.86,
            );
          }
          if (salareadFrame) {
            timeline.from(
              salareadFrame,
              { scale: 0.96, y: 10, opacity: 0.4, duration: 0.46, ease: "power3.out", immediateRender: false },
              0.87,
            );
          }
          if (salareadCallout) {
            timeline.from(
              salareadCallout,
              { scale: 0.94, opacity: 0, duration: 0.32, ease: "power3.out", immediateRender: false },
              0.93,
            );
          }
          if (metro) {
            timeline.from(
              metro,
              { y: 10, opacity: 0.45, duration: 0.44, ease: "power3.out", immediateRender: false },
              0.91,
            );
          }
          if (metroRail) {
            timeline.fromTo(
              metroRail,
              { strokeDashoffset: 1 },
              { strokeDashoffset: 0, duration: 0.48, ease: "power2.out", autoRound: false, immediateRender: false },
              0.95,
            );
          }
          if (wireCells.length > 0) {
            timeline.from(
              wireCells,
              { opacity: 0.25, scale: 0.95, stagger: 0.035, duration: 0.34, ease: "power3.out", immediateRender: false },
              0.96,
            );
          }
          if (fragments.length > 0) {
            timeline.from(
              fragments,
              { y: 6, opacity: 0.35, stagger: 0.05, duration: 0.38, ease: "power2.out", immediateRender: false },
              1.04,
            );
          }
          const plainObjects = objects.filter(
            (object) =>
              !CHOREOGRAPHED.has(object.dataset.assemble ?? "") &&
              object.dataset.assembleKind !== "photo" &&
              object.dataset.assembleKind !== "note",
          );
          if (plainObjects.length > 0) {
            timeline.from(
              plainObjects,
              { y: 10, opacity: 0.45, stagger: 0.05, duration: 0.44, ease: "power3.out", immediateRender: false },
              0.98,
            );
          }
        });
        if (!timeline) return restore();
        active = true;
        stage!.hidden = false;
        timeline.play(0);
      } catch {
        // The server-rendered composition always survives animation failure.
        restore();
      }
    }

    function interrupt(event: Event) {
      if (event instanceof KeyboardEvent) {
        if (event.key === "Tab" || event.key === "Escape") {
          finish(true);
          return;
        }
        if (event.key !== "Enter" && event.key !== " ") return;
      }
      const target = event.target;
      if (!(target instanceof Element)) return;
      const control = target.closest("a, button, summary, input, select, textarea, [role='button']");
      if (control && !control.closest("[data-entrance-control]")) finish();
    }

    function preferenceChanged() {
      if (reducedMotion.matches) finish();
    }

    registerReplayEntrance(start);
    finishRef.current = () => finish(true);
    document.addEventListener("pointerdown", interrupt, true);
    document.addEventListener("click", interrupt, true);
    document.addEventListener("keydown", interrupt, true);
    reducedMotion.addEventListener("change", preferenceChanged);
    if (!hasSeenEntrance() && !origin) start();

    return () => {
      // StrictMode's rehearsal must not consume the first real entrance.
      restore();
      registerReplayEntrance(() => {});
      finishRef.current = () => {};
      document.removeEventListener("pointerdown", interrupt, true);
      document.removeEventListener("click", interrupt, true);
      document.removeEventListener("keydown", interrupt, true);
      reducedMotion.removeEventListener("change", preferenceChanged);
    };
  }, [origin, registerReplayEntrance]);

  return (
    <div className="entrance-stage" ref={stageRef} hidden>
      <div className="entrance-study" aria-hidden="true">
        <p className="entrance-overline">Mirza <span>/</span> Workbench</p>
        <div className="entrance-drafting">
          <svg ref={drawingRef} className="entrance-drawing" viewBox="0 0 560 360" fill="none" aria-hidden="true">
            <g className="entrance-registration" stroke="currentColor" strokeWidth="1">
              <path data-draw="" pathLength="1" strokeDasharray="1" d="M58 58H78M68 48V68M474 288H494M484 278V298" />
              <path data-draw="" pathLength="1" strokeDasharray="1" d="M92 310H448M92 306V314M448 306V314" />
            </g>
            <g stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round">
              <path className="entrance-offset" data-draw="" pathLength="1" strokeDasharray="1" d="M106 80H470V280H106Z" />
              <path data-draw="" pathLength="1" strokeDasharray="1" d="M90 64H454V264H90ZM90 90H454" />
              <path className="entrance-muted-line" data-draw="" pathLength="1" strokeDasharray="1" d="M105 77H124M130 77H138M424 77H439" />
              {tablePlan.map((slot) => (
                <path
                  key={slot.key}
                  className={PLAN_TONE_CLASS[slot.tone]}
                  data-draw=""
                  pathLength="1"
                  strokeDasharray="1"
                  d={planBoxPath(slot)}
                />
              ))}
              <path className="entrance-vermilion-line" data-draw="" pathLength="1" strokeDasharray="1" d="M256 283Q277 274 297 283M292 279L297 283L292 288" />
            </g>
            <g className="entrance-drawing-notes" fill="currentColor">
              {tablePlan.map((slot) => (
                <text key={slot.key} x={Math.round(slot.x + 10)} y={Math.round(slot.y + 17)}>{slot.number}</text>
              ))}
              <text x="272" y="330" textAnchor="middle">room to keep rearranging</text>
            </g>
          </svg>
        </div>
        <p className="entrance-annotation"><span aria-hidden="true">↳</span> Setting the table<span className="entrance-annotation-dot">.</span></p>
      </div>
      <button ref={skipRef} className="entrance-skip" type="button" data-entrance-control="" onClick={() => finishRef.current()}>Skip entrance <span aria-hidden="true">→</span></button>
    </div>
  );
}
