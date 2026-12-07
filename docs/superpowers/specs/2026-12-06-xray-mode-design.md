# X-Ray Mode: See the Workshop Underneath

Date: 2026-12-06

Status: Approved by the user in chat on 2026-12-06. Revised the same day after design review (see §7).

## 1. Intent and Why

The portfolio's default **Warm Editorial** mode is intentionally calm, tactile, and typographic—a well-arranged table of projects, photography, and notes. **X-Ray Mode** is its intentional 180-degree counterpart: not a utility dark theme that mirrors the OS setting, but an opt-in lens that peels back the warm paper surface to **"see the workshop underneath."**

It combines two purposes:
- **Meaning (Making-Of Lens):** Editorial mode shows the finished objects on the table; X-Ray mode pulls each built project out of the bento grid onto a focused center stage and brings its hidden `makingNote` (how it was built, what broke, what changed) right to the surface alongside the work.
- **Contrast (Playful Kinetic Atmosphere):** Editorial mode is still and quiet; X-Ray mode introduces a dark, tactile 3D particle atmosphere with drag-to-orbit, smooth morphing transitions, a cursor-driven X-Ray reveal window, and subtle kinetic motion touches.

Visual and motion references:
- **Norrvik (`https://norrvik-template.modulify.website`, hero `.cf-stage`):** Fixed-viewport centered 3D procedural point-cloud stage that auto-cycles and morphs smoothly through 4 specimens with vortex swirl, drag-to-orbit, and click switching. Used as a *motion-faithful* reference via `/reanimate`, not a visual clone.
- **Roi Lagunzad (`https://www.roilagunzad.com`):** Atmospheric editorial serif + hairline framing around a 3D centerpiece, a cursor-tracking X-Ray wireframe window (monochrome dotted/wireframe outside, warm color revealed inside), and light character-scramble motion touches on state change.

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- Always open in Warm Editorial (light) mode on every fresh page load, completely independent of `prefers-color-scheme: dark`.
- Offer two intentional entry points: a discreet toggle hidden in the masthead (revealed on hover/focus) and a playful teaser in the footer for visitors who finish scrolling.
- Fold the editorial Introduction and Bento Worktable (`On the table`) into a single unified **X-Ray Stage** when X-Ray mode is active—zero duplication between a 3D hero and a project grid underneath.
- Reuse the single curated data source in `src/content/workshop.ts` (`projectById`, `projects`, `notebookEntries`) without inventing new copy or metrics.
- Keep **The Notebook** and **A Little About This Place** below the stage, thoughtfully tweaked to belong to the dark-editorial "underneath" mood.
- Keep Three.js and the WebGL stage **out of the initial Editorial load**: `three` and the canvas module load only when X-Ray is requested (or are warmed when an X-Ray entry control is hovered or focused). The mode provider, toggles, veil, fallback emblem and X-Ray CSS tokens do ship in the initial load and must stay small; verify against the `next build` chunk output rather than claiming a literal 0 KB.
- Ensure future additions to `src/content/workshop.ts` automatically work in X-Ray mode via a clean fallback 3D particle generator so adding a project never requires authoring a bespoke 3D sculpture.

### Non-Goals
- No OS/system dark-mode synchronization (`prefers-color-scheme: dark` is ignored for mode selection).
- No separate routes, full case-study pages, sound effects/BGM, or CMS/backend data fetching.
- No custom 3D representations for non-project Editorial items (`From the camera roll` photography placeholder and the `"Small things are worth documenting"` loose quote stay exclusive to Editorial mode).

### Anti-Goals (What X-Ray Must NOT Do)
- **No cold CAD spec-sheet overload:** Do not copy Norrvik's heavy architectural telemetry (`YAW/PITCH`, `IDX-7F`, `ZN-01`, clinical sensor readouts). X-Ray should feel like *this* personal workshop underneath—warm editorial typography, restrained drafting marks, and playful craft.
- **No bento duplication:** Never render the editorial bento cards below the X-Ray stage.
- **No "two disconnected websites" feel:** Keep the same masthead, typography family (`Newsreader Variable`, `DM Sans Variable`, monospace accents), curated copy, Notebook, and About so switching feels like flipping the same space inside out.
- **No technical rabbit hole:** Do not add React Three Fiber, external `.glb` model pipelines, or fragile multi-scene post-processing stacks.

