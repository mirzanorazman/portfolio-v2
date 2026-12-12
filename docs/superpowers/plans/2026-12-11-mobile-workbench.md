# Mobile Workbench (A + D) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Under 540px, turn the stacked feed back into a bench (direction A) and give touch visitors a map that follows their scroll (direction D), with the entrance and scroll reveals finishing the bench's arrival on a phone.

**Architecture:** One new pure function, `phoneLay`, derives each object's phone placement (side, width, tilt, overlap) from the existing `table` list, so a new object still needs no layout code. A second pure function, `phonePlanSlots`, turns those placements into the plan that the website map, the masthead strip and the phone entrance all draw. A small client strip tracks the object on screen and publishes it as `html[data-table-at]`; CSS rings the matching map cell. Scroll reveals reuse the entrance's once-per-session rule.

**Tech Stack:** Next.js 16.5 App Router, React 19.3, TypeScript, global CSS (`src/app/globals.css`), GSAP 3.15 (entrance only), Playwright 1.65. No new dependencies.

**Spec:** This plan argues from the approved comps on the Claude design canvas [Mobile Workbench directions](https://claude.ai/artifact/W48NryoBVuatEjY6y8kWV7) (boards "A · A narrower bench" and "A + D · The map follows your scroll") and from the motion decisions below. Read `DESIGN.md` (Layout, Components › Cards, Motion) and `AGENTS.md` (read `node_modules/next/dist/docs/` before touching Next APIs). Load the Impeccable craft floor (`~/.claude/skills/impeccable/reference/craft-floor.md`) before any UI edit.

## Global Constraints

- Everything in this plan applies only at `max-width: 540px`. Desktop and tablet (541px and up) must render pixel-identical to today; Task 7 proves it.
- Curves: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for every transition here. Never `ease-in`, never `transition: all`, never `scale(0)`.
- Phone transforms use the individual CSS properties `translate` and `rotate`, never `transform`, so they compose with the entrance's GSAP `transform` and the existing `transform: rotate(…)` on `.photo-print` / `.website-object` (which become `transform: none` under 540px).
- `prefers-reduced-motion: reduce` is always honoured. Never force motion. Reduced motion gets a 200ms opacity fade instead of travel and tilt, instant jumps, instant ring changes, and the pencil tick already drawn.
- Reveals play once, only on a visit where the entrance plays (first visit of the session, or "Replay entrance ↺"). Article returns, reloads within the session, and "Skip entrance" show everything settled.
- Nothing that moves may block input: pending objects keep `pointer-events` and are revealed instantly on `focusin`.
- Touch targets: strip buttons have a 44px hit area (cells can look 14px tall). Controls inside objects keep today's phone sizes (36px pills, 44px metro input and action).
- No numbered labels in the strip or the phone map; the map's numbers stay where they are today (`data-wire-num`), nothing new.
- Glyphs keep one meaning each (↗ leaves the site, × closes, → advances, ↺ replays). The strip uses none.
- Copy is unchanged everywhere except the strip's accessible labels: `Jump to {title}` for each button and `Where you are on the table` for the strip's `nav` label.

## Decisions (from the comps and the motion review)

| What | Value |
|---|---|
| Phone width by span (projects) | 12 → 1, 7 → 1, 5 → 0.88, 4 → 0.65, 3 → 0.59 |
| Phone width (photos) | 0.74 |
| Side | first drawn object `full`; later drawn objects alternate `right`, `left`, `right`…; any width of 1 is `full` but still takes its turn in the alternation; notes are `full` and skip the alternation |
| Tilt | photos 2.4deg (applied to `.photo-print`, caption stays level); the last drawn object, when it is a project, −2.4deg; everything else 0 |
| Overlap | photos 16px; the last drawn project 58px; otherwise 0. An overlapping object is `raised` (z-index above its predecessor) |
| Reserve | the object before an overlapping one gets `reserveBelow = overlap + 6` px of bottom padding, and its actions row aligns to its own far side, so the laid object never covers a control |
| Map strip | fixed bar, 40px tall, paper at 96%, hairline below; visible only while `#table-heading` is above the viewport top and `#table`'s bottom is below 40px; fades in with `opacity 0→1` + `translate: 0 -4px → 0`, 200ms |
| Current object | the last drawn object whose top has passed 45% of the viewport height; none before the first |
| Ring | `outline-color` transparent → `var(--accent)`, 140ms; same in the strip and on the map |
| Jump | `scrollIntoView({ block: "start", behavior })`, `behavior` is `"smooth"` unless reduced motion; objects get `scroll-margin-top: 52px` |
| Object reveal | at 15% visible: `opacity 0→1`, `translate: 0 14px → 0`, laid objects `rotate: tilt+2deg → tilt`; 460ms |
| Part reveal | 80ms after its object: `translate: 0 10px → 0`, `rotate: 1deg → 0`, 320ms. Parts: `.versus-scorecard`, `[data-salaread-frame]` (rises 12px instead of 10), the metro ticket (`.metro-stage`, see Task 5) |
| Pencil tick | `.website-here::before` draws with `scale: 0 1 → 1 1` (`transform-origin: left`), 320ms, after the website sheet settles |
| Reduced motion | reveal is `opacity 0→1` over 200ms, nothing else moves |

## Review Focus

- **A seventh object added to `table`** (for example a `full` default project before the note) must place, map, strip and reveal with no code change. Task 1 and Task 6 pin it with the `lego` fixture already in `tests/table.spec.ts`.
- **Keyboard on a phone-sized window** (Tab into an object below the fold before it reveals) must show it settled at once. Task 5 pins it.
- **Rotating to landscape or resizing across 540px** mid-visit must not leave objects hidden or the strip stuck: pending reveals resolve when the media query stops matching. Task 5 pins it.
- **X-Ray on a phone**: the paper strip must not render in X-Ray (the X-Ray walk plan adds its own steel strip), and `html[data-table-at]` must be cleared when the table unmounts. Task 3 pins it.
- **A laid object covering a control** (website sheet over metro links, photo over the scorecard's Next match): every button and link on the phone table must be the top element at its own centre. Task 2 pins it.

---

## File responsibilities

| File | Change |
|---|---|
| `src/components/worktable/table-plan.ts` | Add `PhoneLay`, `phoneLay`, `PhoneSlot`, `phonePlanSlots`. Pure, no DOM. |
| `src/components/worktable/table-layout.ts` | Export `tablePhoneLay` and `tablePhonePlan` computed once from the content list. |
| `src/components/worktable/table-context.tsx` | `TableCell` gains `phone: PhoneLay`. |
| `src/components/worktable/worktable.tsx` | Fill `phone` on each cell. |
| `src/components/worktable/project-object.tsx`, `photo-fragment.tsx` | Render the cell's phone lay as data attributes and CSS custom properties. |
| `src/components/worktable/website-tile.tsx` | Give each map cell its phone slot; add the `data-table-at` ring rule. |
| `src/components/worktable/table-strip.tsx` (new) | The masthead strip: visibility, current object, jumps, `data-table-at`. |
| `src/components/phone-reveal.ts` (new) | Arms and resolves the once-per-visit scroll reveals. |
| `src/components/entrance.tsx` | Phone drawing of the narrow plan; hand below-the-fold objects to the reveal. |
| `src/components/xray/workshop-mode.tsx` | Mount `TableStrip` beside the Editorial table only. |
| `src/app/globals.css` | The phone bench, map, strip and reveal rules, inside the existing `@media (max-width: 540px)` block or one new block after it. |
| `tests/table.spec.ts` | Pure-function tests for `phoneLay` and `phonePlanSlots`. |
| `tests/phone-bench.spec.ts` (new) | Browser tests at 390×844 and 320×740. |
| `DESIGN.md`, `DESIGN.json` sidecar if it records layout | Replace the under-540px table and map sentences; add the strip and reveal to Motion. |

---

### Task 1: Phone placement from the table list

**Files:**
- Modify: `src/components/worktable/table-plan.ts` (append after `planBoxPath`)
- Modify: `src/components/worktable/table-layout.ts`
- Test: `tests/table.spec.ts`

**Interfaces:**
- Consumes: `PlacedItem`, `placeTable`, `planItems` (existing).
- Produces:
  ```ts
  export type PhoneSide = "full" | "left" | "right";
  export type PhoneLay = {
    key: string;          // the item's data-assemble key
    side: PhoneSide;
    width: number;        // fraction of the table's width, 0–1
    tilt: number;         // degrees
    overlap: number;      // px pulled up over the previous object
    reserveBelow: number; // px of bottom padding kept clear for the next object
    raised: boolean;      // sits above the previous object
  };
  export function phoneLay(placed: readonly PlacedItem[]): PhoneLay[]; // one entry per placed item, same order, notes included

  export type PhoneSlot = { key: string; number: string; x: number; y: number; width: number; height: number; tilt: number };
  export type PhonePlanArea = { width: number; rowHeight: number; gap: number };
  export function phonePlanSlots(placed: readonly PlacedItem[], area: PhonePlanArea): { slots: PhoneSlot[]; height: number }; // drawn items only
  // table-layout.ts
  export const tablePhoneLay: PhoneLay[];
  export const tablePhonePlan: { slots: PhoneSlot[]; height: number }; // area { width: 100, rowHeight: 20, gap: 4 }
  ```

- [ ] **Step 1: Write the failing tests** in `tests/table.spec.ts`:

```ts
test("phone lay alternates the bench and lays the photo and the last sheet over their neighbours", () => {
  const lay = phoneLay(placeTable(table));
  expect(lay.map(({ key, side, width, tilt, overlap, reserveBelow, raised }) => [key, side, width, tilt, overlap, reserveBelow, raised])).toEqual([
    ["versus", "full", 1, 0, 0, 22, false],
    ["photo:annapurna", "right", 0.74, 2.4, 16, 0, true],
    ["salaread", "left", 0.65, 0, 0, 0, false],
    ["metro", "right", 0.88, 0, 0, 64, false],
    ["website", "left", 0.59, -2.4, 58, 0, true],
    ["note:table-rule", "full", 1, 0, 0, 0, false],
  ]);
});

test("a new full-width project takes its turn on the phone bench and the last sheet is still laid last", () => {
  const lay = phoneLay(placeTable(withLego, new Set(bench.map((p) => p.id))));
  const byKey = Object.fromEntries(lay.map((entry) => [entry.key, entry]));
  expect(byKey["lego-station"]).toMatchObject({ side: "full", width: 1, tilt: -2.4, overlap: 58, raised: true });
  expect(byKey.website).toMatchObject({ tilt: 0, overlap: 0, reserveBelow: 64 });
});

test("the phone plan stacks drawn objects and tucks overlapping ones", () => {
  const { slots, height } = phonePlanSlots(placeTable(table), { width: 100, rowHeight: 20, gap: 4 });
  expect(slots.map(({ key, x, y, width, height: h, tilt }) => [key, x, y, width, h, tilt])).toEqual([
    ["versus", 0, 0, 100, 20, 0],
    ["photo:annapurna", 26, 18, 74, 20, 2.4],
    ["salaread", 0, 42, 65, 20, 0],
    ["metro", 12, 66, 88, 20, 0],
    ["website", 0, 84, 59, 20, -2.4],
  ]);
  expect(height).toBe(104);
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npx playwright test tests/table.spec.ts -g "phone"`
Expected: FAIL, `phoneLay is not a function` (or not exported).

- [ ] **Step 3: Implement `phoneLay` and `phonePlanSlots`** in `table-plan.ts` with the Decisions table's values. In `phonePlanSlots`, `x` is 0 for `full` and `left` and `area.width × (1 − width)` for `right`; `y` starts at 0 and each next slot starts at `prevY + rowHeight + gap − (overlap > 0 ? rowHeight × 0.3 : 0)`; `height` is the last slot's bottom. Round to one decimal. Export `tablePhoneLay` and `tablePhonePlan` from `table-layout.ts`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx playwright test tests/table.spec.ts`
Expected: all PASS (existing tests unchanged).

- [ ] **Step 5: Commit**

```bash
git add src/components/worktable/table-plan.ts src/components/worktable/table-layout.ts tests/table.spec.ts
git commit -m "feat: derive phone placement and plan from the table list"
```

---

### Task 2: The narrower bench (direction A)

**Files:**
- Modify: `src/components/worktable/table-context.tsx`, `worktable.tsx`, `project-object.tsx`, `photo-fragment.tsx`
- Modify: `src/app/globals.css` (the `@media (max-width: 540px)` block at ~line 1008)
- Test: `tests/phone-bench.spec.ts` (new)

**Interfaces:**
- Consumes: `phoneLay` (Task 1).
- Produces: every `[data-assemble]` element carries `data-phone-side="full|left|right"`, `data-phone-raised` (present when raised) and inline custom properties `--phone-width` (a percentage, e.g. `74%`), `--phone-tilt` (e.g. `2.4deg`), `--phone-overlap` (px), `--phone-reserve` (px). Tasks 3–5 select on these.

- [ ] **Step 1: Write the failing tests** in a new `tests/phone-bench.spec.ts`. Use `test.use({ viewport: { width: 390, height: 844 } })` and an `addInitScript` that sets `workshop:entrance-seen:v1` to `"true"` (as `tests/motion.spec.ts:118` does):

```ts
test("the phone bench sits objects at their own widths and sides", async ({ page }) => {
  await page.goto("/");
  const table = page.locator(".worktable-grid");
  const box = await table.boundingBox();
  const photo = await page.locator('[data-assemble="photo:annapurna"]').boundingBox();
  const salaread = await page.locator('[data-assemble="salaread"]').boundingBox();
  const metro = await page.locator('[data-assemble="metro"]').boundingBox();
  expect(photo!.width / box!.width).toBeCloseTo(0.74, 1);
  expect(photo!.x + photo!.width).toBeCloseTo(box!.x + box!.width, 0);       // pushed right
  expect(salaread!.x).toBeCloseTo(box!.x, 0);                                 // left
  expect(metro!.x + metro!.width).toBeCloseTo(box!.x + box!.width, 0);       // right
});

test("no laid object covers a control on the phone bench", async ({ page }) => {
  await page.goto("/");
  const controls = page.locator(".worktable-grid :is(a, button, input)");
  for (const control of await controls.all()) {
    await control.scrollIntoViewIfNeeded();
    const covered = await control.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !(top === el || el.contains(top));
    });
    expect(covered, await control.textContent()).toBe(false);
  }
});

