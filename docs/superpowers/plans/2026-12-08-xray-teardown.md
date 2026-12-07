# X-Ray Teardown Entrance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The first entry into X-Ray in a session takes the site and then the shuttlecock apart, and ends on the finished stage.

**Architecture:** A phase machine (`use-teardown.ts`) in `WorkshopShell` drives a light overlay (`teardown-overlay.tsx`, no `three`) and the real stage mounted underneath. The shuttle generator records how each particle moves when apart, and the particle shader plays gather, apart and close from one clock. All numbers and geometry live in a pure module (`teardown.ts`).

**Tech Stack:** Next 16.5.0 (webpack), React 19, three 0.187, GSAP 3.15, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-08-xray-teardown-design.md`

## Global Constraints

- Beats from the press: dark 0–400ms, draw 400–1300, separate 1300–2800, hold 2800–4200, close 4200–5200, arrive 5200–5700. Nothing snaps and nothing bounces.
- Slow connection: the drawn plan waits; after 4000ms more, show the stage with the wireframe emblem.
- Once per browser session, key `workshop:teardown-seen:v1`, with an in-memory fallback. It counts as seen when it starts.
- Later entries use today's veil (200ms cover, 400ms reveal), unchanged. Leaving X-Ray and the Editorial opening do not change.
- Copy, exact: `Taking it apart.`, `the cork`, `a band of tape`, `sixteen feathers`, `two rows of stitching`, `the crown`. The Skip button reads `Skip teardown`.
- Annotations are italic serif (`var(--serif)`). Box 01 is accent `#e06d53`; boxes 02–05 are bone `#ecece6`.
- The Editorial page load includes no `three` and no `xray-canvas`. Import the canvas only with `import()`.
- Works from 320px width with no horizontal overflow. Names become a list under the shuttle at `max-width: 800px`.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing code (`AGENTS.md`).
- Run first in every shell: `export PATH="$HOME/.nvm/versions/node/v24.14.0/bin:$PATH"`.
- Lint with `npx eslint src tests` (`npm run lint` also scans `.claude/worktrees` and fails there).
- If a dev server already runs on `localhost:3000`, prefix Playwright with `PLAYWRIGHT_BASE_URL=http://localhost:3000`.

## Review Focus

1. Enter held down on the entry button (key repeat) must not skip the teardown it just started. (Task 4)
2. A double-click on an entry button must not skip it with the second click. (Task 4)
3. A phone toolbar showing or hiding (small height-only resize) must not end it. (Task 4)
4. Browser shortcuts and bare modifier keys (Ctrl+F, Cmd+L, Shift) must not skip it. (Task 4)
5. The jump to the top after a footer entry is our own scroll and must not end it. (Task 4)

---

### Task 1: The shuttle knows its pieces

**Files:**
- Create: `src/components/xray/stage-camera.ts`
- Modify: `src/components/xray/specimens.ts` (`SpecimenGeometryData`, `buildVersusShuttlecock`)
- Modify: `src/components/xray/xray-canvas.tsx` (`resize` uses `stageCamera`)
- Test: `tests/specimens.spec.ts`

**Interfaces:**
- Produces, in `specimens.ts`:
  ```ts
  export type SpecimenPieceId = "cork" | "collar" | "feathers" | "stitching" | "crown";
  export type SpecimenPieceLabel = {
    id: SpecimenPieceId;
    name: string;
    anchor: readonly [number, number, number]; // world position while apart
    side: "left" | "right";
  };
  export type SpecimenTeardown = {
    apartOffsets: Float32Array; // count * 3, added to position while apart
    trail: Float32Array;        // count, 1 = flight-trail particle
    labels: readonly SpecimenPieceLabel[];
  };
  // SpecimenGeometryData gains: teardown?: SpecimenTeardown  (versus only)
  ```
- Produces, in `stage-camera.ts` (no imports):
  ```ts
  export const STAGE_FOV = 38;
  export const STAGE_YAW = 0.38;
  export const STAGE_PITCH = 0.16;
  export const TEARDOWN_APART_CAMERA_SCALE = 1.2;
  export function stageCamera(width: number, height: number, narrow: boolean): { distance: number; targetY: number };
  export function stageCameraPosition(distance: number, targetY: number, yaw: number, pitch: number): [number, number, number];
  ```

