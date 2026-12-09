"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { planBoxes, tracedRect, type PlanBox, type ViewportRect } from "./teardown";
import type { TeardownState } from "./use-teardown";

type DrawnBox = PlanBox & {
  /** The card's rect when it was on screen at the press. */
  card: ViewportRect | null;
};

const numberAt = (rect: ViewportRect) => ({ x: rect.x + 7, y: rect.y + 14 });
const rectAttrs = ({ x, y, width, height }: ViewportRect) => ({ x, y, width, height });

/** Trace the cards in view where they sit, draw the others in place, and gather them into the plan. */
function drawPlan(boxes: DrawnBox[]) {
  // The traced cards shrink away first, so the others are not drawn across them.
  // Everything settles by about 750ms: a slow first frame can eat into the beat.
  const drawnFrom = boxes.some((box) => box.card) ? 0.35 : 0;
  boxes.forEach((box, index) => {
    const rect = `[data-card="${box.id}"]`;
    const number = `[data-number="${box.id}"]`;
    const at = (box.card ? 0 : drawnFrom) + index * 0.03;
    // autoRound off: rounding would turn this 1-to-0 draw into a jump.
    gsap.to(rect, { strokeDashoffset: 0, duration: 0.3, delay: at, ease: "power1.inOut", autoRound: false });
    gsap.to(number, { opacity: 1, duration: 0.25, delay: at + 0.15 });
    if (!box.card) return;
    const travel = { duration: 0.42, delay: 0.3, ease: "power2.inOut" };
    gsap.to(rect, { attr: rectAttrs(box), "--tilt": `${box.tilt}deg`, ...travel });
    gsap.to(number, { attr: numberAt(box), ...travel });
  });
  gsap.fromTo(
    ".xray-teardown-caption",
    { opacity: 0, y: 8 },
    { opacity: 1, y: 0, duration: 0.4, delay: drawnFrom, ease: "power2.out" },
  );
}

/** Boxes 02–05 drift out and fade; box 01 moves to the stage and opens into particles. */
function openPlan(boxes: DrawnBox[], origin: ViewportRect | null, centre: { x: number; y: number }) {
  gsap.to(".xray-teardown-caption", { opacity: 0, y: -4, duration: 0.28, ease: "power2.out" });
  boxes.forEach((box) => {
    const parts = [`[data-card="${box.id}"]`, `[data-number="${box.id}"]`];
    if (!box.accent) {
      gsap.to(parts, {
        x: (box.x + box.width / 2 - centre.x) * 0.8,
        y: (box.y + box.height / 2 - centre.y) * 1.4,
        opacity: 0,
        duration: 1.1,
        ease: "power1.inOut",
      });
      return;
    }
    if (origin) {
      const travel = { duration: 0.6, ease: "power2.inOut" };
      gsap.to(parts[0], { attr: rectAttrs(origin), ...travel });
      gsap.to(parts[1], { attr: numberAt(origin), ...travel });
    }
    // Fades as the particles leave it, which starts at 600ms.
    gsap.to(parts, { opacity: 0, duration: 0.7, delay: 0.65, ease: "power1.in" });
  });
}

/** The sheet over the page during the first entry into X-Ray. */
export function TeardownOverlay({ teardown }: { teardown: TeardownState }): React.JSX.Element {
  const { phase, cards, origin, labels } = teardown;
  // Measured once: a resize ends the teardown.
  const [viewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const boxes = useMemo<DrawnBox[]>(
    () =>
      planBoxes(viewport).map((box, index) => ({
        ...box,
        card: tracedRect(cards[index] ?? null, viewport),
      })),
    [viewport, cards],
  );
  const listNames = viewport.width <= 800;
  const planBottom = Math.max(...boxes.map((box) => box.y + box.height));

  const rootRef = useRef<HTMLDivElement>(null);
  const namesRef = useRef<HTMLUListElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const animationRef = useRef<gsap.Context | null>(null);

  useLayoutEffect(() => {
    skipRef.current?.focus({ preventScroll: true });
    const animation = gsap.context(() => {}, rootRef.current!);
    animationRef.current = animation;
    return () => animation.revert();
  }, []);

  // `origin` arrives in the same update as "separate", so each beat starts once.
  useLayoutEffect(() => {
    animationRef.current?.add(() => {
      if (phase === "draw") drawPlan(boxes);
      if (phase === "separate") {
        openPlan(boxes, origin, { x: viewport.width / 2, y: viewport.height / 2 });
      }
    });
  }, [phase, origin, boxes, viewport]);

  // On a narrow screen the names are a list under the shuttlecock's canvas.
  useLayoutEffect(() => {
    const names = namesRef.current;
    const canvas = document.querySelector(".xray-canvas-layer");
    if (listNames && names && canvas) names.style.top = `${canvas.getBoundingClientRect().bottom}px`;
  }, [listNames, labels]);

  return (
    <div ref={rootRef} className="xray-teardown" data-testid="xray-teardown" data-phase={phase}>
      <div className="xray-teardown-sheet" aria-hidden="true" />
      <div className="xray-veil-grid xray-teardown-grid" aria-hidden="true" />

      <svg
        className="xray-teardown-drawing"
        width={viewport.width}
        height={viewport.height}
        fill="none"
        aria-hidden="true"
      >
        {boxes.map((box) => {
          const start = box.card ?? box;
          return (
            <g key={box.id}>
              <rect
                data-testid="teardown-box"
                data-card={box.id}
                data-traced={box.card ? "true" : "false"}
                data-accent={box.accent ? "true" : "false"}
                {...rectAttrs(start)}
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset="1"
                style={{ "--tilt": `${box.card ? 0 : box.tilt}deg` } as React.CSSProperties}
              />
              <text data-number={box.id} {...numberAt(start)}>
                {box.number}
              </text>
            </g>
          );
        })}
      </svg>
      <p
        className="entrance-annotation xray-teardown-caption"
        style={{ top: planBottom + 34 }}
        aria-hidden="true"
      >
        <span>↳</span> Taking it apart<span className="entrance-annotation-dot">.</span>
      </p>

      <ul
        ref={namesRef}
        className="xray-teardown-names"
        data-layout={listNames ? "list" : "around"}
        aria-hidden="true"
      >
        {labels.map((label, index) => (
          <li
            key={label.id}
            className="xray-teardown-name"
            data-side={label.side}
            style={{ left: label.x, top: label.y, "--label-index": index } as React.CSSProperties}
          >
            <span>{label.name}</span>
          </li>
        ))}
      </ul>

      {/* `useTeardown` listens for every click and key, this button's included. */}
      <button ref={skipRef} type="button" className="entrance-skip">
        Skip teardown <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