test("the phone bench never scrolls sideways at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npx playwright test tests/phone-bench.spec.ts`
Expected: the width/side test FAILS (every object is full width today); the other two may pass already, and must keep passing.

- [ ] **Step 3: Carry the lay onto the objects.** Add `phone: PhoneLay` to `TableCell`; fill it in `Worktable`'s `useMemo` by zipping `phoneLay(placed)` with the placed items. In `ProjectObject` and `PhotoFragment`, read the cell for their key from `useTableCells()` and render the attributes and custom properties named in Interfaces.

- [ ] **Step 4: Write the phone bench CSS** inside the 540px block:
  - `.worktable-grid > [data-assemble]`: `width: var(--phone-width); margin-top: calc(-1 * var(--phone-overlap)); padding-bottom` adds `var(--phone-reserve)`; `align-self: flex-start` for `left`, `flex-end` for `right`, `stretch` for `full`; `position: relative; z-index: 1` when `[data-phone-raised]`; `scroll-margin-top: 52px`.
  - `.photo-print` and `.website-object`: `transform: none; rotate: var(--phone-tilt)`. The photo figure itself does not rotate.
  - Versus: show the shuttle again (drop `display: none` on `.badminton-shuttle`, keep the trail hidden), crop the court to the sheet's top-right as in comp A, and hang `.versus-scorecard` 8px past the sheet's left edge with `rotate: -1.5deg`, inside the sheet's bottom padding.
  - Salaread: the mat is its 65% width; `[data-salaread-frame]` protrudes up and past the mat's right edge (about 54px) as in comp A, with enough top margin on the object (about 96px) that the phones clear the photo caption.
  - The actions row of an object with `--phone-reserve` > 0 aligns to its side: `flex-end` when `[data-phone-side="right"]`.
  - Delete the now-wrong lines (`.photo-print { transform: rotate(1.2deg) }`, the shuttle `display: none`).

- [ ] **Step 5: Run the tests to verify they pass, and look**

Run: `npx playwright test tests/phone-bench.spec.ts tests/table.spec.ts`
Expected: all PASS.
Then `~/.claude/skills/impeccable/scripts/impeccable shot http://localhost:3000 --viewport 390x844,320x740 --full` with the entrance seen, and compare against comp A. Fix what the look shows before moving on.

- [ ] **Step 6: Commit**

```bash
git add src/components/worktable/table-context.tsx src/components/worktable/worktable.tsx src/components/worktable/project-object.tsx src/components/worktable/photo-fragment.tsx src/app/globals.css tests/phone-bench.spec.ts
git commit -m "feat: lay the phone table as a bench, not a feed"
```

---

### Task 3: The strip that follows your scroll (direction D)

**Files:**
- Create: `src/components/worktable/table-strip.tsx`
- Modify: `src/components/xray/workshop-mode.tsx` (render `<TableStrip />` next to the Editorial table only)
- Modify: `src/app/globals.css`
- Test: `tests/phone-bench.spec.ts`

**Interfaces:**
- Consumes: `tablePlacement`, `tablePhonePlan` (Task 1); `projects`, `photos` from `@/content/workshop` for titles; `useOptionalWorkshopMode`.
- Produces (the X-Ray walk plan, `2026-12-11-mobile-xray-walk.md`, reuses all of this):
  ```ts
  export type StripItem = { key: string; title: string; weight: number; tone: string; target: string }; // target: CSS selector of the element tracked and jumped to
  export type TableStripProps = {
    items: readonly StripItem[];
    label: string;                 // the nav's accessible name
    variant: "paper" | "steel";    // paper: Editorial; steel: X-Ray
    publish?: boolean;             // write html[data-table-at]; Editorial only
    visibleWhen?: { after: string; until: string }; // selectors; omitted = always visible under 540px
    onCurrentChange?: (key: string | null) => void;
    current?: string | null;       // controlled: when given, the strip shows this item as current and does not observe
    offsetTop?: number;            // px of fixed or sticky chrome under the strip, added to the jump offset; default 12
  };
  export function TableStrip(props: TableStripProps): JSX.Element;
  export function editorialStripItems(): StripItem[]; // from tablePlacement + tablePhonePlan
  ```
  With `publish`, it keeps `document.documentElement.dataset.tableAt` set to the current item's key (or deletes it), and deletes it on unmount. Task 4 reads that attribute. `workshop-mode.tsx` mounts `<TableStrip items={editorialStripItems()} label="Where you are on the table" variant="paper" publish visibleWhen={{ after: "#table-heading", until: "#table" }} />` beside the Editorial table only.

- [ ] **Step 1: Write the failing tests:**

```ts
test("the strip appears once the table heading scrolls away and rings the object on screen", async ({ page }) => {
  await page.goto("/");
  const strip = page.getByRole("navigation", { name: "Where you are on the table" });
  await expect(strip).toBeHidden();
  await page.locator('[data-assemble="salaread"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 120));
  await expect(strip).toBeVisible();
  await expect(strip.getByRole("button", { name: "Jump to Salaread" })).toHaveAttribute("aria-current", "location");
  await expect(page.locator("html")).toHaveAttribute("data-table-at", "salaread");
});

test("tapping a strip cell jumps to its object", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // instant jump keeps the test exact
  await page.goto("/");
  await page.locator('[data-assemble="photo:annapurna"]').scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Jump to KL Metro Typing" }).click();
  const top = await page.locator('[data-assemble="metro"]').evaluate((el) => el.getBoundingClientRect().top);
  expect(top).toBeCloseTo(52, -1);
});

test("the strip is desktop-free and X-Ray-free", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Show underneath/ }).click();
  await expect(page.getByRole("navigation", { name: "Where you are on the table" })).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveAttribute("data-table-at", /.*/);
  await page.setViewportSize({ width: 1440, height: 900 });
  // back in Editorial at desktop width the strip is never shown
});
```

(Finish the last test by exiting X-Ray and asserting the strip `toBeHidden()` after scrolling past `#table-heading`.)

- [ ] **Step 2: Run them to verify they fail**

Run: `npx playwright test tests/phone-bench.spec.ts -g "strip"`
Expected: FAIL, navigation not found.

- [ ] **Step 3: Implement `TableStrip`.** A `<nav aria-label="Where you are on the table" className="table-strip">` holding one `<button type="button" aria-label="Jump to {title}">` per drawn slot (titles: project `title`, photo `title`, KL Metro Typing for `metro`), `flex-grow` proportional to the slot's height, each wrapping a 14px tone cell with `data-wire-tone` from the cell's sheet, plus a mono italic current-title label as in the comp. One `IntersectionObserver` for `visibleWhen` (visible once `after` is above the viewport top and while `until`'s bottom is below 40px); one with `rootMargin: "-45% 0px -54% 0px"` over each item's `target` for the current item. Jump per the Decisions table, offset by `40 + offsetTop`. When `current` is passed, skip the current-item observer and ring that key. Nothing in the component knows about tables or modes: Editorial passes `editorialStripItems()`; `variant` only switches the CSS (`data-variant`).

- [ ] **Step 4: Strip CSS.** `.table-strip { display: none }` by default; under 540px it is `position: fixed; inset: 0 0 auto; height: 40px`, paper at 96%, hairline below, hidden (`opacity: 0; translate: 0 -4px; pointer-events: none; visibility: hidden` after the fade) until `[data-visible]`, then shown per the Decisions table. Buttons: 44px hit area. Ring: `aria-current` cell gets `outline-color: var(--accent)` over 140ms. Reduced motion: no translate, no transition.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npx playwright test tests/phone-bench.spec.ts tests/xray.spec.ts`
Expected: all PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/worktable/table-strip.tsx src/components/xray/workshop-mode.tsx src/app/globals.css tests/phone-bench.spec.ts
git commit -m "feat: add a phone table strip that follows the scroll"
```

---

### Task 4: The website map draws the phone bench

**Files:**
- Modify: `src/components/worktable/website-tile.tsx`
- Modify: `src/app/globals.css` (the `.wire-grid` / `.wire-cell` rules, inside the 540px block)
- Test: `tests/phone-bench.spec.ts`

**Interfaces:**
- Consumes: `phonePlanSlots` (Task 1), `html[data-table-at]` (Task 3).
- Produces: each `.wire-cell` carries `--phone-x`, `--phone-y`, `--phone-w`, `--phone-h` (percentages of the map) and `--phone-tilt`; `.wire-grid` carries `--phone-map-ratio` (`100 / height`).

- [ ] **Step 1: Write the failing tests:**

```ts
test("on a phone the website map draws this stack, not the desktop table", async ({ page }) => {
  await page.goto("/");
  const map = page.locator("#website-map");
  const cell = (key: string) => map.locator(`[data-wire-key="${key}"]`).boundingBox();
  const [versus, photo, salaread, metro] = await Promise.all(["versus", "photo:annapurna", "salaread", "metro"].map(cell));
  expect(photo!.y).toBeGreaterThan(versus!.y);       // stacked, not side by side
  expect(salaread!.y).toBeGreaterThan(photo!.y);
  expect(metro!.x).toBeGreaterThan(salaread!.x);     // metro pushed right
});

test("the map rings the object the strip says you are on", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-assemble="metro"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 120));
  const ring = await page.locator('#website-map [data-wire-key="metro"]').evaluate((el) => getComputedStyle(el).outlineColor);
  expect(ring).toBe("rgb(198, 76, 49)");
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npx playwright test tests/phone-bench.spec.ts -g "map"`
Expected: FAIL (cells sit in a 12-column grid).

- [ ] **Step 3: Implement.** Compute `phonePlanSlots(cells, { width: 100, rowHeight: 20, gap: 4 })` in `WebsiteTile` and set the custom properties on each cell. Under 540px, `.wire-grid` becomes `position: relative; aspect-ratio: var(--phone-map-ratio)` and `.wire-cell` becomes `position: absolute; left/top/width/height` from its properties with `rotate: var(--phone-tilt)` (the print tone's `transform: rotate(-3.5deg)` becomes `none` there). Add to `lightRules`, inside `@media (max-width: 540px)`, one rule per cell: `html[data-table-at="${cell.key}"] .wire-cell[data-wire-key="${cell.key}"] { outline-color: var(--accent); transition-duration: 140ms; }` (keys come from the table plan only, never visitors, as today). The `[data-wire-self]` ellipse and "you are here" stay.

- [ ] **Step 4: Run the tests to verify they pass, and look** at 390 and 320 against comp A's website sheet.

Run: `npx playwright test tests/phone-bench.spec.ts tests/table.spec.ts`
Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/worktable/website-tile.tsx src/app/globals.css tests/phone-bench.spec.ts
git commit -m "feat: draw the phone bench on the website map"
```

---

### Task 5: The phone entrance and once-per-visit reveals

**Files:**
- Create: `src/components/phone-reveal.ts`
- Modify: `src/components/entrance.tsx`
- Modify: `src/components/worktable/metro-toy.tsx` (add `className="metro-stage"` to the ticket wrapper if it has no stable class; check first)
- Modify: `src/app/globals.css`
- Test: `tests/phone-bench.spec.ts`, `tests/motion.spec.ts`

**Interfaces:**
- Consumes: `tablePhonePlan` (Task 1), `[data-phone-*]` (Task 2).
- Produces:
  ```ts
  // phone-reveal.ts
  export const PHONE_QUERY = "(max-width: 540px)";
  /** Marks every drawn object whose top is below the viewport as pending and reveals each once at 15% visible. Returns a cancel that shows everything settled. */
  export function armPhoneReveal(table: HTMLElement): () => void;
  ```
  Pending objects carry `data-phone-reveal="pending"`; revealed ones `data-phone-reveal="visible"`; the attribute is removed 600ms after reveal so settled objects carry no motion state.

- [ ] **Step 1: Write the failing tests** (no `entrance-seen` init script in these; each test lets the entrance run):

```ts
test("on a phone the entrance draws the narrow plan", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".entrance-drawing--phone")).toBeVisible();
  await expect(page.locator(".entrance-drawing--table")).toBeHidden();
});