- [ ] **Step 1: Write the failing tests** in `tests/specimens.spec.ts`

```ts
test("only the shuttlecock carries teardown pieces", () => {
  for (const id of ["salaread", "metro", "website"]) {
    expect(generateSpecimenBuffer(id).teardown).toBeUndefined();
  }
  const { teardown } = generateSpecimenBuffer("versus");
  expect(teardown!.labels.map((label) => label.name)).toEqual([
    "the cork", "a band of tape", "sixteen feathers", "two rows of stitching", "the crown",
  ]);
  expect(teardown!.apartOffsets).toHaveLength(PARTICLE_COUNT * 3);
  expect(teardown!.trail.reduce((sum, flag) => sum + flag, 0)).toBe(320);
});

// Particle ranges in write order: cork 0–448, collar –576, feathers –1984, stitching –2624, crown –2880, trail –3200.
test("each piece comes apart in its own direction", () => {
  const { teardown } = generateSpecimenBuffer("versus");
  const axis = shuttleAxis(); // test helper: (0,1,0) rotated rz -0.48, then rx 0.28, then ry 0.22
  const offset = (i: number) => Array.from(teardown!.apartOffsets.slice(i * 3, i * 3 + 3));
  const along = (i: number) => offset(i).reduce((sum, v, k) => sum + v * axis[k], 0);

  expect(along(0)).toBeCloseTo(-0.5, 4);     // cork
  expect(along(448)).toBeCloseTo(-0.28, 4);  // collar
  expect(Math.hypot(...offset(576))).toBe(0);  // feathers stay
  expect(along(1984)).toBeCloseTo(0, 4);     // stitching moves outward only
  expect(Math.hypot(...offset(1984))).toBeGreaterThan(0.2);
  expect(along(2624)).toBeCloseTo(0.5, 4);   // crown
});

test("the shuttle apart stays inside the stage canvas", () => {
  // [width, height, narrow]: desktop, short desktop, tablet, 390px phone, 320px phone
  for (const [w, h, narrow] of [[1118, 592, false], [1280, 700, false], [720, 360, true], [350, 354, true], [280, 256, true]] as const) {
    // Build a THREE.PerspectiveCamera(STAGE_FOV) from stageCamera() * TEARDOWN_APART_CAMERA_SCALE
    // and stageCameraPosition(); project position + apartOffsets of every non-trail particle.
    expect(maxAbsNdcX, `${w}x${h}`).toBeLessThan(0.95);
    expect(maxAbsNdcY, `${w}x${h}`).toBeLessThan(0.95);
  }
});
```

- [ ] **Step 2:** `npx playwright test tests/specimens.spec.ts` — expect FAIL (`teardown` undefined, `stage-camera` missing).
- [ ] **Step 3: Create `stage-camera.ts`** by moving the camera numbers and the `resize` / `updateCameraTransform` math out of `xray-canvas.tsx` unchanged. The canvas keeps its morph "breath" multiplier.
- [ ] **Step 4: Fill `teardown` in `buildVersusShuttlecock`** after the particles are written. With `axis = transform(0,1,0)` and `radial = p - axis * dot(p, axis)`:

| Range | `apartOffsets` |
|---|---|
| cork | `axis * -0.5` |
| collar | `axis * -0.28` |
| feathers | zero |
| stitching | `radial * 0.85` |
| crown, and any filler after the trail | `axis * 0.5` |
| trail | zero, `trail = 1` |

Derive the range ends from the existing budgets. Label anchors: a point on each piece's outer edge in shuttle-local coordinates, passed through `transform`, plus that piece's offset. Sides alternate cork right, collar left, feathers right, stitching left, crown right.

- [ ] **Step 5:** `npx playwright test tests/specimens.spec.ts && npm run typecheck` — expect PASS.
- [ ] **Step 6: Commit**

```bash
git add src/components/xray/stage-camera.ts src/components/xray/specimens.ts src/components/xray/xray-canvas.tsx tests/specimens.spec.ts
git commit -m "feat: give the shuttlecock its teardown pieces"
```

---

### Task 2: The teardown model

