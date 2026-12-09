# Personal Workshop v0.2 — Character & Motion Pass

Date: 2026-12-08 (updated 2026-12-09 after X-Ray merge and real assets drop-in)
Status: Ready for user approval
Base branch: `main` (commit `e06ed37`, includes X-Ray Mode & teardown)
Target branch: New feature branch off `main` (e.g. `feat/v02-character-motion`)

## Intent and why

v0.1 established a strong foundation—warm chalk paper canvas, an asymmetric 12-column bento composition, generous whitespace, a quieter notebook section, a session-aware GSAP entrance, and a newly merged Three.js X-Ray Mode with a teardown transition.

However, visual critique of the warm editorial surface revealed why it still feels closer to an anonymous curated design studio than a real person's workbench:

- **Anonymous identity:** `"The workshop."` acts like a fictional studio brand rather than Mirz's personal space.
- **Predictable typography:** `Newsreader` serif + italic vermilion accent + small uppercase metadata across *both* the Table and the Notebook reads like an AI-generated editorial template—and creates a visual disconnect from X-Ray Mode's technical drafting personality.
- **Cards instead of objects:** Versus, Salaread, KL Metro Typing, and This Website share the same promotional card formula (colored surface, static SVG illustration, title, full-card `Explore ↗` button). Only the angled photo print feels like an object on a table.
- **Generated editorial copy:** Phrases like `"Made with curiosity. Kept with care."`, `"A little more clarity"`, `"A small detour through the city"`, and `"A space that can keep changing"` read like studio copy rather than Mirz's own voice.
- **Missing motion identity on the warm table:** The entrance uses a single uniform fade-up (with `power2.in` on exit), and tactile UI craft (press feedback, fine-pointer hover physics, object-specific motion, smooth dialog/disclosure transitions) is largely absent compared to the polish already built into X-Ray Mode.

**Guiding question:** *How do we make this feel less like a website about a workshop, and more like Mirz's actual workshop—so warm editorial and X-Ray feel like two sides of the same workbench?*

## Goals, non-goals, and anti-goals

### Goals
1. **Personal identity & voice:** Replace `"The workshop."` with plain **`Mirz.`** across masthead, footer, and metadata, rewriting copy in direct, first-person, plain-spoken notes.
2. **Clear typographic split (Direction A: Technical Editorial):** Shift the Table, shared chrome, and X-Ray stage titles to a sans-and-mono identity (`Space Grotesk` + `DM Sans` + `IBM Plex Mono`), reserving `Newsreader` serif selectively for the Notebook (in both modes) and the loose canvas/teardown notes so written thoughts visibly slow the pace.
3. **Artifact-first table objects powered by Mirz's real assets:** Replace generic promo illustrations with real artifacts built directly from the assets now in `public/images/`:
   - **Versus: Badgerminton** live-feel match & Elo ranking scorecard using real league data + real app screens in the detail dialog.
   - **Salaread** tilted prototype screen showing the real `Past / Present / Future` dark emerald screens with an inline switcher and dev margin callouts.
   - **KL Metro Typing** playable miniature KJ-line station typing toy + real run/gameplay screens and live `kl-metro-typing.vercel.app` link in the detail dialog.
   - **Camera roll** physical angled print with tactile hover lift and an honest placeholder flag ready for a real photograph drop-in.
   - **This site** annotated 12-column blueprint wireframe mirroring the live worktable.
4. **Cohesive, Emil Kowalski-inspired motion identity:** Give each object its own entrance and interaction behavior (custom ease-out/ease-in-out curves, no `ease-in`, subtle press scale, fine-pointer hover gating, smooth dialog/disclosure transitions, instant keyboard typing feedback) that mirrors X-Ray's teardown geometry and motion tokens.
5. **Full X-Ray Mode compatibility:** Preserve X-Ray's teardown card tracing (`#table [data-assemble]`), masthead/footer toggles, darkroom veil, reduced-motion handling, and all 5 Playwright test suites (`workshop`, `motion`, `xray`, `teardown`, `specimens`).

