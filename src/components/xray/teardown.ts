/**
 * Numbers and geometry for the first entry into X-Ray, the teardown.
 * No React and no `three`: this ships with the first page load.
 */
import type { SpecimenPieceId } from "./specimens";
import { tablePlan, tablePlanKeys } from "@/components/worktable/table-layout";
import { PLAN_AREA, type PlanSlot } from "@/components/worktable/table-plan";

export const TEARDOWN_TIMING = {
  coverMs: 400,
  drawMs: 900,
  separateMs: 1500,
  holdMs: 1400,
  closeMs: 1000,
  arriveMs: 500,
  /** The longest the drawn plan waits for the 3D canvas. */
  waitLimitMs: 4000,
} as const;

export const TEARDOWN_SESSION_KEY = "workshop:teardown-seen:v1";

/** The table's drawn objects in table order (`data-assemble` values), from the content list. */
export const TEARDOWN_CARDS: readonly string[] = tablePlanKeys;
export type TeardownCardId = string;

export type TeardownPhase = "cover" | "draw" | "wait" | "separate" | "hold" | "close" | "arrive";

export type ViewportRect = { x: number; y: number; width: number; height: number };
export type Viewport = { width: number; height: number };

/** What the canvas needs to play its part. `openedAt` is null until the boxes separate. */
export type TeardownDrive = { openedAt: number | null; origin: ViewportRect | null };

/** A piece's name and where it sits on screen while apart (viewport pixels). */
export type TeardownLabel = {
  id: SpecimenPieceId;
  name: string;
  side: "left" | "right";
  x: number;
  y: number;
};

export type PlanBox = ViewportRect & {
  id: TeardownCardId;
  number: string;
  tilt: number;
  accent: boolean;
};

// When box 01 has finished travelling and starts to open.
const OPEN_FROM_MS = 600;
const CLOSE_FROM_MS = TEARDOWN_TIMING.separateMs + TEARDOWN_TIMING.holdMs;

function progress(ms: number, from: number, to: number): number {
  const t = Math.max(0, Math.min(1, (ms - from) / (to - from)));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Particle pose, timed from the moment the boxes start to separate. */
export function teardownPose(msSinceOpen: number): { gather: number; apart: number; trail: number } {
  const closed = progress(msSinceOpen, CLOSE_FROM_MS, CLOSE_FROM_MS + TEARDOWN_TIMING.closeMs);
  return {
    gather: progress(msSinceOpen, OPEN_FROM_MS, TEARDOWN_TIMING.separateMs),
    apart: 1 - closed,
    trail: closed,
  };
}

/** The plan from the Editorial opening's drawing, laid out at the centre of the viewport. */
export function planBoxes(viewport: Viewport, slots: readonly PlanSlot[] = tablePlan): PlanBox[] {
  const scale = Math.min(560, viewport.width * 0.88) / 560;
  return slots.map((slot, index) => ({
    id: slot.key,
    number: slot.number,
    x: viewport.width / 2 + (slot.x - PLAN_AREA.centreX) * scale,
    y: viewport.height / 2 + (slot.y - PLAN_AREA.centreY) * scale,
    width: slot.width * scale,
    height: slot.height * scale,
    tilt: slot.tilt,
    accent: index === 0,
  }));
}

/** The card's own rect when enough of it is on screen to be traced where it sits. */
export function tracedRect(card: ViewportRect | null, viewport: Viewport): ViewportRect | null {
  if (!card || card.width <= 0 || card.height <= 0) return null;
  const visibleWidth = Math.min(card.x + card.width, viewport.width) - Math.max(card.x, 0);
  const visibleHeight = Math.min(card.y + card.height, viewport.height) - Math.max(card.y, 0);
  const visible = Math.max(0, visibleWidth) * Math.max(0, visibleHeight);
  return visible >= (card.width * card.height) / 2 ? card : null;
}

/** Where box 01 opens: over the shuttlecock's place on the stage canvas. */
export function originRect(canvas: ViewportRect): ViewportRect {
  const width = Math.min(canvas.width * 0.5, 300);
  const lead = tablePlan[0];
  const height = lead ? (width * lead.height) / lead.width : width * 0.34;
  return {
    x: canvas.x + (canvas.width - width) / 2,
    y: canvas.y + canvas.height * 0.4 - height / 2,
    width,
    height,
  };
}

/** A phone toolbar changes the height a little; that is not the visitor resizing. */
export function interruptsOnResize(start: Viewport, next: Viewport): boolean {
  return next.width !== start.width || Math.abs(next.height - start.height) > 150;
}

let seenInMemory = false;

// Storage can be unavailable even when reading the window property itself.
export function hasSeenTeardown(): boolean {
  try {
    return seenInMemory || window.sessionStorage.getItem(TEARDOWN_SESSION_KEY) === "true";
  } catch {
    return seenInMemory;
  }
}

export function rememberTeardown(): void {
  seenInMemory = true;
  try {
    window.sessionStorage.setItem(TEARDOWN_SESSION_KEY, "true");
  } catch {
    // The current document still remembers it.
  }
}

let webglSupport: boolean | null = null;

export function supportsWebGL(): boolean {
  if (webglSupport !== null) return webglSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    webglSupport = gl !== null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}