**Files:**
- Create: `src/components/xray/teardown.ts` (no React, no `three`)
- Test: `tests/teardown.spec.ts` (new)

**Interfaces:**
- Produces:
  ```ts
  export const TEARDOWN_TIMING = { coverMs: 400, drawMs: 900, separateMs: 1500, holdMs: 1400, closeMs: 1000, arriveMs: 500, waitLimitMs: 4000 } as const;
  export const TEARDOWN_SESSION_KEY = "workshop:teardown-seen:v1";
  export const TEARDOWN_CARDS = ["versus", "photo", "salaread", "metro", "website"] as const; // 01–05
  export type TeardownCardId = (typeof TEARDOWN_CARDS)[number];
  export type TeardownPhase = "cover" | "draw" | "wait" | "separate" | "hold" | "close" | "arrive";
  export type ViewportRect = { x: number; y: number; width: number; height: number };
  export type Viewport = { width: number; height: number };
  export type PlanBox = ViewportRect & { id: TeardownCardId; number: string; tilt: number; accent: boolean };
  export function teardownPose(msSinceOpen: number): { gather: number; apart: number; trail: number };
  export function planBoxes(viewport: Viewport): PlanBox[];
  export function tracedRect(card: ViewportRect | null, viewport: Viewport): ViewportRect | null;
  export function originRect(canvas: ViewportRect): ViewportRect;
  export function interruptsOnResize(start: Viewport, next: Viewport): boolean;
  export function hasSeenTeardown(): boolean;
  export function rememberTeardown(): void;
  export function supportsWebGL(): boolean;
  ```

- [ ] **Step 1: Write the failing tests**

```ts
test("the beats add up to the approved 5.7 seconds", () => {
  const t = TEARDOWN_TIMING;
  expect(t.coverMs + t.drawMs + t.separateMs + t.holdMs + t.closeMs + t.arriveMs).toBe(5700);
});

test("box 01 opens, the pieces hold apart, then close as the trail appears", () => {
  expect(teardownPose(0)).toEqual({ gather: 0, apart: 1, trail: 0 });
  expect(teardownPose(600).gather).toBe(0);        // box 01 is still travelling
  expect(teardownPose(1500)).toEqual({ gather: 1, apart: 1, trail: 0 });
  expect(teardownPose(2900)).toEqual({ gather: 1, apart: 1, trail: 0 });
  expect(teardownPose(3400).apart).toBeGreaterThan(0);
  expect(teardownPose(3400).apart).toBeLessThan(1);
  expect(teardownPose(3900)).toEqual({ gather: 1, apart: 0, trail: 1 });
});

test("the plan is laid out like the Editorial drawing and fits a 320px screen", () => {
  const wide = planBoxes({ width: 1280, height: 800 });
  expect(wide.map((box) => box.number)).toEqual(["01", "02", "03", "04", "05"]);
  expect(wide.map((box) => box.accent)).toEqual([true, false, false, false, false]);
  expect(wide[0]).toMatchObject({ x: 474.5, y: 331.5, width: 199, height: 68 });
  for (const box of planBoxes({ width: 320, height: 740 })) {
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
});

test("a card is traced only when at least half of it is on screen", () => {
  const view = { width: 1280, height: 800 };
  const card = { x: 100, y: 600, width: 400, height: 300 };
  expect(tracedRect(card, view)).toEqual(card);                      // two thirds visible
  expect(tracedRect({ ...card, y: 700 }, view)).toBeNull();          // one third
  expect(tracedRect(null, view)).toBeNull();
});

test("only a real window resize interrupts", () => {
  const start = { width: 390, height: 750 };
  expect(interruptsOnResize(start, { width: 390, height: 830 })).toBe(false);
  expect(interruptsOnResize(start, { width: 389, height: 750 })).toBe(true);
  expect(interruptsOnResize(start, { width: 390, height: 500 })).toBe(true);
});
```