test("objects below the fold arrive as they scroll in, once", async ({ page }) => {
  await page.goto("/");
  await page.locator(".entrance-stage").waitFor({ state: "hidden" });
  const metro = page.locator('[data-assemble="metro"]');
  await expect(metro).toHaveAttribute("data-phone-reveal", "pending");
  await metro.scrollIntoViewIfNeeded();
  await expect(metro).not.toHaveAttribute("data-phone-reveal", "pending");
  await page.reload();
  await expect(metro).not.toHaveAttribute("data-phone-reveal", /.*/);   // same session: settled
});

test("keyboard focus reveals a pending object at once", async ({ page }) => {
  await page.goto("/");
  await page.locator(".entrance-stage").waitFor({ state: "hidden" });
  await page.locator('[data-assemble="metro"] input').focus();
  await expect(page.locator('[data-assemble="metro"]')).not.toHaveAttribute("data-phone-reveal", "pending");
});

test("skipping the entrance leaves the phone bench settled", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Skip entrance/ }).click();
  await expect(page.locator('[data-phone-reveal="pending"]')).toHaveCount(0);
});

test("widening past 540px resolves pending reveals", async ({ page }) => {
  await page.goto("/");
  await page.locator(".entrance-stage").waitFor({ state: "hidden" });
  await page.setViewportSize({ width: 800, height: 844 });
  await expect(page.locator('[data-phone-reveal="pending"]')).toHaveCount(0);
});