## 3. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| --- | --- | --- | --- |
| **1. Plain Three.js + custom GLSL shader, calibrated with `/reanimate`** | Capture Norrvik's `.cf-stage` morph motion via `/reanimate` (`motion-faithful`), then implement one isolated, dynamically imported Three.js `<canvas>` with a custom `Points` shader for GPU morphing and a cursor-driven X-Ray color-reveal window. | True 60fps WebGL atmosphere, crisp shader-based X-Ray color reveal, 3,000+ smooth particles, zero React 19 peer-dependency churn, no `three` in the default Editorial load. Adds `three` (+ `@types/three`) and one isolated shader module. | **Selected** |
| **2. Zero-dependency 2D `<canvas>` 3D projection + GSAP** | Pure TypeScript 3D perspective projection on a 2D `<canvas>` without Three.js. | Zero new runtime dependencies and tiny lazy chunk, but CPU-bound (~1,500–2,000 particle ceiling on Retina), less atmospheric depth/shader crispness, and cannot verify 1:1 against `/reanimate`'s WebGL trace. | Not selected |
| **3. React Three Fiber (`@react-three/fiber` + `@react-three/drei`)** | Declarative JSX 3D scene inside a lazy client boundary. | Heaviest dependency stack and frequent React 19 peer-dependency friction (`react@19.3.1`, `next@16.5.0`) for what is intentionally a single focused canvas. | Not selected |

## 4. Architecture and Behavior

### 4.1 Mode State & Lifecycle
- **Default state:** `"editorial"` on every fresh page load. Mode state lives in memory inside a small top-level client provider/wrapper (`WorkshopModeProvider` or equivalent) rather than persisting to `localStorage` *(our call: guarantees every new visit opens in calm Editorial mode as intended; toggling back and forth during a visit is instant)*.
- **DOM reflection:** Sets `data-mode="editorial"` or `data-mode="xray"` on `<html>` (server-rendered as `editorial` in `src/app/layout.tsx`, then updated by the provider) so CSS tokens in `src/app/globals.css` transition cleanly without re-architecting existing Editorial classes. It must be `<html>`, not the shell: `body` paints `var(--paper)`, so a shell-level attribute would leave paper-coloured overscroll and margins in X-Ray. Each mode also sets `color-scheme` (`light` in Editorial, `dark` in X-Ray) so scrollbars and native controls follow the mode, never the OS.
- **Entrance interaction:** On initial load (Editorial mode), `src/components/entrance.tsx` behaves identically to today and passes all existing Playwright tests in `tests/motion.spec.ts` and `tests/workshop.spec.ts`. If X-Ray is activated while the entrance is running, the entrance finishes immediately. When in X-Ray mode, `Replay entrance` is hidden *(our call: the drafting entrance specifically assembles the Editorial bento table, so keeping it Editorial-only avoids an awkward cross-mode flash)*.
- **Entrance after a round trip:** Exiting X-Ray remounts the bento as new DOM nodes. `entrance.tsx` currently collects `#table [data-assemble]` once on mount, so it must collect them each time an entrance starts; otherwise `Replay entrance` after X-Ray → Editorial animates detached nodes and the visible table never moves.
- **Without JavaScript:** X-Ray controls (masthead toggle, footer teaser) render only after hydration. The no-JS page stays exactly the Editorial page, with no buttons that do nothing.

### 4.2 Entry, Exit & Toggle Choreography

> **Amended 2026-12-08:** the first entry in a session plays the teardown instead of the quick veil. See `2026-12-08-xray-teardown-design.md`.

1. **Hidden Header Toggle (Masthead):**
   - **In Editorial mode (`> 1100px`, fine pointer):** The `Enter X-Ray` toggle is hidden inside the `.masthead-note` slot (`"A personal space, in progress"`). At rest, only the calm status dot and label are visible. Hovering (`@media (hover: hover) and (pointer: fine)`) or focusing inside this slot (`:focus-within`) smoothly reveals `Enter X-Ray`. The reveal must not move the masthead: the slot reserves its width (or the button overlays the note), so the nav links never shift. The button stays focusable at rest (hidden with opacity/clip, not `display: none`) and is fully visible whenever it has focus.
   - **In X-Ray mode (all viewport widths)** *(our call)*: Because a visitor may enter via the footer teaser without ever seeing the hidden header slot—and because `.masthead-note` is hidden at `<= 1100px`—once X-Ray is active, the masthead **always shows a discreet, compact `Exit X-Ray` button** at all viewport widths so leaving X-Ray never requires hunting.
2. **Footer Teaser:**
   - In Editorial mode, the footer presents a quiet, inviting prompt teasing X-Ray mode (e.g., *"See the workshop underneath"* + X-Ray switch button), which also serves as the primary discovery path on mobile/tablet (`<= 1100px`).
   - In X-Ray mode, the footer control flips to a calm return-to-Editorial button.