- [ ] **Step 2:** `npx playwright test tests/teardown.spec.ts` — expect FAIL (module missing).
- [ ] **Step 3: Implement.** The values the signatures do not fix:
  - `teardownPose`: `gather` eases 0→1 over 600–1500ms; `apart` eases 1→0 and `trail` 0→1 over 2900–3900ms (ease in-out).
  - `planBoxes`: Editorial's 560×360 viewBox rects `01 (107,106,199,68)`, `02 (325,104,112,72, tilt -3.5)`, `03 (107,189,94,57)`, `04 (214,189,128,57)`, `05 (355,189,83,57)`; scale `min(560, width * 0.88) / 560`; the group centre `(272.5, 174.5)` lands on the viewport centre.
  - `originRect`: width `min(canvas.width * 0.5, 300)`, height `width * 68 / 199`, centred horizontally, centre at 40% of the canvas height.
  - `interruptsOnResize`: width differs, or height differs by more than 150.
  - Session memory: copy the try/catch pattern in `src/components/entrance.tsx:7-26`.
  - `supportsWebGL`: try `webgl2` then `webgl` on a detached canvas, release it with `WEBGL_lose_context`, cache the answer.
- [ ] **Step 4:** Same command — expect PASS.
- [ ] **Step 5: Commit**

```bash
git add src/components/xray/teardown.ts tests/teardown.spec.ts
git commit -m "feat: add the teardown timing and plan geometry"
```

---

### Task 3: The shell plays the teardown

The overlay in this task is only the dark sheet, the grid and the Skip button. The drawing and the particle choreography come in Tasks 5 and 6.

**Files:**
- Create: `src/components/xray/use-teardown.ts`
- Create: `src/components/xray/teardown-overlay.tsx`
- Modify: `src/components/xray/workshop-mode.tsx`, `src/components/xray/xray-stage.tsx`, `src/app/globals.css`
- Test: `tests/teardown.spec.ts`, `tests/xray.spec.ts`

**Interfaces:**
- Consumes: Task 2's module.
- Produces:
  ```ts
  // use-teardown.ts
  export type TeardownState = {
    phase: TeardownPhase;
    mountCanvas: boolean;
    cards: ReadonlyArray<ViewportRect | null>; // measured at the press, order of TEARDOWN_CARDS
    openedAt: number | null;                   // performance.now() when "separate" began
    origin: ViewportRect | null;               // originRect(.xray-canvas-layer), set with openedAt
  };
  export function useTeardown(handlers: { onSwap: () => void; loadCanvas: () => Promise<unknown> }): {
    teardown: TeardownState | null;
    start: (cards: ReadonlyArray<ViewportRect | null>) => void;
    finish: () => void;  // jump to the finished stage (swapping first if needed)
    cancel: () => void;  // drop it without swapping: exit and unmount
    reportCanvas: (kind: "canvas" | "fallback") => void;
  };
  // WorkshopModeContextValue gains: teardown: TeardownState | null; reportStageCanvas: (kind) => void
  // teardown-overlay.tsx
  export function TeardownOverlay(props: { teardown: TeardownState; onSkip: () => void }): React.JSX.Element;
  ```
- DOM: `<html data-teardown="<phase>">` while playing, absent otherwise. Overlay root `data-testid="xray-teardown"`.

Phase rules (the part the signatures do not determine):

| When | Do |
|---|---|
| `start` | phase `cover`; call `loadCanvas()` |
| 400ms later | `onSwap()`. Chunk loaded: set `mountCanvas`, stay in `cover` until the canvas reports. Not loaded: phase `draw` |
| canvas reports during `cover` | phase `draw` |
| `draw` ends (900ms) | Canvas reported: `separate`. Otherwise `wait` |
| in `wait` | set `mountCanvas` once the chunk is loaded; a canvas report goes to `separate` |
| `separate` → `hold` → `close` → `arrive` → `null` | by the durations in `TEARDOWN_TIMING` |
| any wait for the canvas (`cover` after the swap, or `wait`) exceeds 4000ms | `finish()` |
| canvas reports `fallback` | `finish()` |

The canvas never mounts while the drawing is animating, so WebGL setup cannot freeze it.

- [ ] **Step 1: Write the failing tests.** Add to `tests/teardown.spec.ts` the helpers `recordPhases(page)` (an init script whose `MutationObserver` logs every `data-teardown` value with `performance.now()`) and `enterFromMasthead(page)` / `enterFromFooter(page)` (goto `/`, skip the Editorial entrance, click).