### Non-goals
- Rebuilding X-Ray Mode's Three.js particle shaders, 3D specimens, or 5.7s teardown choreography (implementation focuses on warm editorial, with only lightweight typographic/copy alignment on X-Ray chrome & stage labels).
- Multi-page project case studies, MDX publishing pipeline, photography archive/lightbox, draggable objects, scroll-hijacking, or backend APIs.
- Full WPM leaderboard or multi-line typing game inside the KL Metro Typing tile (keep it a crisp 4-station miniature toy linking to the live app).

### Anti-goals
- Turning the warm chalk paper table into a cold developer dashboard or dark SaaS bento.
- Retaining AI-editorial clichés or inventing fake personal milestones, employment history, or fake match/finance stats when real assets are available.
- Adding animation lag to keyboard typing in KL Metro Typing, animating from `scale(0)`, using `transition: all`, using `ease-in` on UI transitions, or leaving sticky hover states on touch devices.
- Breaking `TEARDOWN_CARDS` measurement, keyboard accessibility, focus restoration, nested-interactive-element hygiene, no-JS readability, or `320px`–`1440px` responsive fit.

## Constraints

- **Git workflow:** Create and work on a dedicated feature branch off `main` (`e06ed37`), e.g. `feat/v02-character-motion` (using an isolated git worktree if preferred, keeping `main` clean until verified).
- **Stack:** Next.js 16.5 App Router, React 19, TypeScript, Tailwind CSS v4, GSAP 3.15.1, Three.js 0.187 (already on `main` for X-Ray). No additional animation runtime.
- **Preserve core visual DNA:** Warm chalk paper palette (`--paper: #f3f0e7`, `--ink: #292b26`, `--muted: #65685f`, `--line: #cccbbf`, `--accent: #c64c31`, `--versus-paper: #bd452e`, `--sage: #dce3d1`, `--blue: #dce6ed`, `--lavender: #e6dfeb`), paper grain, 12-column asymmetric desktop grid (`7/5` top row, `4/5/3` middle row, full-width fragment), generous whitespace, and early above-the-fold table arrival (`#table` y < `650px` at `1440x900`).
- **Self-hosted fonts:** Install `@fontsource-variable/space-grotesk` and `@fontsource/ibm-plex-mono` (weights 400, 500, 600) alongside existing `@fontsource-variable/dm-sans` and `@fontsource-variable/newsreader`.
- **No nested interactive controls:** Tiles with internal controls (Versus `Matches`/`Ranking` toggle, Salaread `Past`/`Present`/`Future` switcher, KL Metro typing `<input>` and `Next stop →` button) must NOT be wrapped in a full-card `<button>`. Each project tile renders a clean, dedicated sibling button (`Notes ↗`, `aria-label="Explore <Project>"`) to open `ProjectDialog`.
- **Asset paths:** Keep Mirz's existing filenames under `public/images/` untouched; URL-encode filenames containing spaces, middle dots (`·`), or narrow no-break spaces (`\u202f`, e.g. `Screenshot 2026-10-31 at 1.10.03 PM.png`) safely in `src/content/workshop.ts` and verify they load cleanly in `next build` and Playwright.
- **Verification:** `npm run lint`, `npm run typecheck`, `npm run build`, and all 5 Playwright suites (`tests/workshop.spec.ts`, `tests/motion.spec.ts`, `tests/xray.spec.ts`, `tests/teardown.spec.ts`, `tests/specimens.spec.ts`) passing, plus visual inspection at `1440px`, `768px`, `390px`, and `320px` in both Editorial and X-Ray modes.

## Approaches considered

| Approach | Summary | Trade-offs |
| --- | --- | --- |
| **1. CSS-first craft + GSAP entrance choreography *(Selected)*** | Keep `main`'s lean stack: GSAP strictly for the coordinated SVG stroke-draw → per-object table assembly (plus existing X-Ray teardown); native CSS transitions, `@starting-style`, `clip-path`, and WAAPI for object interactions, dialog, and notebook unfolding. | Zero extra runtime or bundle bloat; GPU-composited and smooth under load; preserves server rendering, no-JS progressive enhancement, and clean X-Ray coexistence. No spring-drag physics (not needed). |
| **2. Add `motion` (Framer Motion) for spring-driven interactions** | Install `motion/react` alongside GSAP and Three.js for spring hover tilts, scorecard swaps, and layout-animated disclosures. | Livelier bounce on interrupted toggles, but adds a third motion/rendering runtime, grows client JS, and pulls `Notebook` into client code. |
| **3. Full-page GSAP ScrollTrigger choreography** | Keep GSAP-only and add ScrollTrigger timelines across Table, Notebook, and About. | Strong scroll staging, but feels closer to a marketing site and complicates anchor navigation and instant readability. |