3. **Scene-Setup Reveal Choreography (Unified Darkroom Veil):**
   - **Entering X-Ray (from either header or footer):** Both entry points run the exact same signature ~600ms darkroom transition (200ms cover, swap behind the opaque veil once the stage has painted, 400ms reveal)—a brief dark blueprint veil closes cleanly over the viewport, swaps to `data-mode="xray"` and initializes the lazy Three.js stage behind the veil (positioning at the top stage with **zero visible scroll-back**), then lifts directly onto the centered 3D stage as the particles **condense from a soft scattered cloud into `01 Versus`** (~700ms `ease-out`) and the hairline frame and Making-Of caption settle in.
   - **Exiting X-Ray (back to Editorial):** Asymmetric, snappier timing—a clean ~250ms crossfade right back to warm paper without repeating the theatrical veil.
   - **Interruptible & reduced motion:** Rapid toggling cancels in-flight transitions cleanly; under `prefers-reduced-motion: reduce`, mode switches swap directly with a brief opacity fade and show the assembled static 3D frame immediately.
   - **Chunk warm-up:** Hovering or focusing any X-Ray entry control starts loading the stage chunk, so the veil usually lifts onto a warm cache.
4. **Focus and Scroll on Switching:**
   - **Entering:** Once the veil lifts, focus moves to the stage's `h1` (`tabIndex={-1}`, `preventScroll`), so keyboard and screen-reader users land at the start of the new content. Under reduced motion this happens immediately.
   - **Exiting:** Focus moves to the counterpart control in the same place (masthead `Exit X-Ray` → masthead `Enter X-Ray`; footer `Back to warm editorial` → footer X-Ray teaser button). Where the counterpart isn't displayed (the masthead slot is hidden at `<= 1100px`), focus moves to `#main-content` with `preventScroll`.
   - **Exit scroll anchoring:** The stage and the intro + bento differ in height. If the reader is past the stage (in the Notebook, About or footer), the swap keeps `#notebook` at the same viewport offset by correcting scroll in the same frame as the DOM swap (layout effect, before paint), so the content under the reader does not jump. If the reader is on the stage, the page returns to the top. Clamping at the end of the page is acceptable.

### 4.3 Unified X-Ray Stage (Replaces Introduction + Bento Worktable)

> **Amended 2026-12-08:** the first entry in a session plays the teardown instead of the quick veil. See `2026-12-08-xray-teardown-design.md`.

When `mode === "xray"`, `.introduction` and the `.worktable-grid` bento are unmounted/replaced by a single `#table` section containing the **X-Ray Stage** (preserving the `#table` anchor target so the masthead `Table` nav link stays valid; nav label remains `Table` to keep consistent landmarks).

- **Headings:** Removing `.introduction` removes the page's only `h1`, and removing the bento removes `On the table.`, which labels `#table`. The stage provides its own `h1` (e.g. *"The workshop, underneath."*, visually hidden unless the builder finds a quiet visible place for it) and `#table` is labelled by it, so each mode has exactly one `h1`.

- **Spatial Layout & Atmosphere (Centered Shell-Framed Stage + Perimeter Overlay):**
  - Framed inside `.workshop-shell` (`min(1248px, calc(100% - 128px))`) so Masthead, X-Ray Stage, Notebook, and About share one continuous editorial grid spine.
  - The 3D particle canvas owns the full centered stage inside a hairline-bordered dark-editorial container with quiet corner drafting marks (echoing `entrance.tsx`).
  - **Perimeter Making-Of Overlay (Desktop) / Clean Stack (Mobile):** On desktop, the active project's curated metadata from `src/content/workshop.ts` sits quietly along the stage's lower/perimeter band (with pointer-events scoped tightly to interactive controls so text never fights drag-to-orbit or the cursor X-Ray window), surfacing:
    - Index & status (`01 / Out in the world`)
    - Expressive serif `title` (`Newsreader Variable`) + `summary`
    - **Making note** (`project.makingNote`) right on stage—giving X-Ray its Making-Of meaning without requiring a modal dialog.
    - Clean specimen switcher (`01 Versus` · `02 Salaread` · `03 KL Metro Typing` · `04 This website`) with a subtle timer progress line and a pause/play toggle. X-Ray numbers projects only (01–04); the bento numbers every object, photograph included, so Salaread is `03` there and `02` here. This is intended.
  - On narrow/mobile viewports, the Making-Of prose and switcher stack cleanly below the 3D canvas frame so nothing overlaps the sculpture or causes horizontal overflow.
  - **Lazy-loaded 3D Engine (`next/dynamic`, `ssr: false`):** Loads `three` and the WebGL stage only after `mode === "xray"` is triggered; the darkroom veil masks the first-time chunk initialization cleanly. If the chunk isn't ready when the veil lifts, the veil does not wait: the stage shows the same static SVG wireframe emblem used for the WebGL fallback (§4.5), with the full Making-Of content and switcher working, and the particles condense in when the chunk arrives.