```ts
test("the first entry plays every beat and lands on the stage", async ({ page }) => {
  // phases, with any "wait" filtered out:
  expect(phases).toEqual(["cover", "draw", "separate", "hold", "close", "arrive", null]);
  expect(endedAt - startedAt).toBeGreaterThan(5500);
  await expect(page.getByRole("heading", { name: "The workshop, underneath." })).toBeFocused();
  await expect(page.getByTestId("xray-teardown")).toHaveCount(0);
});

test("later entries use the quick veil", ...)            // exit, enter again: veil data-active "true", no data-teardown
test("it is remembered when session storage is unavailable", ...) // make window.sessionStorage throw (see tests/motion.spec.ts:63)
test("reduced motion goes straight to the stage", ...)   // mode xray, no data-teardown ever logged
test("without WebGL the veil and fallback emblem are used", ...) // getContext override from tests/xray.spec.ts "falls back gracefully"
test("a late WebGL failure goes straight to the stage", ...)     // override lets the first webgl getContext (the probe) succeed, then returns null
                                                          // expect xray-webgl-fallback visible, phases never include "hold"
test("a slow canvas holds the plan, then gives up", ...)  // hold the chunk as in tests/xray.spec.ts "a cold canvas chunk..."
                                                          // phase "wait"; then no data-teardown within 7s, emblem visible; release: canvas visible
test("a canvas that arrives while the plan waits continues the teardown", ...) // release during "wait": reaches "hold"

test("while it plays only Skip is reachable and the cycle waits", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Skip teardown" })).toBeFocused();
  await expect(page.locator(".workshop-shell")).toHaveAttribute("inert", "");
  // at phase "hold":
  await expect(page.locator(".xray-cycle-bar")).toHaveCSS("animation-play-state", "paused");
  // after it ends:
  await expect(page.locator(".xray-cycle-bar")).toHaveCSS("animation-play-state", "running");
});
```

- [ ] **Step 2:** `npx playwright test tests/teardown.spec.ts` — expect the new tests to FAIL (no `data-teardown`).
- [ ] **Step 3: Write `useTeardown`** to the table above. All timers clear on `finish`, `cancel` and unmount (StrictMode safe).
- [ ] **Step 4: Wire `workshop-mode.tsx`.**
  - Turn `warmXRayStageChunk` into `loadXRayStageChunk(): Promise<unknown>` (cached, reset on rejection) and pass it as `loadCanvas`.
  - `enterXRay`: keep the reduced-motion branch first. Then, if `!hasSeenTeardown() && supportsWebGL()`: `rememberTeardown()`, measure `#table [data-assemble="<id>"]` for each of `TEARDOWN_CARDS`, `start(cards)`. Otherwise the veil. Ignore presses while a teardown plays.
  - `onSwap` does what the veil's swap does (mode `xray`, scroll to top) without `pendingRevealRef`.
  - Focus the stage heading only when `teardown === null`. `isTransitioning` is also true while playing. `exitXRayFrom` calls `cancel()`.
  - `.workshop-shell` gets `inert` while playing; the overlay renders beside the veil.
- [ ] **Step 5: Wire `xray-stage.tsx`:** render `DynamicXRayCanvas` only when `!teardown || teardown.mountCanvas`; `onReady` also calls `reportStageCanvas`; `cycleRunning` is false until the phase is `arrive` or there is no teardown.
- [ ] **Step 6: Overlay and CSS.** `.xray-teardown` is fixed, `inset: 0`, `z-index: 40`, and sets the X-Ray colour variables itself (the page is still Editorial during `cover`). `.xray-teardown-sheet` fades in over 400ms. Reuse `.xray-veil-grid`; the Skip button takes the `entrance-skip` class and focus on mount. Add `html[data-teardown] .xray-emblem-underlay { opacity: 0; }`.
- [ ] **Step 7: Keep the old tests on the quick veil.** In `tests/xray.spec.ts` add `markTeardownSeen(page)` (init script setting `TEARDOWN_SESSION_KEY` to `"true"`), call it in a `test.beforeEach`, and on the pages of the tests that open their own browser context.
- [ ] **Step 8:** `npx playwright test && npm run typecheck && npx eslint src tests` — expect all PASS.
- [ ] **Step 9: Commit**

