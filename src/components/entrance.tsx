"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useWorkshopMode } from "@/components/xray/workshop-mode";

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
  const { mode, isTransitioning } = useWorkshopMode();
  const modeRef = useRef(mode);
  const transitioningRef = useRef(isTransitioning);
  const stageRef = useRef<HTMLDivElement>(null);
  const drawingRef = useRef<SVGSVGElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const replayRef = useRef<() => void>(() => {});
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

      try {
        // Keep setup paused and the default-hidden stage out of the way until
        // the complete timeline has been constructed successfully.
        context = gsap.context(() => {}, drawing!);
        context.add(() => {
          timeline = gsap.timeline({ paused: true, onComplete: () => finish() });
          timeline
            .fromTo(strokes, { strokeDashoffset: 1 }, {
              strokeDashoffset: 0, duration: .64, stagger: .022, ease: "power1.inOut",
            }, 0)
            .to(drawing, { y: 26, scale: 1.075, opacity: 0, duration: .55, ease: "power2.in" }, .82)
            .to(stage, { opacity: 0, duration: .63, ease: "power1.inOut" }, .87)
            .from(objects, {
              y: 16, opacity: .35, duration: .5, stagger: .03,
              ease: "power2.out", immediateRender: false,
            }, .85);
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

    replayRef.current = start;
    finishRef.current = () => finish(true);
    document.addEventListener("pointerdown", interrupt, true);
    document.addEventListener("click", interrupt, true);
    document.addEventListener("keydown", interrupt, true);
    reducedMotion.addEventListener("change", preferenceChanged);
    if (!hasSeenEntrance()) start();

    return () => {
      // StrictMode's rehearsal must not consume the first real entrance.
      restore();
      replayRef.current = () => {};
      finishRef.current = () => {};
      document.removeEventListener("pointerdown", interrupt, true);
      document.removeEventListener("click", interrupt, true);
      document.removeEventListener("keydown", interrupt, true);
      reducedMotion.removeEventListener("change", preferenceChanged);
    };
  }, []);

  return (
    <>
      <div className="entrance-stage" ref={stageRef} hidden>
        <div className="entrance-study" aria-hidden="true">
          <p className="entrance-overline">The workshop <span>/</span> An open study</p>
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
                <path className="entrance-vermilion-line" data-draw="" pathLength="1" strokeDasharray="1" d="M107 106H306V174H107Z" />
                <path data-draw="" pathLength="1" strokeDasharray="1" d="M325 110L433 103L438 169L330 176Z" />
                <path className="entrance-muted-line" data-draw="" pathLength="1" strokeDasharray="1" d="M107 189H201V246H107Z" />
                <path data-draw="" pathLength="1" strokeDasharray="1" d="M214 189H342V246H214Z" />
                <path className="entrance-muted-line" data-draw="" pathLength="1" strokeDasharray="1" d="M355 189H438V246H355Z" />
                <path className="entrance-vermilion-line" data-draw="" pathLength="1" strokeDasharray="1" d="M256 283Q277 274 297 283M292 279L297 283L292 288" />
              </g>
              <g className="entrance-drawing-notes" fill="currentColor">
                <text x="117" y="123">01</text><text x="337" y="126">02</text>
                <text x="117" y="206">03</text><text x="224" y="206">04</text><text x="365" y="206">05</text>
                <text x="272" y="330" textAnchor="middle">room to keep rearranging</text>
              </g>
            </svg>
          </div>
          <p className="entrance-annotation"><span aria-hidden="true">↳</span> Setting the table<span className="entrance-annotation-dot">.</span></p>
        </div>
        <button ref={skipRef} className="entrance-skip" type="button" data-entrance-control="" onClick={() => finishRef.current()}>Skip entrance <span aria-hidden="true">↗</span></button>
      </div>
      {mode === "editorial" && (
        <button className="entrance-replay" type="button" data-entrance-control="" onClick={() => replayRef.current()}>Replay entrance <span aria-hidden="true">↺</span></button>
      )}
    </>
  );
}