test("reduced motion fades phone reveals without travel", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const metro = page.locator('[data-assemble="metro"]');
  await expect(metro).toHaveAttribute("data-phone-reveal", "pending");   // first visit still arms the fade
  await metro.scrollIntoViewIfNeeded();
  const { translate, rotate } = await metro.evaluate((el) => getComputedStyle(el));
  expect([translate, rotate]).toEqual(["none", "none"]);
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npx playwright test tests/phone-bench.spec.ts -g "entrance|reveal|pending"`
Expected: FAIL.

- [ ] **Step 3: Phone drawing.** In `Entrance`, keep today's SVG as `.entrance-drawing--table` and add `.entrance-drawing--phone` (`viewBox="0 0 240 400"`): the same registration marks scaled to the portrait frame, a table outline, `tablePhonePlan` slots drawn with `planBoxPath` at area `{ width: 180, rowHeight: 48, gap: 10 }` offset to (30, 60), tilts applied, slot numbers at `x + 8, y + 14`, and "room to keep rearranging" centred at y 370. CSS shows exactly one of the two by `PHONE_QUERY`. Build the timeline from the visible drawing's `[data-draw]` strokes only (choose the ref with `matchMedia(PHONE_QUERY).matches` when the timeline is built).

- [ ] **Step 4: Hand off below-the-fold objects.** On a phone, leave objects whose top is below `innerHeight` out of the settle choreography and call `armPhoneReveal(table)` when the timeline completes naturally. Under reduced motion the entrance already resolves at once on a first visit: arm the reveal there too (it is the 200ms fade). On skip, replay-skip, article return, X-Ray entry, or a session that has seen the entrance, do not arm (or call the cancel if armed). Replay entrance re-arms.

- [ ] **Step 5: Implement `armPhoneReveal`.** One `IntersectionObserver` (`threshold: 0.15`), a `focusin` listener per pending object, a `matchMedia(PHONE_QUERY)` change listener that cancels when it stops matching. Return a cancel that disconnects everything and removes `data-phone-reveal`.

- [ ] **Step 6: Reveal CSS** inside the 540px block, values from the Decisions table: `[data-phone-reveal="pending"]` sets the start pose (`opacity: 0; translate: 0 14px; rotate: calc(var(--phone-tilt) + 2deg)` for laid objects, applied to the element that carries the tilt); `"visible"` transitions `opacity, translate, rotate` over 460ms; parts transition 320ms with an 80ms delay; the website tick draws 320ms after its sheet (`transition-delay: 460ms`). Under `prefers-reduced-motion: reduce`: only `opacity`, 200ms, no part or tick motion.

- [ ] **Step 7: Run the tests to verify they pass**

Run: `npx playwright test tests/phone-bench.spec.ts tests/motion.spec.ts`
Expected: all PASS, including every existing entrance test.

- [ ] **Step 8: Record the motion and look.** Record a 390×844 scroll through the table (Playwright `recordVideo`) and check the arrivals feel like objects settling, not cards sliding; dispatch `impeccable-motion-reviewer` on the capture if available and fix its material findings.

- [ ] **Step 9: Commit**

```bash
git add src/components/phone-reveal.ts src/components/entrance.tsx src/components/worktable/metro-toy.tsx src/app/globals.css tests/phone-bench.spec.ts
git commit -m "feat: draw the phone plan and let objects arrive as they scroll in"
```

---

### Task 6: A new object still needs no layout code

**Files:**
- Test: `tests/phone-bench.spec.ts`, `tests/table.spec.ts`

**Interfaces:**
- Consumes: everything above; the `lego` fixture and `render` helper in `tests/table.spec.ts`.

- [ ] **Step 1: Write the test** in `tests/table.spec.ts`: render `Worktable` with `withLego` and assert the lego tile's markup carries `data-phone-side="full"`, `--phone-overlap:58px`, and the website map markup has a `data-wire-key="lego-station"` cell with `--phone-y` set.

- [ ] **Step 2: Run it**

Run: `npx playwright test tests/table.spec.ts -g "lego"`
Expected: PASS. If it fails, the fault is in Task 1–4 code reading anything but the table list; fix it there.

- [ ] **Step 3: Commit**

```bash
git add tests/table.spec.ts
git commit -m "test: a new object lays itself on the phone bench"
```

---

### Task 7: Desktop is untouched; docs follow the build

**Files:**
- Modify: `DESIGN.md` (Layout › The table; Components › Cards › This website; Navigation › Mobile; Motion), and its sidecar if it records the same facts
- Test: full suite

- [ ] **Step 1: Prove desktop is untouched.** Take `impeccable shot` captures at 1440×900, 1100×800 and 800×1000 from a checkout of `main` (a temporary git worktree), with the entrance seen; repeat on this branch and diff them (`magick compare -metric AE`). Expected: 0 differing pixels outside the entrance stage.

- [ ] **Step 2: Update DESIGN.md.** Replace "Under 540px the table stacks vertically (…)" with the phone bench (widths by span and kind, alternating sides, photo and last sheet laid over their neighbours, reserve for controls); replace "the map keeps its 12 columns on mobile, with 30px cells, while the real table stacks" with "on phones the map draws the phone bench"; add the strip to Navigation › Mobile; add the phone entrance drawing, the scroll reveals and their reduced-motion fallback to Motion, with the Decisions table's values.

- [ ] **Step 3: Run everything**

Run: `npm run typecheck && npm run lint && npx playwright test`
Expected: all pass, no new warnings.

- [ ] **Step 4: Commit**

```bash
git add DESIGN.md
git commit -m "docs: record the phone bench, strip and reveals in DESIGN.md"
```