- **4 Procedural 3D Particle Specimens (+ Fallback):**
  - Every specimen uses a shared particle buffer count (tuned for 60fps, ~2,500–4,000 points) and morphs smoothly in place with a Norrvik-calibrated mid-transition swirl:
    1. **`versus` — Badminton Shuttlecock:** Cork hemisphere, 16 fanned feather ribs, woven hoop bands, and a subtle dotted flight arc. Warm reveal color: Versus vermilion (`#ff6b4a` / `#c64c31`).
    2. **`salaread` — Money Gauge:** Volumetric semicircular arc dial, radial tick marks, gently sweeping needle, and minimalist ledger bars. Warm reveal color: Salaread sage (`#a9c48d`).
    3. **`metro` — Moving Train Network:** Elevated intersecting Klang Valley rail curves, station nodes, and **continuously moving glowing particle train cars** traveling along the tracks. Warm reveal color: Metro powder blue (`#86b6f0`).
    4. **`website` — Workshop Blueprint:** Layered floating wireframe frames echoing the offset table sketch in `src/components/entrance.tsx`. Warm reveal color: Website lavender (`#cbb7e0`).
    5. **Fallback generator:** A clean procedural wireframe grid/prism for any future project added to `src/content/workshop.ts` that does not have a dedicated shape entry, keyed by `ProjectId` lookup with a safe default.
  - **Generator contract:** Every generator (bespoke or fallback) returns exactly the shared particle count from a deterministic seed. Specimens with moving parts (Metro trains, the Salaread needle) tag those particles with a per-particle animation channel and a parametric offset, evaluated each frame. When a morph starts, animated particles' targets freeze at their current evaluated position, and they resume moving when the morph completes. This keeps a single morph path for every specimen, animated or not.
- **Interactions & Playful Motion Touches:**
  - **Auto-cycle timer + manual switch:** Advances smoothly through the 4 specimens on a timer; clicking any tab or pressing arrow keys (when the stage switcher is focused) jumps directly and resets the timer. Pauses automatically when the browser tab is hidden (`visibilitychange`) or the stage scrolls off-screen (`IntersectionObserver`). It also pauses while the pointer is over the Making-Of panel or focus is inside the stage controls or panel, so a note is never swapped out mid-read. Automatic changes are not announced to assistive tech (no `aria-live`); the switcher follows the tabs pattern (`tablist` / `tab` / `tabpanel`), so manual changes are conveyed through focus.
  - **Drag-to-orbit with inertia:** Pointer-dragging on the canvas orbits the 3D specimen with smooth damping and gentle return to slow idle rotation on release (`pointercapture` + single-pointer guard). On touch, the canvas uses `touch-action: pan-y`: horizontal drags orbit (yaw only) and vertical drags scroll the page. When the browser takes over a vertical scroll it fires `pointercancel`, which releases the orbit with inertia instead of jumping.
  - **Ambient Reveal Sweep → Cursor X-Ray Window (Roi Lagunzad touch):** On arrival, during auto-cycling, on touch devices, and whenever the pointer is off-canvas, a slow subtle X-Ray reveal band drifts across the 3D specimen so each project's warm accent color glimpses through immediately. On fine-pointer `pointerenter`, the shader smoothly hands off from the ambient band to a crisp minimalist wireframe square tracking the cursor with spring/lerp damping—particles *outside* the square stay cool monochrome bone/slate while particles *inside* illuminate in the active project's signature warm workshop color. On `pointerleave`, the square fades gently back into the ambient sweep.
  - **Subtle Editorial Scramble Touch:** When switching specimens, the short index/status kicker runs a brief (~220ms) restrained character-settle/crossfade transition, while the serif title and `makingNote` crossfade cleanly so readability is never harmed.

### 4.4 Tweaked Sections Below the Stage
- **The Notebook (`#notebook`):** Keeps the exact 3 entries from `src/content/workshop.ts` and native `<details>` disclosures. In X-Ray mode, surfaces shift to the dark-editorial ground with fine blueprint-tinted hairline dividers, monospace entry numbers, warm-ivory serif titles, and subtle animated rule accents on expand.
- **A Little About This Place (`#about`):** Keeps the exact copy from `src/app/page.tsx`, styled to match the dark-editorial ground with high-contrast serif headline, muted cool-warm body ink, and restrained hairline framing.
- **Footer:** Matches the dark-editorial tokens and flips the teaser into a calm `Back to warm editorial` control.