**Why Approach 1 was picked:** Mirz selected Approach 1 to maximize visual character, tactile craft, and per-object motion while keeping `main`'s fast, minimal architecture intact alongside X-Ray Mode.

## Design decisions

### 1. Personal identity, shared chrome, and voice
Because `WorkshopShell` (`src/components/xray/workshop-mode.tsx`) owns the masthead, editorial intro/table wrapper, X-Ray stage switch, and footer, identity updates live cleanly in one place and unify both modes:

- **Masthead:** Plain **`Mirz.`** wordmark (`Space Grotesk`, vermilion period, `aria-label="Mirz home"`), `Table / Notebook / About` links with fine-pointer vermilion underline, and right-side `.masthead-note` reading `● Kuala Lumpur · workbench` (monospace) while preserving the exact hover/focus reveal of **`Enter X-Ray ↗`** (and always-visible **`Exit X-Ray ×`** in X-Ray mode).
- **Document metadata (`src/app/layout.tsx`):** Title `"Mirz — Workbench & notes"`, concise plain-spoken description.
- **Introduction (`WorkshopShell` editorial view):**
  - Monospace kicker: `MIRZ / PERSONAL BENCH`
  - Headline (`Space Grotesk`, no italic serif): `Things I build, shoot, and keep tinkering with.` with vermilion accent on `tinkering with.`
  - Right description: `Apps for friends, weekend rail toys, photos from around KL, and notes I haven't finished yet.`
- **Section headings:**
  - Table: `On the table.` (`Space Grotesk` — keeps exact accessible heading name shared by existing tests), eyebrow `Artifacts & works in progress`, index `[ 01 — 06 ]`.
  - Notebook: `Notebook.` (`Newsreader` serif — deliberate shift into a quieter reading room), eyebrow `Thinking out loud, occasionally`.
  - About (`src/app/page.tsx`): eyebrow `About`, heading `Mirz, building small things.` (`Space Grotesk`), two concise first-person paragraphs without invented credentials or dead links.
- **Footer (`WorkshopShell`):** `Mirz.` wordmark, `"Still rearranging."`, `<Entrance />` (`Replay entrance ↺`), X-Ray teaser (`"See what's underneath"` + `Switch on X-Ray ↗` / `Back to warm editorial ↩`), and `Back to the top ↑`.

### 2. Typography system (Direction A: Technical Editorial)
- `--display`: `"Space Grotesk Variable", "DM Sans Variable", sans-serif` — masthead/footer wordmark, intro H1, Table & About headings, table object titles, dialog title, and X-Ray `.xray-making-title`.
- `--sans`: `"DM Sans Variable", system-ui, sans-serif` — body prose, descriptions, notebook previews, dialog paragraphs, X-Ray summaries/notes.
- `--mono`: `"IBM Plex Mono", ui-monospace, monospace` — eyebrows, object indices, status tags, Versus scores/ranks (`font-variant-numeric: tabular-nums`), Salaread dev callouts, KL Metro station display/input, Website blueprint dimensions, Notebook numbers/kinds, and X-Ray specimen kickers/tab indices/teardown box numbers.
- `--serif`: `"Newsreader Variable", Georgia, serif` — reserved for **Notebook** heading and entry titles (in both Editorial and X-Ray modes), the loose canvas fragment (`06`), and the poetic entrance/teardown annotations (`Setting the table.`, `Taking it apart.`, teardown part names).

### 3. Table objects powered by real assets (`public/images/`)

All structured content and asset paths live in `src/content/workshop.ts`.