```bash
git add src/components/xray src/app/globals.css tests
git commit -m "feat: play the x-ray teardown on the first entry"
```

---

### Task 4: Ways out

**Files:**
- Modify: `src/components/xray/use-teardown.ts`
- Test: `tests/teardown.spec.ts`

**Interfaces:**
- Consumes: `finish()`, `interruptsOnResize`.
- Produces: no new names. Listeners live in one effect that runs only while a teardown plays.

Ends the teardown: `click` (with `event.detail <= 1`; `preventDefault` + `stopPropagation`), `wheel`, `touchmove`, a `scroll` after the swap with `scrollY > 2`, keydown of Tab, Escape, Enter, Space, arrows, PageUp, PageDown, Home, End (ignored with `metaKey`, `ctrlKey` or `altKey`; otherwise `preventDefault`). A `repeat` keydown of those keys is also `preventDefault`ed but does not skip: a held Enter would otherwise click the newly focused Skip button, `visibilitychange` to hidden, reduced motion turning on, and a resize that `interruptsOnResize` against the size at `start`. Skip on `click`, not `pointerdown`: removing the overlay on press would let the release reach the page.

- [ ] **Step 1: Write the failing tests.** `expectFinishedStage(page)` asserts: mode `xray`, no `data-teardown`, no `xray-teardown` element, heading focused.

```ts
for (const key of ["Escape", "Tab", "Enter", "Space", "ArrowDown", "PageDown"]) {
  test(`${key} jumps to the finished stage`, ...)
}
test("a click, a wheel and a touch drag each jump to the finished stage", ...) // touch: dispatchEvent(overlay, "touchmove")
test("a skip during the first 400ms still lands in X-Ray", ...)
test("the skipping press never reaches a hidden control", async ({ page }) => {
  // at "hold", page.mouse.click at the centre of the .xray-cycle-toggle box
  await expectFinishedStage(page);
  await expect(page.locator(".xray-cycle-toggle")).toHaveAttribute("aria-pressed", "false");
});
test("hiding the tab, narrowing the window or turning on reduced motion ends it", ...)

// Review Focus
test("a held Enter key does not skip what it started", ...)    // focus Enter X-Ray; keyboard.down("Enter") twice
test("a double-click on the entry button does not skip", ...)  // enterMasthead.dblclick()
test("a small height change does not end it", ...)             // 390x750 -> 390x690
test("shortcuts and modifier keys do not skip", ...)           // press "Shift", "Control+f", "Meta+l"
test("jumping up from the footer does not count as a scroll", ...)
// the five above: await phase "hold", i.e. still playing
```

- [ ] **Step 2:** `npx playwright test tests/teardown.spec.ts` — expect the skip tests and the held-Enter test to FAIL. The other four Review Focus tests already pass; they guard Step 3.
- [ ] **Step 3: Add the listeners** as listed (window, capture phase).
- [ ] **Step 4:** `npx playwright test tests/teardown.spec.ts` — expect all PASS.
- [ ] **Step 5: Commit**

```bash
git add src/components/xray/use-teardown.ts tests/teardown.spec.ts
git commit -m "feat: let the visitor leave the teardown at any moment"
```

---

### Task 5: The shuttle comes apart and is named

**Files:**
- Modify: `src/components/xray/particle-shader.ts`, `src/components/xray/xray-canvas.tsx`, `src/components/xray/xray-stage.tsx`, `src/components/xray/use-teardown.ts`, `src/components/xray/teardown-overlay.tsx`, `src/components/xray/workshop-mode.tsx`, `src/app/globals.css`
- Test: `tests/teardown.spec.ts`

**Interfaces:**
- Consumes: `teardownPose`, `SpecimenTeardown`, `TEARDOWN_APART_CAMERA_SCALE`, `TeardownState.openedAt` / `.origin`.
- Produces:
  ```ts
  export type TeardownDrive = { openedAt: number | null; origin: ViewportRect | null };
  export type TeardownLabel = { id: SpecimenPieceId; name: string; side: "left" | "right"; x: number; y: number }; // viewport px
  // XRayCanvasProps gains: teardown?: TeardownDrive | null; onTeardownLabels?: (labels: TeardownLabel[]) => void
  // TeardownState gains: labels: readonly TeardownLabel[]
  // useTeardown gains: reportLabels(labels: TeardownLabel[]): void; context gains: reportStageLabels (same signature)
  ```