### 4.5 Accessibility, Reduced Motion & Resilience
- **`prefers-reduced-motion: reduce`:** Disables the auto-cycle timer, disables idle rotation and vortex swirl, disables text scramble, snaps specimen switches cleanly with a brief opacity fade, and shows a static (still draggable/inspectable) 3D frame.
- **WebGL fallback:** If WebGL initialization fails or a `webglcontextlost` event fires, render a clean static SVG wireframe emblem + the full Making-Of project content and specimen switcher so X-Ray mode never breaks or blanks out. The emblem is one component, shared with the chunk-loading state (§4.3), and imports nothing from `three`. A `webglcontextrestored` event rebuilds the scene.
- **WebGL context lifecycle:** Exiting X-Ray fully disposes geometry, material and renderer and calls `forceContextLoss()`, so repeated toggling never accumulates WebGL contexts (browsers cap live contexts at around 16 and silently drop the oldest).
- **Without JavaScript:** See §4.1. No X-Ray controls are rendered.
- **Zero regressions to Editorial mode:** All existing Playwright tests (`tests/workshop.spec.ts`, `tests/motion.spec.ts`) must continue passing without modifying their Editorial assertions.

## 5. Calibration, Craft & Implementation Phases

1. **Motion Calibration (`/reanimate`):** Capture Norrvik's `.cf-stage` at `motion-faithful` fidelity into `.reanimate/norrvik-stage/` (added to `.gitignore`). Extract its morph transition duration, easing/swirl profile, idle rotation rate, and cycle rhythm as concrete reference parameters for our Three.js shader.
2. **Dark-Editorial Visual Polish (`/impeccable`):** Dial in the dark-editorial color tokens, contrast ratios (WCAG AA+ on dark ground), grain/grid restraint, and tweaked Notebook & About visual hierarchy so X-Ray feels like the warm editorial workshop's true negative, not generic dark mode.
3. **Interaction Craft (`/emil-design-eng`):** Tune the Editorial ↔ X-Ray transition (interruptible, no flash), hidden header hover reveal (`@media (hover: hover) and (pointer: fine)` + `:focus-within`), press feedback (`scale(0.97)`), smooth cursor-window damping, and asymmetric enter/exit timing.
4. **Verification:** Run `npm run lint`, `npm run typecheck`, `npm run build`, existing Playwright tests, plus new Playwright tests covering default Editorial load, hidden header toggle, footer teaser + scroll-to-stage, specimen switching, Making-Of content display, reduced motion, and mobile overflow.

## 6. Left to the Builder

The builder may settle these implementation details directly without re-asking:
- Exact dark-editorial hex palette, opacity levels, and subtle background grain/grid opacity (as long as contrast passes WCAG AA and avoids neon/cyberpunk tropes).
- Exact particle counts, point size attenuation, DPR cap (recommend `Math.min(devicePixelRatio, 2)`), and GLSL shader uniforms.
- Exact auto-cycle interval (e.g., 6–8 seconds) and cursor-window pixel dimensions / lerp damping constant.
- Exact wording of the footer teaser and exit button copy, keeping the workshop's understated, personal voice from `docs/creative-direction.md`.
- File organization inside `src/components/xray/` and whether CSS tokens live in `src/app/globals.css` or a co-located stylesheet imported by `layout.tsx`.
- Exact wording of the stage `h1` and whether it is visible.

## 7. Review Revisions (2026-12-06)

Added after a design review against the existing code. These close gaps rather than change the approved direction:
1. Entrance collects `[data-assemble]` objects per run, so `Replay entrance` works after an X-Ray round trip (§4.1).
2. The stage provides the page's `h1` and labels `#table` (§4.3).
3. Focus lands on the stage `h1` on entry and on the counterpart control on exit (§4.2).
4. Exit anchors scroll on `#notebook` when the reader is past the stage (§4.2).
5. `data-mode` and `color-scheme` live on `<html>` (§4.1).
6. Canvas uses `touch-action: pan-y`, with yaw-only orbit on touch (§4.3).
7. WebGL contexts are force-released on exit and rebuilt after restore (§4.5).
8. X-Ray controls render only after hydration (§4.1).
9. Clarifications: "0 KB" restated as "no `three` in the initial load" with hover/focus chunk warm-up; one shared fallback emblem; auto-cycle pauses on hover/focus with no live announcements; masthead reveal never shifts the nav; generator contract for animated parts; project numbering intentionally differs between modes.