| # | Object (`data-assemble`) | Grid span (desktop) | Real artifact & interaction | Real assets used |
| --- | --- | --- | --- | --- |
| 01 | **Versus** (`versus`) | `1 / 8` (vermilion `#bd452e`) | **Versus: Badgerminton** artifact. Badminton court line-drawing + shuttlecock behind a dark-ink scorecard widget with a compact **`Matches` / `Ranking`** toggle (and `Next match →` cycling when on Matches): displays real logged doubles matches (`Hazwan & Alif 21–16 Ammar & Mirza`, `Mujahid & Nadia 21–16 Shazwan & Hidayat`, `Mujahid & Shazwan 21–14 Nadia & Hidayat`) and real top Elo rankings (`#1 Afiqah 1700`, `#2 Isha 1640`, `#3 Suraya 1626`, `#4 Ammar 1624`) in `tabular-nums`. Fine-pointer hover nudges the shuttlecock along its arc. Separate **`Notes ↗`** (`aria-label="Explore Versus"`) opens `ProjectDialog` with making note + real screenshot strip. | Real league data from `public/images/versus/01-leaderboard.png`, `02-matches.png`, `03-player-stats.png` (images displayed in `ProjectDialog`). No fake sample tag needed. |
| 02 | **Camera roll** (`photo`) | `8 / 13` (physical print) | Cream physical print tilted `1.4deg` with subtle frame stamp (`FRAME 04 / KL WALK · 35MM`). Hover/focus/tap toggles accessible caption (`aria-expanded`, `aria-controls`, `aria-describedby`); fine-pointer hover smoothly lifts and straightens (`translateY(-4px) rotate(0.2deg)`). Preserves fallback SVG if image fails and honest placeholder disclosure (`isPlaceholder: true`) until Mirz swaps in a real photograph. | `public/images/photo-study.svg` (single-field drop-in slot in `workshop.ts`). |
| 03 | **Salaread** (`salaread`) | `1 / 5` (sage `#dce3d1`) | Tilted (`-1.5deg`) **annotated prototype frame** rendering Mirz's real Salaread dark-emerald mobile screens (`Present` by default: *"Safe to spend today · RM 192.50"*). Includes a compact **`Past / Present / Future`** pill switcher right on the tile that smoothly crossfades between the 3 real screens, paired with a pinned dark-ink dev margin callout that reflects the active view (`← safe-to-spend model`, `← daily spend heatmap`, `← payday cash floor`). Fine-pointer hover straightens the frame (`0deg`, `translateY(-3px)`). Separate **`Notes ↗`** (`aria-label="Explore Salaread"`) opens `ProjectDialog` with making note + all 3 screens. | `public/images/salaread/Present · Dark@2x.png`, `Past · Dark@2x.png`, `Future · Dark@2x.png`. |
| 04 | **KL Metro Typing** (`metro`) | `5 / 10` (powder blue `#dce6ed`) | **Playable miniature KJ-line typing toy** echoing Mirz's real app (`kl-metro-typing.vercel.app`). Displays 4 real Kelana Jaya stops (`KL SENTRAL`, `MASJID JAMEK`, `DANG WANGI`, `DAMAI`) with live character-by-character highlighting (matched dark slate, next expected char KJ crimson underline, remaining muted) above an accessible `<input>` and sibling **`Next stop →`** button. Keystroke feedback is **instant** (zero animation lag). Completing a station (case-insensitive) or clicking `Next stop →` advances to the next stop and glides the train smoothly along the KJ crimson-accented rail (`#d93855`) via interruptible WAAPI (`520ms`, `--ease-in-out`). Rapid triggers cancel the prior trip cleanly; reduced motion jumps immediately. Separate **`Notes ↗`** (`aria-label="Explore KL Metro Typing"`) opens `ProjectDialog` with making note, real screenshots, and a live link to `https://kl-metro-typing.vercel.app`. | `public/images/kl-metro-typing/kl-metro-quick-run (2).png`, `Screenshot 2026-10-31 at 1.10.03 PM.png` (displayed in `ProjectDialog`), live URL `https://kl-metro-typing.vercel.app`. |
| 05 | **This site** (`website`) | `10 / 13` (lavender `#e6dfeb`) | **Annotated 12-column mini wireframe blueprint** (`12-COL GRID · 24PX GAP`) mirroring the 5 live table cells (`01`–`05`) in matching muted swatches with `← you are inside cell 05` callout. Fine-pointer hover highlights cell `05` in vermilion. Separate **`Notes ↗`** (`aria-label="Explore This website"`) opens `ProjectDialog`. | Live blueprint synced with `projectById.website`. |
| 06 | **Loose fragment** (`fragment`) | `1 / 13` (on canvas) | Monospace `↳` marker + `Newsreader` italic note: *"Small things are worth keeping visible—not everything needs to become a product."* + monospace side tag (`Note #06 / Table rule`). Static. | `tableFragment` in `src/content/workshop.ts`. |

