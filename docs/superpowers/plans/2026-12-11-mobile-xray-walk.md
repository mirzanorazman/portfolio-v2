# Mobile X-Ray Walk (X1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Under 540px, X-Ray becomes the same walk as the phone Editorial bench, flipped over: the specimen stage sticks to the top, each project's making-of scrolls up beneath it in table order, and the specimen changes as each section crosses a line.

**Architecture:** `XRayStage` keeps owning the active specimen, the canvas, the teardown and the kicker. Under 540px it renders a new `XRayWalk` in place of the tabs, the cycle controls and the single making-of panel. `XRayWalk` lays out one section per project and reports which one is current; `XRayStage` puts the steel variant of the Editorial plan's `TableStrip` above the stage, driven by that report. The canvas and its morph are unchanged; only what sets `activeProjectId` changes.

**Tech Stack:** Next.js 16.5, React 19.3, TypeScript, global CSS, Three.js 0.187 (existing `xray-canvas.tsx`), Playwright 1.65. No new dependencies.

**Spec:** The approved comp "X1 · Walk underneath" on the Claude design canvas [Mobile Workbench directions](https://claude.ai/artifact/W48NryoBVuatEjY6y8kWV7), plus the Decisions table below. Read `DESIGN.md` › Components › Specimen stage and Motion, and `AGENTS.md`. Load the Impeccable craft floor before UI edits.

**Depends on:** [2026-12-11-mobile-workbench.md](2026-12-11-mobile-workbench.md) Task 3 (`TableStrip`, `StripItem`, the 540px query). Run this plan after that plan has landed.

## Global Constraints

- Everything here applies only at `max-width: 540px`. At 541px and up, X-Ray renders and behaves exactly as today (tabs, Start/Pause cycle, the single making-of panel). Task 4 proves it.
- One canvas, one WebGL context, one specimen at a time, as today.
- X-Ray still opens stationary: on a phone the specimen changes only because the visitor scrolled or tapped the strip. There is no cycle on phones, so `paused` stays `true` there and the cycle toggle and bar are not rendered.
- The first-entry teardown, the veil, "Exit X-Ray ×", "Replay X-Ray teardown ↺" and the footer are unchanged.
- The canvas keeps `touch-action: pan-y`: a horizontal drag orbits, a vertical drag scrolls the walk.
- `prefers-reduced-motion: reduce` is honoured: the specimen swaps to its opening pose with no morph (the canvas's existing reduced path), the strip ring changes without a transition, and jumps are instant.
- Copy comes from `src/content/workshop.ts` (`status`, `title`, `label`, `makingOf`, `makingNote`, `liveUrl`, `liveLabel`) and the specimen labels from `specimens.ts`. No new copy except the strip's accessible name, `Where you are underneath`, and its buttons, `Jump to {title}`.
- Colours: steel hairlines `--xray-hairline-strong`, panel `--xray-panel-mobile`, each project's accent from `PROJECT_ACCENTS` via `--stage-accent`. Curves: `--ease-out` only.

## Decisions

| What | Value |
|---|---|
| Stage | `position: sticky; top: 40px` (under the strip), height `clamp(300px, 42svh, 360px)`, the existing frame, grid, corner ticks and topline label; no HUD inside it |
| Strip | steel variant of `TableStrip`, 40px, rendered inside `#table` before the stage frame and `position: sticky; top: 0`, so it sits under the masthead on arrival and sticks once you scroll; controlled by `current`; items are the projects in table order, `weight: 1` each, `target: "[data-walk=\"{id}\"]"` |
| Sections | one `<section data-walk="{id}" aria-labelledby>` per project, `min-height: 70svh`, hairline above, content order: status kicker, `h2` title, label, "Making of" list, actions row (today's `Notes +` button and live link) |
| Current section | the last section whose top has passed the stage's bottom edge + 140px; the first section before any has |
| Specimen follows | the strip ring moves at once; `activeIndex` follows only after the current section has been stable for 120ms, so a fast fling across several sections morphs once, to where it stops |
| Entry position | the walk starts at the top with the first project current, unless `home.xrayProjectId` names another project, in which case that section is scrolled into place instantly (no smooth scroll) |
| Jump | `scrollIntoView` with `scroll-margin-top` = 40px strip + stage height; smooth unless reduced motion |
| Section reveal | none. The specimen's morph is the motion; text stays still so it can be read |

## Review Focus

- **A fling from Versus to This website** must morph once, to This website, not through every specimen. Task 2 pins it with a clock-driven test.
- **Returning from a project's Notes dialog or an article** must land on the same section with the same specimen. Task 2 pins it through `home.xrayProjectId`.
- **No WebGL** (fallback emblem) must still switch with the sections. Task 3 pins it with the existing `xray-webgl-fallback` path.
- **The teardown on a phone** must still play and hand over to the walk with Versus current. Task 3 pins it.
- **A project with no `makingOf`** (any new default project) must render its `makingNote` in its section, as the panel does today. Task 1 pins it.

---

## File responsibilities

| File | Change |
|---|---|
| `src/components/xray/making-of.tsx` (new) | `MakingOf`: the kicker, title, label, list or note, and actions, lifted out of `xray-stage.tsx` unchanged so the desktop panel and the phone sections share it. |
| `src/components/xray/xray-walk.tsx` (new) | `XRayWalk`: the sections, the current-section observer with its 120ms settle, the entry scroll. |
| `src/components/xray/use-phone.ts` (new) | `usePhone()`: `useSyncExternalStore` over the 540px query (import the query string from the Editorial plan's `phone-reveal.ts`). |
| `src/components/xray/xray-stage.tsx` | Use `MakingOf` in the panel; under 540px render the steel strip and `XRayWalk` instead of the HUD, and hold `paused`. |
| `src/app/globals.css` | The walk's layout inside the 540px block; the steel strip variant. Remove the old under-800px HUD rules only where they apply under 540px. |
| `tests/xray-walk.spec.ts` (new) | Phone tests at 390×844 with `isMobile`/`hasTouch`. |
| `tests/xray.spec.ts`, `tests/teardown.spec.ts` | Adjust only phone-width tests that address the tabs or HUD. |
| `DESIGN.md` | Specimen stage › phones; Layout › X-Ray stage under 540px. |

---

### Task 1: Share the making-of between the panel and the walk

**Files:**
- Create: `src/components/xray/making-of.tsx`
- Modify: `src/components/xray/xray-stage.tsx` (the `.xray-making-body` block, ~lines 410–450)
- Test: `tests/xray-walk.spec.ts` (new)

**Interfaces:**
- Produces:
  ```ts
  export type MakingOfProps = { project: Project; kicker: string; headingId: string; headingLevel?: 2 | 3; onOpenNotes: (project: Project) => void };
  export function MakingOf(props: MakingOfProps): JSX.Element;
  ```
  Renders exactly today's markup and class names (`xray-making-kicker`, `xray-making-title`, `xray-making-summary`, `xray-making-note`, `data-testid="xray-making-log"`, `xray-notes-trigger`, `xray-live-link`), with the heading carrying `id={headingId}`.

- [ ] **Step 1: Write the failing test** (server render, like `tests/table.spec.ts` does with `renderToStaticMarkup`):

```ts
test("the making-of falls back to the project's note when it has no log", () => {
  const html = renderToStaticMarkup(createElement(MakingOf, {
    project: { ...projects[0], makingOf: undefined, makingNote: "Only a note." },
    kicker: "Out in the world", headingId: "walk-versus", onOpenNotes: () => {},
  }));
  expect(html).toContain("Only a note.");
  expect(html).not.toContain('data-testid="xray-making-log"');
  expect(html).toContain('id="walk-versus"');
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx playwright test tests/xray-walk.spec.ts`
Expected: FAIL, cannot find module `making-of`.

- [ ] **Step 3: Extract `MakingOf`** and use it in the desktop panel. The panel passes the scrambled `kickerText` it computes today, `headingId={\`xray-making-${project.id}\`}` and `openProject`.

- [ ] **Step 4: Run the new test and the whole X-Ray suite**

Run: `npx playwright test tests/xray-walk.spec.ts tests/xray.spec.ts`
Expected: all PASS (the extraction changes no markup).

- [ ] **Step 5: Commit**

```bash
git add src/components/xray/making-of.tsx src/components/xray/xray-stage.tsx tests/xray-walk.spec.ts
git commit -m "refactor: share the X-Ray making-of between panel and walk"
```

---

### Task 2: The walk

**Files:**
- Create: `src/components/xray/xray-walk.tsx`, `src/components/xray/use-phone.ts`
- Modify: `src/components/xray/xray-stage.tsx`
- Modify: `src/app/globals.css`
- Test: `tests/xray-walk.spec.ts`

**Interfaces:**
- Consumes: `MakingOf` (Task 1); `TableStrip`, `StripItem` (Editorial plan, Task 3); `useWorkshopSession().home.xrayProjectId`.
- Produces:
  ```ts
  export function usePhone(): boolean; // false on the server
  export type XRayWalkProps = {
    projects: readonly Project[];
    activeIndex: number;
    onCurrent: (index: number) => void;  // called at once when the current section changes (drives the strip)
    onSettle: (index: number) => void;   // called after 120ms of a stable current section (drives the specimen)
    stageRef: React.RefObject<HTMLElement | null>; // the sticky stage, for the crossing line and jump offset
    kickerFor: (project: Project) => string;
    onOpenNotes: (project: Project) => void;
  };
  export function XRayWalk(props: XRayWalkProps): JSX.Element;
  ```
  In `XRayStage`, when `usePhone()` is true: the frame keeps the backdrop, topline and canvas layer; the HUD is not rendered; `paused` is forced `true`; `<TableStrip variant="steel" current={projects[currentIndex].id} … />` renders inside the section before the frame, and `<XRayWalk>` after it, with `onCurrent={setCurrentIndex}` and `onSettle={(i) => setActiveIndex(i)}` (not `selectIndex`, which exists for the cycle). `currentIndex` starts equal to `activeIndex`.

- [ ] **Step 1: Write the failing tests** in `tests/xray-walk.spec.ts`. Use a phone context (`viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true`), and the existing helpers from `tests/xray.spec.ts` (`markTeardownSeen`, `settleInitialEntrance`, `enterFooter`, `veil`); move them to `tests/helpers.ts` if they are not exported.

```ts
test("on a phone X-Ray is a walk: one section per project, no tabs, no cycle", async ({ page }) => {
  await enterXRayOnPhone(page);
  await expect(page.locator("[data-walk]")).toHaveCount(4);
  await expect(page.getByRole("tab")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Start cycle|Pause cycle/ })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Where you are underneath" })).toBeVisible();
});

test("scrolling a section past the line changes the specimen", async ({ page }) => {
  await enterXRayOnPhone(page);
  await page.locator('[data-walk="salaread"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 200));
  await expect(page.getByRole("button", { name: "Jump to Salaread" })).toHaveAttribute("aria-current", "location");
  await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "salaread");
});

test("a fling settles on one specimen", async ({ page }) => {
  await enterXRayOnPhone(page);
  const seen = await page.evaluate(async () => {
    const stage = document.querySelector(".xray-stage-section")!;
    const changes: string[] = [];
    new MutationObserver(() => changes.push(stage.getAttribute("data-active-project")!))
      .observe(stage, { attributes: true, attributeFilter: ["data-active-project"] });
    const frame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
    for (const id of ["salaread", "metro", "website"]) {
      document.querySelector(`[data-walk="${id}"]`)!.scrollIntoView({ block: "start" });
      await frame();
    }
    await new Promise((r) => setTimeout(r, 400));
    return changes;
  });
  expect(seen).toEqual(["website"]);
});

test("tapping the steel strip jumps to a section", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enterXRayOnPhone(page);
  await page.getByRole("button", { name: "Jump to KL Metro Typing" }).tap();
  const { top } = await page.locator('[data-walk="metro"]').evaluate((el) => el.getBoundingClientRect());
  const stage = await page.locator(".xray-stage-frame").boundingBox();
  expect(top).toBeCloseTo(stage!.y + stage!.height, -1);
});

test("a returning visitor lands on the section they left", async ({ page }) => {
  await enterXRayOnPhone(page);
  await page.getByRole("button", { name: "Jump to KL Metro Typing" }).tap();
  await page.getByRole("button", { name: "Notes on KL Metro Typing" }).tap();
  await page.getByRole("button", { name: "Close" }).tap();
  await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "metro");
  await expect(page.locator('[data-walk="metro"]')).toBeInViewport();
});
```

(`data-active-project` is a new attribute on the stage section, set to `activeProject.id`; add it in Step 3. `enterXRayOnPhone` is a helper in this spec: phone context, teardown marked seen, entrance settled, footer "Enter X-Ray" tapped, veil done.)

- [ ] **Step 2: Run them to verify they fail**

Run: `npx playwright test tests/xray-walk.spec.ts`
Expected: FAIL (tabs exist, no `[data-walk]`).

- [ ] **Step 3: Implement `usePhone`, `XRayWalk` and the stage branch** per the Decisions table. The current-section observer is one `IntersectionObserver` whose `rootMargin` top is `-(stageBottom + 140)px`, recomputed when the stage resizes (`ResizeObserver` on `stageRef`). The 120ms settle is a timeout reset on every change of the current section. The strip gets `items` built from `projects` (`weight: 1`, `tone: project.sheet`, `target: [data-walk="{id}"]`), `label="Where you are underneath"`, `variant="steel"`, `current`, no `publish`, no `visibleWhen`, and `offsetTop` equal to the stage height. Entry position: in a layout effect on mount, if `home.xrayProjectId` is not the first project, `scrollIntoView({ block: "start", behavior: "instant" })` its section.

- [ ] **Step 4: Walk CSS** inside the 540px block: the frame becomes `position: sticky; top: 40px; z-index: 2` with the Decisions height and the canvas layer filling it; each `[data-walk]` gets `min-height: 70svh`, `padding: 26px 20px 40px`, a hairline above, `scroll-margin-top: calc(40px + clamp(300px, 42svh, 360px))`. The steel strip: `[data-variant="steel"]` is `position: sticky; top: 0; z-index: 3` (not fixed, always visible), on `--xray-ground` at 96%, steel hairline, cells outlined in `--xray-hairline-strong`, the current cell's border in its accent and its ring in `--accent`.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npx playwright test tests/xray-walk.spec.ts`
Expected: all PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/xray/xray-walk.tsx src/components/xray/use-phone.ts src/components/xray/xray-stage.tsx src/app/globals.css tests/xray-walk.spec.ts
git commit -m "feat: walk X-Ray on phones, one specimen per section"
```

---

### Task 3: The walk with the teardown, without WebGL, and with reduced motion

**Files:**
- Modify: `src/components/xray/xray-walk.tsx` or `xray-stage.tsx` only if a test below fails
- Test: `tests/xray-walk.spec.ts`, `tests/teardown.spec.ts`

**Interfaces:**
- Consumes: Task 2.

- [ ] **Step 1: Write the tests:**

```ts
test("the first-entry teardown plays on a phone and hands over to the walk on Versus", async ({ page }) => {
  // no markTeardownSeen: let the teardown run, then skip it with a tap
  await enterXRayOnPhone(page, { teardown: true });
  await page.locator(".xray-stage-frame").tap();
  await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "versus");
  await expect(page.locator('[data-walk="versus"]')).toBeVisible();
});

test("without WebGL the emblem follows the sections", async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await enterXRayOnPhone(page);
  await page.getByRole("button", { name: "Jump to Salaread" }).tap();
  await expect(page.locator("[data-testid='xray-webgl-fallback']")).toBeVisible();
  await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "salaread");
});

test("reduced motion swaps specimens without morphing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enterXRayOnPhone(page);
  await page.getByRole("button", { name: "Jump to This website" }).tap();
  await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-reduced-motion", "true");
  await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "website");
});
```

(If the existing fallback test in `tests/xray.spec.ts` forces no-WebGL differently, use its method instead of the `getContext` stub.)

- [ ] **Step 2: Run them**

Run: `npx playwright test tests/xray-walk.spec.ts tests/teardown.spec.ts`
Expected: PASS. Any failure is a real gap in Task 2's code: fix it there, in this task's commit. Update any phone-width test in `tests/teardown.spec.ts` that addresses `.xray-stage-hud` or the tabs, so it addresses the walk instead.

- [ ] **Step 3: Commit**

```bash
git add tests/xray-walk.spec.ts tests/teardown.spec.ts src/components/xray
git commit -m "test: the phone walk survives the teardown, no WebGL and reduced motion"
```

---

### Task 4: Frame budget, desktop unchanged, docs

**Files:**
- Modify: `DESIGN.md`
- Test: full suite

- [ ] **Step 1: Measure the walk on a slow phone.** With Playwright's CDP session (`Emulation.setCPUThrottlingRate { rate: 4 }`) at 390×844, record a trace while scrolling the walk top to bottom in 3s with WebGL on. Expected: median frame time ≤ 20ms and no long task over 100ms during the scroll. If it fails, lower the particle count under 540px in `xray-canvas.tsx` (the count is a constant there; halve it for phones) and measure again; record the numbers in the commit message.

- [ ] **Step 2: Look at it.** `impeccable shot` the walk at 390×844 and 320×740 at three scroll positions, compare against comp X1, and fix what the look shows. Then try it on a real phone if one is available, and note in the commit message whether it was.

- [ ] **Step 3: Prove desktop is untouched.** At 1440×900 and 800×1000 in X-Ray, the tabs, Start cycle and the single panel are present (the existing `tests/xray.spec.ts` covers this; it must pass unchanged).

- [ ] **Step 4: Update DESIGN.md.** In Layout › X-Ray stage, replace "Under 800px the canvas becomes a 270–360px band and the controls stack first" with the 541–800px behaviour as it is and the phone walk under 540px (sticky stage, sections, steel strip, no cycle). In Specimen stage, add that on phones the specimen follows the walk and X-Ray still opens stationary.

- [ ] **Step 5: Run everything**

Run: `npm run typecheck && npm run lint && npx playwright test`
Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add DESIGN.md src/components/xray/xray-canvas.tsx
git commit -m "docs: record the phone X-Ray walk; keep it inside the frame budget"
```