- [ ] **Step 1: Write the failing test.** Spy on `uniform1f` and `uniformMatrix4fv` as the `uCondense` test in `tests/xray.spec.ts` does, for `uGather`, `uApart`, `uTrail`, `uAmbientMix` and `modelViewMatrix`. three.js uploads a uniform only when it changes, so keep the current value of each, copy them all each time `data-teardown` changes (`snapshotAt`), and log uploads with their phase (`uploadsDuring`).

```ts
test("the particles open apart, hold still, and close into the shuttle", async ({ page }) => {
  // "close" begins where "hold" ends
  expect(snapshotAt("close")).toMatchObject({ uGather: 1, uApart: 1, uTrail: 0, uAmbientMix: 0 });
  expect(new Set(uploadsDuring("hold", "modelViewMatrix").map(String)).size).toBeLessThanOrEqual(1); // no orbit
  await expect.poll(currentValues).toMatchObject({ uGather: 1, uApart: 0, uTrail: 1 });
});

test("the five pieces are named inside the canvas", async ({ page }) => {
  const names = page.locator(".xray-teardown-name");
  await expect(names).toHaveText(["the cork", "a band of tape", "sixteen feathers", "two rows of stitching", "the crown"]);
  // at "hold": every name's anchor point lies within .xray-canvas-layer
  await expect(page.locator(".xray-teardown-names")).toHaveAttribute("aria-hidden", "true");
});

test("skipping leaves the shuttle closed", ...) // Escape at "hold": current uApart 0, uTrail 1, uGather 1
```

- [ ] **Step 2:** `npx playwright test tests/teardown.spec.ts` — expect FAIL (no such uniforms).
- [ ] **Step 3: Extend the shader.** New attributes `aApartOffset` (vec3), `aTrail` (float); uniforms `uApart` (default 0), `uTrail` (1), `uGather` (1), `uOriginCenter`, `uOriginHalf` (vec2, NDC). Add `aApartOffset * uApart` to `pos` before the scatter offset. Particles leave box 01 in clip space, after `gl_Position`:

```glsl
vec2 seed = vec2(fract(aPhase * 1.618034), fract(aPhase * 2.414214)) * 2.0 - 1.0;
vec2 originNdc = uOriginCenter + seed * uOriginHalf;
gl_Position.xy = mix(originNdc * gl_Position.w, gl_Position.xy, uGather);
vAlpha = smoothstep(0.0, 0.25, uGather) * mix(1.0, uTrail, aTrail);
```

Compute `vNdc` after this, and multiply the fragment alpha by `vAlpha`.

- [ ] **Step 4: Drive it from the canvas.** Add `setTeardown(drive)` to `CanvasController`, mirrored by a prop effect like `setCondenseHeld`.
  - While a drive is set: uniforms follow `teardownPose(performance.now() - openedAt)` (`openedAt === null` means `gather` 0); camera at `STAGE_YAW` / `STAGE_PITCH` with distance scaled between 1 and `TEARDOWN_APART_CAMERA_SCALE` by `apart`; no orbit, sweep, cursor window or specimen motion; the loop keeps running.
  - A specimen without `teardown` uses zero offsets and `uCondense = gather`; otherwise `uCondense = 1`.
  - When the drive clears: `gather` 1, `apart` 0, `trail` 1, condense finished, orbit velocity starting from 0.
  - When `openedAt` arrives: project each label anchor with the apart camera and call `onTeardownLabels`.
  - `onContextLost` also reports `onReady("fallback")`.
- [ ] **Step 5: Show the names.** The stage passes a memoized drive (phases before `arrive` only). The overlay renders `.xray-teardown-names` (`aria-hidden`) with one italic serif `.xray-teardown-name` per label, a short leader line on its `side`, visible in `hold` and fading in `close`. `.xray-teardown-sheet` fades to transparent in `separate` so the particles show; the grid stays until `arrive`.
- [ ] **Step 6:** `npx playwright test && npm run typecheck && npx eslint src tests` — expect all PASS.
- [ ] **Step 7: Commit**