### 4. Motion system (Emil Kowalski craft + X-Ray cohesion)

#### Shared tokens & CSS rules (`src/app/globals.css`)
- Keep existing `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (already shared with X-Ray) and add `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`.
- **Zero `ease-in`** on any Editorial UI transition or GSAP entrance tween.
- **Zero `transition: all`** — specify explicit properties (`transform`, `opacity`, `color`, `background-color`, `border-color`, `box-shadow`, `clip-path`).
- **No `scale(0)` entrances** — start at `0.94`–`0.985` paired with `opacity`.
- **Tactile press feedback:** `:active { transform: scale(0.97); }` (`140ms var(--ease-out)`) on buttons/pills (matching X-Ray's `.xray-tab:active` and `.xray-cycle-toggle:active`), `scale(0.985)` on `.photo-print:active`.
- **Touch safety:** Gate all hover transforms, underline sweeps, shuttle nudges, and card lifts inside `@media (hover: hover) and (pointer: fine)`.
- **Reduced motion (`@media (prefers-reduced-motion: reduce)`):**
  - Disable transform/position/keyframe animations and skip GSAP entrance & WAAPI train travel (jumping immediately to end state), and keep X-Ray's instant veil/teardown/cycle-bar reduced-motion behavior intact.
  - Keep gentle opacity/color feedback safe (or maintain `animation: none !important` with instant transform suppression so X-Ray reduced-motion tests stay 100% deterministic).

#### Signature Editorial entrance ↔ X-Ray teardown mirror (`src/components/entrance.tsx`)
- Preserves session-once behavior (`sessionStorage` + in-memory fallback), non-blocking visibility if JS fails or is disabled, `Skip entrance ↗`, `Replay entrance ↺`, immediate interruption on `Tab`/`Escape`/control click, and dismissal when entering X-Ray mid-entrance.
- Updated SVG overline (`Mirz / Workbench`), keeping the 5-card drafting plan proportions that directly mirror `TEARDOWN_CARDS` / `PLAN_SLOTS` in `src/components/xray/teardown.ts` (`Setting the table.` ↔ `Taking it apart.`).
- Total duration ~1.45s:
  1. **Stroke draw (0–0.62s):** Registration marks, offset frame, and 5 table boxes trace (`strokeDashoffset: 1 → 0`, `power2.out` / `sine.inOut`).
  2. **Stage clear (0.72–1.14s):** Drafting plan lifts out cleanly with `power3.out` (replacing v0.1's `power2.in`).
  3. **Object-specific table assembly (0.76–1.45s)** with non-uniform offsets (30–65ms), reverting all inline GSAP props cleanly on completion/skip:
     - `versus`: tile settles from `scale(0.985)` + `opacity: 0.4` while court lines draw (`strokeDashoffset`) and shuttle eases along its arc.
     - `photo`: print drops gently into its `1.4deg` resting tilt (`rotate(3.2deg) translateY(10px)` → `rotate(1.4deg) translateY(0)`).
     - `salaread`: prototype frame unfolds from `scale(0.96)` and dev margin callout settles 50ms later (`scale(0.94)` → `1`).
     - `metro`: KJ rail traces left-to-right and train settles onto `KL SENTRAL`.
     - `website`: wireframe cells `01`–`05` appear sequentially (35ms stagger).
     - `fragment`: subtle `opacity` + `6px` lift.

#### Notebook, Dialog, and section transitions
- **Notebook (`src/components/notebook.tsx`):**
  - Remains server-rendered native `<details>` / `<summary>` (works with zero JS in both Editorial and X-Ray modes).
  - Left-origin vermilion title underline (`scaleX(0 → 1)`, `220ms var(--ease-out)`), `+` rotates smoothly `45deg` on `[open]`, and preview unfolds smoothly (`opacity` + `translateY(-4px → 0)`, `220ms var(--ease-out)` via `@starting-style` / CSS keyframe with clean fallback).
- **Project dialog (`src/components/worktable/project-dialog.tsx`):**
  - Native `<dialog>` keeps focus management, Escape dismissal, and trigger focus restoration, now upgraded to show real project screenshots (selectable thumbnail or clean strip for Versus, Salaread, and KL Metro Typing) plus the live link for KL Metro Typing (`https://kl-metro-typing.vercel.app`) alongside the summary and making note.
  - Enter (`220ms var(--ease-out)`): `opacity: 0; transform: scale(0.96)` → `1`, centered `transform-origin`, with `::backdrop` fade (`200ms`). Faster exit (`160ms var(--ease-out)`) using `allow-discrete` transitions where supported.
- **Section reveals (`src/components/section-reveal.tsx`):**
  - Tiny progressive-enhancement `IntersectionObserver` (`threshold: 0.12`, `once: true`) adding a subtle `opacity` + `10px` reveal (`320ms var(--ease-out)`) only for sections below the fold after hydration—never hiding initially visible content, never hiding content when JS is off, reduced motion is on, or while X-Ray teardown controls opacity (`html[data-teardown]`).

### 5. Cohesion review with X-Ray Mode (already on `main`)

| Surface / Contract | Status in v0.2 | Why it matters |
| --- | --- | --- |
| `WorkshopShell` (`src/components/xray/workshop-mode.tsx`) | Updated chrome copy (`Mirz.`, `Kuala Lumpur · workbench`, `Still rearranging.`, `See what's underneath`), keeping exact button names (`Enter X-Ray`, `Exit X-Ray`, `Switch on X-Ray`, `Back to warm editorial`) and `.masthead-note` hover/focus reveal. | Gives both Editorial and X-Ray Mirz's identity without breaking X-Ray interaction or test contracts. |
| `#table [data-assemble="versus|photo|salaread|metro|website"]` | Preserved verbatim on all 5 tiles (plus `fragment`) with matching 12-col proportions. | `measureTableCards()` in `workshop-mode.tsx` traces these exact rects for X-Ray's first-entry teardown. |
| X-Ray typography (`src/app/globals.css`) | `.xray-making-title` switches from `var(--serif)` to `var(--display)` (`Space Grotesk`); `.xray-making-kicker`, `.xray-stage-specimen-tag`, `.xray-tab-index`, and `.xray-teardown-drawing text` use `var(--mono)` (`IBM Plex Mono`). Notebook in X-Ray stays `Newsreader`. | Unifies the active Table and X-Ray Stage under one Technical Editorial voice while keeping Notebook distinct in both modes. |
| `#xray-stage-heading` (`src/components/xray/xray-stage.tsx`) | Updated from `"The workshop, underneath."` to `"Mirz, underneath."` (and synced in `tests/teardown.spec.ts`). *(Agent call)* | Removes the last `"The workshop"` branding string from accessibility landmarks. |
| `Project` records (`src/content/workshop.ts`) | Preserves `id`, `title`, `label`, `status`, `summary`, `makingNote` shape (rewritten in Mirz's plainer voice) and adds optional structured artifact/media fields. | `XRayStage` consumes `projectList` directly and immediately benefits from the sharper, less-generic copy. |
| 3D particle shaders, specimens, 5.7s teardown timing | Untouched. | Keeps v0.2 focused on the Warm Editorial Character & Motion Pass while staying 100% compatible with X-Ray. |

### 6. Component and file boundaries

| File | Responsibility |
| --- | --- |
| `src/content/workshop.ts` | Typed records for `projectById` (including real `media` gallery items + optional live `url`), `versusMatches`, `versusRankings`, `photoStudy`, `salareadViews`, `metroStations`, `tableFragment`, and `notebookEntries`. |
| `src/app/layout.tsx` | Self-hosted `@fontsource-variable/space-grotesk`, `@fontsource/ibm-plex-mono` (400/500/600), `@fontsource-variable/dm-sans`, `@fontsource-variable/newsreader`; updated metadata for `Mirz`. |
| `src/app/page.tsx` | Passes updated `aboutSlot` (`Mirz, building small things.`) and `notebookSlot` into `WorkshopShell`. |
| `src/components/xray/workshop-mode.tsx` | Updated `Mirz.` chrome, plain intro copy, and `On the table.` section heading; preserves all X-Ray veil/teardown/focus/scroll mechanics. |
| `src/components/xray/xray-stage.tsx` | Updates visually hidden `#xray-stage-heading` to `"Mirz, underneath."` (no shader/stage logic changes). |
| `src/app/globals.css` | Technical Editorial tokens (`--display`, `--mono`), `--ease-in-out`, artifact tile layouts, Emil press/hover/dialog/notebook polish, X-Ray typography alignment, responsive breakpoints (`1100px`, `800px`, `540px`, `360px`), reduced-motion rules. |
| `src/components/worktable/worktable.tsx` | 12-column grid coordinating the 6 objects and shared `ProjectDialog` state. |
| `src/components/worktable/versus-tile.tsx` | Badgerminton scorecard (`Matches` / `Ranking` + `Next match →`) + court SVG/shuttle motion + `Notes ↗` (`aria-label="Explore Versus"`). |
| `src/components/worktable/photo-fragment.tsx` | Physical angled print with hover lift/straighten, smooth accessible caption reveal, fallback SVG, and honest placeholder disclosure. |
| `src/components/worktable/salaread-tile.tsx` | Tilted prototype frame displaying real `Past / Present / Future` Salaread screens + inline pill switcher + contextual dev callout + `Notes ↗`. |
| `src/components/worktable/metro-toy.tsx` | Playable 4-stop KJ-line typing toy (`KL SENTRAL`, `MASJID JAMEK`, `DANG WANGI`, `DAMAI`) + `Next stop →` + interruptible WAAPI train + `Notes ↗`. |
| `src/components/worktable/website-tile.tsx` | Annotated 12-column mini wireframe blueprint highlighting cell `05` + `Notes ↗`. |
| `src/components/worktable/project-dialog.tsx` | Accessible native `<dialog>` with smooth enter/exit transitions, real screenshot viewer/strip, optional external link, and trigger focus restoration. |
| `src/components/entrance.tsx` | Session-aware GSAP SVG stroke drawing (`Mirz / Workbench`) + object-specific table assembly (`power3.out`), skip/replay, full cleanup. |
| `src/components/notebook.tsx` | Serif Notebook rows with vermilion underline draw, rotating `+`, smooth preview reveal, and no-JS compatibility. |
| `src/components/section-reveal.tsx` | Progressive-enhancement `IntersectionObserver` for below-the-fold sections (safe with X-Ray teardown and no-JS). |

## What is left to the builder (and agent calls)

### Agent calls made (for Mirz to check while reading)
1. **Real data replaces sample tags on Versus & Salaread:** Because `public/images/versus/*` and `public/images/salaread/*` are Mirz's real screens and Badgerminton records, Versus and Salaread show real data/screens with no `Sample` tag; only Camera roll (`photo-study.svg`) keeps an honest placeholder disclosure until a real photograph is added.
2. **Real screenshots & live URL surfaced in `ProjectDialog`:** Opening `Notes ↗` on Versus, Salaread, or KL Metro Typing displays the real screenshots from `public/images/` (and includes `https://kl-metro-typing.vercel.app` for KL Metro Typing, read directly from the screenshot).
3. **Inline `Past / Present / Future` switcher on Salaread & `Matches / Ranking` toggle on Versus:** Lets each tile feel like a real slice of the actual product rather than a static thumbnail.
4. **X-Ray typography & landmark alignment:** `.xray-making-title` adopts `Space Grotesk`, X-Ray technical labels adopt `IBM Plex Mono`, Notebook stays `Newsreader` in both modes, and `#xray-stage-heading` updates from `"The workshop, underneath."` to `"Mirz, underneath."`.
5. **About heading & visible button labels:** About uses plain `Space Grotesk` (`Mirz, building small things.`); tiles show `Notes ↗` visually while keeping `aria-label="Explore <Title>"` for clean continuity with existing tests and screen readers.

### Left to the builder
- Exact responsive spacing/height rules at `1100px`, `800px`, `540px`, and `360px` so the Versus scorecard, Salaread phone frame, and KL Metro typing input never overflow or crowd touch targets (`>= 44px`).
- Exact SVG path coordinates for the recomposed Versus court lines and KJ-line rail.
- Safe URL encoding for existing `public/images/` filenames containing spaces/middle dots/narrow no-break spaces without renaming Mirz's asset files.
- Playwright test updates across `tests/workshop.spec.ts`, `tests/motion.spec.ts`, and `tests/teardown.spec.ts` (line 57 heading), plus running all 5 Playwright suites green.