```bash
git add src/components/xray src/app/globals.css tests/teardown.spec.ts
git commit -m "feat: take the shuttlecock apart and name its pieces"
```

---

### Task 6: The table becomes its plan

**Files:**
- Modify: `src/components/xray/teardown-overlay.tsx`, `src/app/globals.css`, `docs/superpowers/specs/2026-12-06-xray-mode-design.md`
- Test: `tests/teardown.spec.ts`

**Interfaces:**
- Consumes: `planBoxes`, `tracedRect`, `TeardownState.cards` / `.origin`.
- Produces: SVG `rect[data-testid="teardown-box"]` with `data-card`, `data-traced="true|false"`, `data-accent`.

- [ ] **Step 1: Write the failing tests**

```ts
test("from the header, the visible cards are traced and the rest drawn into place", async ({ page }) => { // 1280x800
  const boxes = page.getByTestId("teardown-box");
  await expect(boxes).toHaveCount(5);
  await expect(boxes.nth(0)).toHaveAttribute("data-traced", "true");
  await expect(boxes.nth(1)).toHaveAttribute("data-traced", "true");
  await expect(boxes.nth(4)).toHaveAttribute("data-traced", "false");
  await expect(page.getByText("Taking it apart.")).toBeVisible();
});

test("from the footer, all five are drawn into place", ...)        // every data-traced "false"
test("on a phone all five fit and the names are a list", ...)      // 390x844 and 320x740, footer entry:
  // scrollWidth <= viewport width; at "hold" .xray-teardown-names has data-layout="list" and its top >= canvas layer bottom - 8

test("the page stays visible while it darkens, and the stage arrives last", async ({ page }) => {
  // recorded per phase: .masthead opacity "1" in "cover"; .masthead and .xray-stage-hud opacity "0" in "hold"
  await expect(page.locator(".xray-stage-hud")).toHaveCSS("opacity", "1");
});
```

- [ ] **Step 2:** `npx playwright test tests/teardown.spec.ts` — expect FAIL (no boxes).
- [ ] **Step 3: Draw with GSAP** in a `gsap.context`, one timeline step per phase, following `src/components/entrance.tsx`. The SVG covers the viewport in pixel units; each `rect` has `pathLength="1"` and animates `stroke-dashoffset`.
  - `draw`: a traced box is drawn on `tracedRect(card)` and travels to its `planBoxes` slot; the others draw in place. The caption `↳ Taking it apart.` appears below the plan, styled like `.entrance-annotation`.
  - `separate`: boxes 02–05 drift away from the plan centre and fade; box 01 travels to `origin` (about 600ms), then fades as the particles leave it. The caption fades.
  - `arrive`: the grid fades out.
  - Number labels `01`–`05` move with their boxes. Everything drawn is `aria-hidden`.
- [ ] **Step 4: Hold the stage back, then bring it in.** Scope to `html[data-mode="xray"][data-teardown]`: opacity 0 on `.masthead`, `.xray-stage-backdrop`, `.xray-stage-topline`, `.xray-stage-hud`, `.notebook-section`, `.about-section`, `.site-footer`, and a transparent `.xray-stage-frame` border. In `[data-teardown="arrive"]` they return over 500ms with `var(--ease-out)`. Move the frame's `background` to `.xray-stage-backdrop` so it can fade. Add the `max-width: 800px` list layout for the names (`data-layout="list"`).
- [ ] **Step 5: Note the earlier spec.** In §4.2 and §4.3 of the X-Ray mode design, add one line each: the first entry in a session follows `2026-12-08-xray-teardown-design.md`.
- [ ] **Step 6:** `npx playwright test && npm run typecheck && npx eslint src tests && npm run build` — expect all PASS.
- [ ] **Step 7: Check by eye at full speed**, header and footer at 1280×800 and footer at 390×844, with a fresh session each time. It should read as one story; the names are readable; the drawing never freezes; nothing jumps when the stage arrives. Tune easing or label anchors here, not beat lengths.
- [ ] **Step 8: Commit**

```bash
git add src/components/xray src/app/globals.css tests/teardown.spec.ts docs/superpowers/specs/2026-12-06-xray-mode-design.md
git commit -m "feat: draw the table plan that opens into the teardown"
```
