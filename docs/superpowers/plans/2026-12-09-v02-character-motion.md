# Personal Workshop v0.2 — Character & Motion Pass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the warm editorial workshop on `main` into Mirz's personal Technical Editorial workbench—with real Badgerminton, Salaread, and KL Metro Typing artifacts powered by `public/images/`, object-specific Emil-grade motion, and full typographic/mechanical cohesion with X-Ray Mode.

**Architecture:** Branch off `main` (`e06ed37`) and build CSS-first interactive artifacts + GSAP object-specific entrance choreography on top of the existing `WorkshopShell` (`src/components/xray/workshop-mode.tsx`) and 12-column bento grid. Self-host `Space Grotesk` and `IBM Plex Mono` via `@fontsource`, centralize all real assets and rewritten first-person copy in `src/content/workshop.ts`, split the four project tiles into focused components (`versus-tile`, `salaread-tile`, `metro-toy`, `website-tile`) beside `photo-fragment`, and keep `Notebook` server-rendered in `Newsreader` serif.

**Tech Stack:** Next.js 16.5 (App Router, `--webpack`), React 19, TypeScript 6, Tailwind CSS v4, GSAP 3.15.1, Three.js 0.187 (existing X-Ray Mode), `@fontsource-variable/space-grotesk`, `@fontsource/ibm-plex-mono`, `@fontsource-variable/dm-sans`, `@fontsource-variable/newsreader`, Playwright 1.65.

**Spec:** [docs/superpowers/specs/2026-12-08-v02-character-motion-design.md](file:///Users/mirzahaikarl/Developer/Projects/portfolio-v2/docs/superpowers/specs/2026-12-08-v02-character-motion-design.md)

## Global Constraints

- Work on a new feature branch off `main` (`feat/v02-character-motion`, via isolated worktree or branch) — do not commit directly to `main`.
- Preserve warm chalk paper palette (`#f3f0e7`, `#292b26`, `#65685f`, `#cccbbf`, `#c64c31`, `#bd452e`, `#dce3d1`, `#dce6ed`, `#e6dfeb`), 12-column desktop bento proportions, and `#table` top `y < 650px` at `1440x900`.
- Zero extra animation frameworks (no `motion` / Framer Motion); GSAP strictly for coordinated entrance and existing X-Ray teardown; CSS transitions, `@starting-style`, `clip-path`, and WAAPI for interactions.
- Emil Kowalski craft rules: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, zero `ease-in`, zero `transition: all`, zero `scale(0)` entrances, `:active { transform: scale(0.97) }` (`0.985` on photo print), `@media (hover: hover) and (pointer: fine)` gating on all hover transforms/underlines, instant keyboard typing feedback.
- No nested interactive controls (`<button>` / `<input>` inside `<button>`); every project tile renders a sibling `Notes ↗` button with `aria-label="Explore <Project.title>"`.
- Preserve exact `#table [data-assemble="versus|photo|salaread|metro|website|fragment"]` attributes and `"On the table."` heading so `TEARDOWN_CARDS` (`measureTableCards()`) and X-Ray tests stay intact.
- Keep existing `public/images/*` filenames untouched; URL-encode special characters (spaces, `·`, `\u202f`) safely in `src/content/workshop.ts`.
- All 5 Playwright suites (`workshop`, `motion`, `xray`, `teardown`, `specimens`), `npm run lint`, `npm run typecheck`, and `npm run build` must pass before completion.

## Review Focus

1. **Special-character asset paths (`Present · Dark@2x.png`, `Screenshot 2026-10-31 at 1.10.03 PM.png`, `kl-metro-quick-run (2).png`):** Every image referenced in Salaread, Versus, and KL Metro Typing must resolve with HTTP 200 and `naturalWidth > 0` without renaming Mirz's files (pinned in Tasks 3 and 4).
2. **Typos, mixed case, and rapid clicks in KL Metro Typing:** Lowercase input, mistyping + backspace, and rapid `Next stop →` clicks must give instant feedback, never stack WAAPI animations (`getAnimations().length <= 1`), and never open `ProjectDialog` (pinned in Task 3).
3. **Interactive controls inside tiles vs. Dialog & X-Ray teardown:** Interacting with Versus `Matches`/`Ranking`, `Next match →`, Salaread `Past`/`Present`/`Future`, or KL Metro `<input>` must never open `ProjectDialog`, and `#table [data-assemble]` rects must remain traceable by X-Ray teardown (pinned in Tasks 2, 3, and 6).
4. **No-JS, Reduced Motion, and X-Ray teardown opacity safety:** `SectionReveal`, Notebook unfolding, and Dialog `@starting-style` must never leave content stuck at `opacity: 0` when JS is disabled, `prefers-reduced-motion: reduce` is active, or X-Ray teardown runs (pinned in Task 5).
5. **Narrow mobile viewports (`320px` and `390px`) with richer artifacts:** Versus scorecard, Salaread screen switcher, and KL Metro input + rail must fit with `scrollWidth <= innerWidth` and accessible touch targets (pinned in Task 6).

---

### File Structure Map

| Action | File | Responsibility |
| --- | --- | --- |
| Modify | `package.json` | Add `@fontsource-variable/space-grotesk` and `@fontsource/ibm-plex-mono`. |
| Modify | `src/app/layout.tsx` | Import self-hosted Space Grotesk & IBM Plex Mono; update page metadata to `Mirz`. |
| Modify | `src/content/workshop.ts` | Single typed source of truth for plain-spoken project copy, real Badgerminton matches/rankings, Salaread `Past/Present/Future` screens, KL Metro KJ stops + real media/URL, `photoStudy`, `tableFragment`, and `notebookEntries`. |
| Modify | `src/components/xray/workshop-mode.tsx` | Replace `"The workshop."` chrome with `Mirz.`, `Kuala Lumpur · workbench`, plain intro copy, and `"Still rearranging."` / `"See what's underneath"` footer while preserving all X-Ray veil/teardown/focus/scroll logic. |
| Modify | `src/components/xray/xray-stage.tsx` | Update `#xray-stage-heading` text to `"Mirz, underneath."`. |
| Modify | `src/app/page.tsx` | Update `aboutSlot` to plain `Mirz, building small things.` and wrap below-the-fold sections with `SectionReveal`. |
| Modify | `src/app/globals.css` | Technical Editorial tokens (`--display`, `--mono`), `--ease-in-out`, artifact styles, Emil press/hover/dialog/notebook polish, X-Ray typography alignment, responsive breakpoints, refined reduced-motion behavior. |
| Create | `src/components/worktable/versus-tile.tsx` | Badgerminton scorecard (`Matches` / `Ranking` + `Next match →`), recomposed court SVG + hover shuttle nudge, sibling `Notes ↗` trigger. |
| Modify | `src/components/worktable/photo-fragment.tsx` | Physical print lift/straighten hover, smooth caption reveal, `photoStudy` slot, honest placeholder disclosure, fallback SVG. |
| Create | `src/components/worktable/salaread-tile.tsx` | Tilted prototype frame showing real `Past / Present / Future` Salaread screens + inline switcher + contextual dev margin callout + sibling `Notes ↗` trigger. |
| Modify | `src/components/worktable/metro-toy.tsx` | Playable 4-stop KJ-line typing input (`KL SENTRAL`, `MASJID JAMEK`, `DANG WANGI`, `DAMAI`) + `Next stop →` + interruptible WAAPI train + sibling `Notes ↗` trigger. |
| Create | `src/components/worktable/website-tile.tsx` | Annotated 12-column mini wireframe blueprint highlighting cell `05` + sibling `Notes ↗` trigger. |
| Modify | `src/components/worktable/project-art.tsx` | Keep only recomposed `BadmintonArt` (with `data-court-line` / `data-shuttle` hooks for entrance & hover) and drop unused v0.1 Salaread/Website placeholder SVGs. |
| Modify | `src/components/worktable/worktable.tsx` | Compose `VersusTile`, `PhotoFragment`, `SalareadTile`, `MetroToy`, `tableFragment`, `WebsiteTile`, and `ProjectDialog`. |
| Modify | `src/components/worktable/project-dialog.tsx` | Real screenshot viewer/strip (`project.media`), optional live link (`project.liveUrl`), Emil `@starting-style` enter/exit transitions, focus management preserved. |
| Modify | `src/components/entrance.tsx` | `Mirz / Workbench` overline, `power3.out` clear, per-object GSAP assembly choreography (`versus`, `photo`, `salaread`, `metro`, `website`, `fragment`), clean revert. |
| Modify | `src/components/notebook.tsx` | Native `<details>` with rotating `+`, vermilion underline draw, smooth preview unfold, `Newsreader` serif contrast. |
| Create | `src/components/section-reveal.tsx` | Progressive-enhancement `IntersectionObserver` wrapper safe under no-JS, reduced motion, and X-Ray `data-teardown`. |
| Modify | `tests/workshop.spec.ts`, `tests/motion.spec.ts`, `tests/teardown.spec.ts` | Pin new identity, typography split, interactive artifacts, real asset loading, object-specific entrance, and X-Ray heading cohesion. |

---

### Task 1: Branch Setup, Technical Editorial Fonts, Real Content Model & Shared Chrome

**Files:**
- Modify: `package.json`
- Modify: `src/app/layout.tsx`
- Modify: `src/content/workshop.ts`
- Modify: `src/components/xray/workshop-mode.tsx`
- Modify: `src/components/xray/xray-stage.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/app/globals.css`
- Test: `tests/workshop.spec.ts`, `tests/teardown.spec.ts`

**Interfaces:**
- Produces in `src/content/workshop.ts`:
  - `ProjectMedia = { src: string; alt: string; caption: string }`
  - `Project = { id: ProjectId; title: string; label: string; status: string; summary: string; makingNote: string; liveUrl?: string; liveLabel?: string; media?: ProjectMedia[] }`
  - `VersusMatch = { id: string; winners: string; runnersUp: string; winnerScore: number; runnerUpScore: number; label: string }`
  - `VersusRanking = { rank: number; delta: string; deltaDirection: "up" | "down"; name: string; played: number; won: number; lost: number; elo: number }`
  - `PhotoStudy = { src: string; alt: string; frameLabel: string; specLabel: string; title: string; caption: string; isPlaceholder: boolean; disclosure: string }`
  - `SalareadViewId = "past" | "present" | "future"`
  - `SalareadView = { id: SalareadViewId; label: string; src: string; alt: string; callout: string }`
  - `MetroStation = { name: string; code: string; x: number }`
  - `TableFragment = { quote: string; noteTitle: string; noteSubtitle: string }`
  - Exports: `projectById`, `projects`, `versusMatches`, `versusRankings`, `photoStudy`, `salareadViews`, `metroStations`, `tableFragment`, `notebookEntries`.
- Produces in `src/app/globals.css`: `--display`, `--sans`, `--mono`, `--serif`, `--ease-out`, `--ease-in-out`.

- [ ] **Step 1: Create feature branch off `main` and install self-hosted fonts**

Run:
```bash
git checkout -b feat/v02-character-motion
npm install @fontsource-variable/space-grotesk @fontsource/ibm-plex-mono
```
Expected: On branch `feat/v02-character-motion`; both font packages appear in `package.json`.

- [ ] **Step 2: Write failing tests for `Mirz.` identity, Technical Editorial typography split, and X-Ray heading alignment**

Add to `tests/workshop.spec.ts`:
```ts
test("presents Mirz identity with sans/mono table typography and serif notebook", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Mirz home", exact: true })).toHaveText("Mirz.");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Things I build, shoot, and keep tinkering with.");
  await expect(page.getByText("The workshop.", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Made with curiosity. Kept with care.")).toHaveCount(0);

  const tableFont = await page.getByRole("heading", { name: "On the table.", exact: true })
    .evaluate((el) => getComputedStyle(el).fontFamily);
  const notebookFont = await page.getByRole("heading", { name: "Notebook.", exact: true })
    .evaluate((el) => getComputedStyle(el).fontFamily);
  expect(tableFont).toContain("Space Grotesk");
  expect(notebookFont).toContain("Newsreader");
});
```
Update `tests/teardown.spec.ts:57` from `"The workshop, underneath."` to `"Mirz, underneath."`.

- [ ] **Step 3: Run targeted tests to verify they fail**

Run: `npx playwright test tests/workshop.spec.ts -g "presents Mirz identity"`
Expected: FAIL because masthead still renders `"The workshop."` and `Newsreader`.

- [ ] **Step 4: Implement fonts, real content model, shared chrome, and typography tokens**

1. `src/app/layout.tsx`: import `@fontsource-variable/space-grotesk`, `@fontsource/ibm-plex-mono/400.css`, `@fontsource/ibm-plex-mono/500.css`, `@fontsource/ibm-plex-mono/600.css` alongside existing `newsreader` and `dm-sans`. Update `metadata` to `{ title: "Mirz — Workbench & notes", description: "Apps for friends, weekend rail toys, photos from around KL, and notes in progress." }`.
2. `src/content/workshop.ts`: define all exported types and real data records:
   - `versusMatches` from `02-matches.png`:
     - `Hazwan & Alif` `21` – `16` `Ammar & Mirza` (`Final · Doubles`)
     - `Mujahid & Nadia` `21` – `16` `Shazwan & Hidayat` (`Final · Doubles`)
     - `Mujahid & Shazwan` `21` – `14` `Nadia & Hidayat` (`Final · Doubles`)
   - `versusRankings` from `01-leaderboard.png`: top 4 (`1 ↑2 Afiqah 50/38/12 1700`, `2 ↓1 Isha 33/24/9 1640`, `3 ↓1 Suraya 21/15/6 1626`, `4 ↓2 Ammar 40/27/13 1624`).
   - `salareadViews` with `encodeURI` paths for `/images/salaread/Past · Dark@2x.png` (`callout: "daily spend heatmap"`), `/images/salaread/Present · Dark@2x.png` (`callout: "safe-to-spend model"`), `/images/salaread/Future · Dark@2x.png` (`callout: "payday cash floor"`).
   - `metroStations` (4 KJ stops matching real gameplay): `KL SENTRAL` (`KJ15`, `x: 34`), `MASJID JAMEK` (`KJ13`, `x: 154`), `DANG WANGI` (`KJ12`, `x: 274`), `DAMAI` (`KJ08`, `x: 386`).
   - `projectById`: plain first-person copy (zero AI-editorial clichés), `media` arrays pointing to real `public/images/versus/*`, `public/images/salaread/*`, and `public/images/kl-metro-typing/*` (using `encodeURI` for `kl-metro-quick-run (2).png` and `Screenshot 2026-10-31 at 1.10.03\u202fPM.png`), plus `liveUrl: "https://kl-metro-typing.vercel.app"` and `liveLabel: "Play kl-metro-typing.vercel.app"` on `metro`.
   - `photoStudy`: `src: "/images/photo-study.svg"`, `frameLabel: "FRAME 04 / KL WALK"`, `specLabel: "35MM"`, `title: "Afternoon shadows"`, `caption: "An illustration study holding space for a real photograph—light, concrete lines, and the in-between."`, `isPlaceholder: true`, `disclosure: "Placeholder study"`.
   - `tableFragment`: `{ quote: "Small things are worth keeping visible—not everything needs to become a product.", noteTitle: "Note #06", noteSubtitle: "Table rule" }`.
   - `notebookEntries`: keep the 3 real topics with tightened, plain-spoken excerpts.
3. `src/components/xray/workshop-mode.tsx`: replace `"The workshop."` with `Mirz.`, `aria-label="Mirz home"`, status note `Kuala Lumpur · workbench`, intro kicker `MIRZ / PERSONAL BENCH`, H1 `Things I build, shoot, and keep <span className="intro-accent">tinkering with.</span>`, description `Apps for friends, weekend rail toys, photos from around KL, and notes I haven't finished yet.`, table eyebrow `Artifacts & works in progress` (keep heading `"On the table."`), footer `"Still rearranging."` and `"See what's underneath"`. Preserve exact X-Ray buttons (`Enter X-Ray`, `Exit X-Ray`, `Switch on X-Ray`, `Back to warm editorial`).
4. `src/components/xray/xray-stage.tsx`: update `#xray-stage-heading` text to `"Mirz, underneath."`.
5. `src/app/page.tsx`: update `aboutSlot` eyebrow to `About`, heading to `Mirz, building small things.`, and concise first-person copy.
6. `src/components/notebook.tsx`: update `#notebook-heading` to `"Notebook."` (keeping `Newsreader` serif).
7. `src/app/globals.css`: add `--display: "Space Grotesk Variable", "DM Sans Variable", sans-serif`, `--mono: "IBM Plex Mono", ui-monospace, monospace`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`; apply `--display` to wordmark, intro H1, Table/About headings, dialog title, and `.xray-making-title`; apply `--mono` to eyebrows, masthead note, section indices, notebook numbers/kinds, and X-Ray specimen/tab/teardown labels; keep `--serif` on `.notebook-section .section-heading h2`, `.notebook-title`, `.loose-fragment p`, `.entrance-annotation`, and `.xray-teardown-name`. Gate masthead nav hover underline under `@media (hover: hover) and (pointer: fine)`, add `:active { transform: scale(0.97) }` press rules to buttons, and refine `@media (prefers-reduced-motion: reduce)` to disable keyframe/transform movement (and keep X-Ray's `.xray-veil` / `.xray-cycle-bar` instant) while allowing gentle `150ms ease` color/opacity cues on Editorial controls.

- [ ] **Step 5: Run tests to verify Task 1 passes**

Run: `npx playwright test tests/workshop.spec.ts -g "presents Mirz identity" && npx playwright test tests/teardown.spec.ts -g "first entry"`
Expected: PASS; `npm run typecheck` passes with 0 errors.

- [ ] **Step 6: Commit Task 1**

```bash
git add package.json package-lock.json src/app/layout.tsx src/content/workshop.ts src/components/xray/workshop-mode.tsx src/components/xray/xray-stage.tsx src/app/page.tsx src/components/notebook.tsx src/app/globals.css tests/workshop.spec.ts tests/teardown.spec.ts
git commit -m "feat: establish Mirz Technical Editorial identity and real content model"
```

---

### Task 2: Versus Badgerminton Scorecard & Photography Print Artifacts

**Files:**
- Create: `src/components/worktable/versus-tile.tsx`
- Modify: `src/components/worktable/project-art.tsx`
- Modify: `src/components/worktable/photo-fragment.tsx`
- Modify: `src/components/worktable/worktable.tsx`
- Modify: `src/app/globals.css`
- Test: `tests/workshop.spec.ts`

**Interfaces:**
- Consumes from `src/content/workshop.ts`: `Project`, `versusMatches`, `versusRankings`, `photoStudy`.
- Produces:
  - `VersusTile({ project, onOpen }: { project: Project; onOpen: (project: Project) => void }): React.JSX.Element` with `data-assemble="versus"` on `<article>`, internal `Matches`/`Ranking` buttons (`aria-pressed`), `Next match →` button, and sibling `Notes ↗` button (`aria-label="Explore Versus"`).
  - `PhotoFragment(): React.JSX.Element` with `data-assemble="photo"` on `<figure>`, hover lift/straighten, smooth caption transition, `photoStudy` driven content, fallback preserved.

- [ ] **Step 1: Write failing tests for Versus scorecard interactions and Photography print**

Add to `tests/workshop.spec.ts`:
```ts
test("Versus cycles real Badgerminton matches and toggles Elo rankings without opening details", async ({ page }) => {
  await page.goto("/");
  const versus = page.locator('#table [data-assemble="versus"]');
  await expect(versus.getByText("Hazwan & Alif")).toBeVisible();
  await expect(versus.getByText("Ammar & Mirza")).toBeVisible();

  await versus.getByRole("button", { name: "Next match", exact: true }).click();
  await expect(versus.getByText("Mujahid & Nadia")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await versus.getByRole("button", { name: "Ranking", exact: true }).click();
  await expect(versus.getByText("Afiqah")).toBeVisible();
  await expect(versus.getByText("1700")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
```
Update existing photo caption test in `tests/workshop.spec.ts` to match `photoStudy.caption` and `"Afternoon shadows"` heading.

- [ ] **Step 2: Run targeted tests to verify failure**

Run: `npx playwright test tests/workshop.spec.ts -g "Versus cycles real Badgerminton"`
Expected: FAIL because `VersusTile` does not exist yet.

- [ ] **Step 3: Implement `VersusTile`, recomposed `BadmintonArt`, and upgraded `PhotoFragment`**

1. `src/components/worktable/project-art.tsx`: keep `BadmintonArt` with recomposed court paths (`data-court-line=""` with `pathLength="1"`) and shuttle group (`className="badminton-shuttle"`) positioned cleanly beside the scorecard so text/scorecard never collide. Remove unused `FinanceArt` and `WebsiteArt` once Task 3 replaces them (or leave until Task 3 so Task 2 compiles cleanly!).
2. `src/components/worktable/versus-tile.tsx`: render `<article className="project-object versus-object" data-assemble="versus">`, topline (`01 / Badgerminton league`, `● Out in the world`), `<BadmintonArt />`, left column (`Versus` title + concise label), right dark-ink `.versus-scorecard` with `Matches`/`Ranking` pill toggle (`role="group"`), match view showing real match score in `tabular-nums` + `Next match →` (`aria-label="Next match"`), ranking view showing real top 4 Elo standings, and bottom bar with short note + sibling `<button className="tile-notes-trigger" aria-label={`Explore ${project.title}`}>Notes <span aria-hidden="true">↗</span></button>`. No nested interactive elements.
3. `src/components/worktable/photo-fragment.tsx`: read from `photoStudy`; display frame label (`FRAME 04 / KL WALK · 35MM`), smooth caption container (transitioning `opacity` and `transform` via `--ease-out`, `visibility` synced so Playwright `toBeHidden()` / `toBeVisible()` assertions remain exact), and honest `photoStudy.disclosure` when `photoStudy.isPlaceholder` is true.
4. `src/components/worktable/worktable.tsx`: replace inline Versus `<article>` with `<VersusTile project={projects.versus} onOpen={setSelectedProject} />`.
5. `src/app/globals.css`: add `.versus-scorecard`, `.tile-notes-trigger`, fine-pointer shuttle nudge (`.versus-object:hover .badminton-shuttle`), fine-pointer `.photo-print:hover` lift (`translateY(-4px) rotate(0.2deg)` + deeper shadow), `.photo-print:active { transform: rotate(0.6deg) scale(0.985) }`, and smooth `.photo-caption` opacity/translate transition.

- [ ] **Step 4: Run tests to verify Task 2 passes**

Run: `npx playwright test tests/workshop.spec.ts -g "Versus cycles|touch caption|missing illustration"`
Expected: PASS; `npm run typecheck` passes.

- [ ] **Step 5: Commit Task 2**

```bash
git add src/components/worktable/versus-tile.tsx src/components/worktable/project-art.tsx src/components/worktable/photo-fragment.tsx src/components/worktable/worktable.tsx src/app/globals.css tests/workshop.spec.ts
git commit -m "feat: build Versus Badgerminton scorecard and tactile photo print"
```

---

### Task 3: Salaread Prototype, Playable KL Metro Typing & Website Blueprint Artifacts

**Files:**
- Create: `src/components/worktable/salaread-tile.tsx`
- Modify: `src/components/worktable/metro-toy.tsx`
- Create: `src/components/worktable/website-tile.tsx`
- Modify: `src/components/worktable/project-art.tsx`
- Modify: `src/components/worktable/worktable.tsx`
- Modify: `src/app/globals.css`
- Test: `tests/workshop.spec.ts`

**Interfaces:**
- Consumes from `src/content/workshop.ts`: `Project`, `salareadViews`, `metroStations`, `tableFragment`.
- Produces:
  - `SalareadTile({ project, onOpen }: { project: Project; onOpen: (project: Project) => void }): React.JSX.Element` (`data-assemble="salaread"`, `Past`/`Present`/`Future` buttons, `data-salaread-frame=""`, `data-salaread-callout=""`, sibling `Notes ↗` button `aria-label="Explore Salaread"`).
  - `MetroToy({ project, onOpen }: { project: Project; onOpen: (project: Project) => void }): React.JSX.Element` (`data-assemble="metro"`, accessible `<input aria-label="Type the next Klang Valley station name">`, `Next stop →` button, SVG rail with `data-metro-rail=""` and `data-testid="train"`, `data-stop-index`, `data-arrived`, sibling `Notes ↗` button `aria-label="Explore KL Metro Typing"`).
  - `WebsiteTile({ project, onOpen }: { project: Project; onOpen: (project: Project) => void }): React.JSX.Element` (`data-assemble="website"`, 5 wireframe cells `data-wire-cell=""`, sibling `Notes ↗` button `aria-label="Explore This website"`).

- [ ] **Step 1: Write failing tests for Salaread switcher, playable KL Metro typing (including typos & mixed case), and real Salaread image loading**

Add/update in `tests/workshop.spec.ts`:
```ts
test("Salaread switches real Past/Present/Future screens and loads each PNG cleanly", async ({ page }) => {
  await page.goto("/");
  const salaread = page.locator('#table [data-assemble="salaread"]');
  const screen = salaread.locator("img");
  await expect(screen).toBeVisible();
  expect(await screen.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(salaread.getByText("safe-to-spend model")).toBeVisible();

  await salaread.getByRole("button", { name: "Past", exact: true }).click();
  await expect(salaread.getByText("daily spend heatmap")).toBeVisible();
  await expect.poll(() => screen.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);

  await salaread.getByRole("button", { name: "Future", exact: true }).click();
  await expect(salaread.getByText("payday cash floor")).toBeVisible();
  await expect.poll(() => screen.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("KL Metro Typing responds to lowercase typing, tolerates typos + backspace, and moves the train", async ({ page }) => {
  await page.goto("/");
  const metro = page.locator('#table [data-assemble="metro"]');
  const input = metro.getByRole("textbox", { name: "Type the next Klang Valley station name", exact: true });
  const train = metro.getByTestId("train");

  await expect(train).toHaveAttribute("data-stop-index", "0");
  await input.fill("kl sentrX");
  await expect(metro.getByText("Check spelling")).toBeVisible();
  await input.fill("kl sentral");
  await expect(train).toHaveAttribute("data-stop-index", "1");
  await expect(input).toHaveValue("");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
```
Update the existing `Send a train` tests in `tests/workshop.spec.ts` to use `Next stop` (testing rapid clicks leave `getAnimations().length === 1`, reduced motion jumps immediately with `getAnimations().length === 0`, and touch tap never opens dialog), and update fragment text assertion to `tableFragment.quote`.

- [ ] **Step 2: Run targeted tests to verify failure**

Run: `npx playwright test tests/workshop.spec.ts -g "Salaread switches|KL Metro Typing responds"`
Expected: FAIL because `SalareadTile` and playable `MetroToy` do not exist yet.

- [ ] **Step 3: Implement `SalareadTile`, playable `MetroToy`, `WebsiteTile`, and wire `Worktable`**

1. `src/components/worktable/salaread-tile.tsx`: default to `"present"`; render tilted `.salaread-proto-frame` (`data-salaread-frame=""`) with `<img src={activeView.src} alt={activeView.alt} ... />` (using standard `<img>` or `next/image` unoptimized/optimized — use plain `<img>` with explicit `width`/`height` or `<Image unoptimized>` if encoded paths interact with Next image optimizer; verify `naturalWidth > 0` in Playwright!), pinned dark-ink `.dev-callout` (`data-salaread-callout=""`, `← {activeView.callout}`), inline `Past / Present / Future` pill switcher (`aria-pressed`), and sibling `Notes ↗` button (`aria-label="Explore Salaread"`).
2. `src/components/worktable/metro-toy.tsx`:
   - State: `stopIndex` (0..3), `typed` (`""`), `arrived` (`false`), `statusText` (`"Ready"`).
   - Live display renders each character of `metroStations[stopIndex].name` with `.char-done`, `.char-next`, `.char-wrong`, or `.char-todo` **with zero CSS transition on keystrokes** (instant feedback).
   - On `input` change: normalize `value.trimStart().toUpperCase()`. If exact match to target station, clear input, set `statusText = "Arrived"`, advance `stopIndex = (stopIndex + 1) % metroStations.length`, and run interruptible WAAPI animation (`520ms`, `cubic-bezier(0.77, 0, 0.175, 1)`) from previous `x` to next `x` (cancelling any running `animationRef.current` first; if `prefers-reduced-motion: reduce`, set `train.style.transform` immediately and set `arrived = true` with 0 animations). If prefix doesn't match, show `"Check spelling"`.
   - Sibling `Next stop →` button (`aria-label="Next stop"`) advances `stopIndex` via the exact same `moveToStop` helper so rapid clicks always cancel the previous animation and leave at most 1 active WAAPI animation.
   - Rail SVG uses KJ crimson accent (`#d93855`) on the active line (`data-metro-rail=""`, `pathLength="1"`), 4 labeled station nodes (`KL SENTRAL`, `MASJID JAMEK`, `DANG WANGI`, `DAMAI`), and train `<g ref={trainRef} data-testid="train" data-stop-index={stopIndex} data-arrived={arrived}>`.
   - Sibling `Notes ↗` button (`aria-label="Explore KL Metro Typing"`).
3. `src/components/worktable/website-tile.tsx`: render `<article className="project-object website-object" data-assemble="website">`, topline (`05 / Meta`, `v0.2`), `.wireframe-box` showing `12-COL GRID · 24PX GAP` and 5 proportional `.wire-cell` divs (`data-wire-cell=""`) with `← you are inside cell 05`, title `This site`, concise description, and sibling `Notes ↗` button (`aria-label="Explore This website"`).
4. `src/components/worktable/worktable.tsx`: compose `VersusTile`, `PhotoFragment`, `SalareadTile`, `MetroToy`, `<aside className="loose-fragment" data-assemble="fragment">` (driven by `tableFragment`), `WebsiteTile`, and `ProjectDialog`.
5. `src/components/worktable/project-art.tsx`: remove now-unused `FinanceArt` and `WebsiteArt`.
6. `src/app/globals.css`: add styles for `.salaread-proto-frame`, `.salaread-switcher`, `.dev-callout`, `.typing-stage`, `.metro-input`, `.metro-send-btn`, `.metro-rail-wrap`, `.wireframe-box`, `.wire-grid`, `.wire-cell`, fine-pointer hovers, and `:active` press scales.

- [ ] **Step 4: Run tests to verify Task 3 passes**

Run: `npx playwright test tests/workshop.spec.ts`
Expected: PASS across all workshop interaction tests; `npm run typecheck` passes.

- [ ] **Step 5: Commit Task 3**

```bash
git add src/components/worktable/salaread-tile.tsx src/components/worktable/metro-toy.tsx src/components/worktable/website-tile.tsx src/components/worktable/project-art.tsx src/components/worktable/worktable.tsx src/app/globals.css tests/workshop.spec.ts
git commit -m "feat: add Salaread prototype, playable KL Metro Typing, and Website blueprint"
```

---

### Task 4: Upgraded `ProjectDialog` with Real Media Gallery, Live Link & Emil Motion

**Files:**
- Modify: `src/components/worktable/project-dialog.tsx`
- Modify: `src/app/globals.css`
- Test: `tests/workshop.spec.ts`

**Interfaces:**
- Consumes from `src/content/workshop.ts`: `Project` (including optional `media?: ProjectMedia[]`, `liveUrl?: string`, `liveLabel?: string`).
- Produces: `ProjectDialog({ project, onClose }: { project: Project | null; onClose: () => void }): React.JSX.Element` preserving `<dialog>`, focus management, Escape dismissal, and trigger focus restoration.

- [ ] **Step 1: Write failing tests for real screenshots and live URL inside `ProjectDialog`**

Add to `tests/workshop.spec.ts`:
```ts
test("project dialogs render real screenshots and live app link without broken images", async ({ page }) => {
  await page.goto("/");

  // KL Metro Typing: verifies encoded macOS screenshot filename + live URL
  await page.getByRole("button", { name: "Explore KL Metro Typing", exact: true }).click();
  const metroDialog = page.getByRole("dialog", { name: "KL Metro Typing", exact: true });
  await expect(metroDialog).toBeVisible();
  const liveLink = metroDialog.getByRole("link", { name: /kl-metro-typing\.vercel\.app/ });
  await expect(liveLink).toHaveAttribute("href", "https://kl-metro-typing.vercel.app");
  await expect(liveLink).toHaveAttribute("rel", /noopener/);

  const metroImg = metroDialog.locator(".dialog-media-stage img");
  await expect.poll(() => metroImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await metroDialog.locator(".dialog-media-thumb").nth(1).click();
  await expect.poll(() => metroImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await metroDialog.getByRole("button", { name: "Close details", exact: true }).click();

  // Versus: verifies real Badgerminton screenshots load
  await page.getByRole("button", { name: "Explore Versus", exact: true }).click();
  const versusDialog = page.getByRole("dialog", { name: "Versus", exact: true });
  const versusImg = versusDialog.locator(".dialog-media-stage img");
  await expect.poll(() => versusImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await versusDialog.getByRole("button", { name: "Close details", exact: true }).click();
});
```

- [ ] **Step 2: Run targeted test to verify failure**

Run: `npx playwright test tests/workshop.spec.ts -g "project dialogs render real screenshots"`
Expected: FAIL because `ProjectDialog` does not render `project.media` or `project.liveUrl` yet.

- [ ] **Step 3: Implement media viewer, live URL, and Emil enter/exit transitions on `ProjectDialog`**

1. `src/components/worktable/project-dialog.tsx`:
   - Track `activeMediaIndex` (resetting to `0` whenever `project?.id` changes).
   - When `project.media?.length` is truthy, render `.dialog-media` with `.dialog-media-stage` (active `<img src={active.src} alt={active.alt} />` + monospace caption) and `.dialog-media-thumbs` buttons (`aria-pressed`) when `media.length > 1`.
   - When `project.liveUrl` is present, render an accessible external link `<a className="dialog-live-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">{project.liveLabel ?? project.liveUrl} ↗</a>`.
   - Keep `closeRef.current?.focus()`, Escape handling, `document.body.style.overflow = "hidden"`, and trigger focus restoration intact.
2. `src/app/globals.css`:
   - Style `.dialog-media`, `.dialog-media-stage`, `.dialog-media-thumbs`, `.dialog-live-link` (`Space Grotesk` title, `IBM Plex Mono` status/captions).
   - Add Emil `@starting-style` + `transition-behavior: allow-discrete` enter/exit animations on `.project-dialog[open]` (`opacity: 0; transform: scale(0.96)` → `1`, `220ms var(--ease-out)` enter; `160ms var(--ease-out)` exit; `transform-origin: center`) and `.project-dialog::backdrop` (`200ms var(--ease-out)`).

- [ ] **Step 4: Run tests to verify Task 4 passes**

Run: `npx playwright test tests/workshop.spec.ts`
Expected: PASS including Escape focus trap/restoration and real image loading (`naturalWidth > 0`).

- [ ] **Step 5: Commit Task 4**

```bash
git add src/components/worktable/project-dialog.tsx src/app/globals.css tests/workshop.spec.ts
git commit -m "feat: add real media viewer, live link, and tactile transitions to project dialog"
```

---

### Task 5: Object-Specific Entrance Choreography, Notebook Unfold & Progressive Section Reveal

**Files:**
- Modify: `src/components/entrance.tsx`
- Modify: `src/components/notebook.tsx`
- Create: `src/components/section-reveal.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/app/globals.css`
- Test: `tests/motion.spec.ts`, `tests/workshop.spec.ts`

**Interfaces:**
- Consumes DOM hooks: `#table [data-assemble="versus|photo|salaread|metro|website|fragment"]`, `[data-court-line]`, `.badminton-shuttle`, `.photo-print`, `[data-salaread-frame]`, `[data-salaread-callout]`, `[data-metro-rail]`, `[data-wire-cell]`.
- Produces: `SectionReveal({ children, className }: { children: React.ReactNode; className?: string }): React.JSX.Element` that leaves children at `opacity: 1` without JS, under reduced motion, above the fold, and whenever `html[data-teardown]` is present.

- [ ] **Step 1: Write failing tests for `Mirz / Workbench` entrance overline, non-blocking progressive reveal under no-JS / reduced motion, and X-Ray round-trip replay**

Add to `tests/motion.spec.ts`:
```ts
test("entrance shows Mirz workbench drafting overline and cleanly reverts inline styles on settle", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".entrance-overline")).toContainText("Mirz");
  await expect(page.getByRole("button", { name: "Skip entrance", exact: true })).toBeHidden({ timeout: 4000 });
  const inlineLeftover = await page.locator("#table [data-assemble]").evaluateAll((els) =>
    els.filter((el) => (el as HTMLElement).style.opacity !== "" || (el as HTMLElement).style.transform !== "").length,
  );
  expect(inlineLeftover).toBe(0);
});
```
Extend the no-JS test in `tests/workshop.spec.ts` to assert `#notebook` and `#about` also have `opacity: 1` with JavaScript disabled.

- [ ] **Step 2: Run targeted tests to verify failure**

Run: `npx playwright test tests/motion.spec.ts -g "entrance shows Mirz workbench"`
Expected: FAIL because `.entrance-overline` still reads `"The workshop / An open study"`.

- [ ] **Step 3: Implement object-specific `Entrance`, smooth `Notebook` unfold, and `SectionReveal`**

1. `src/components/entrance.tsx`:
   - Update overline to `Mirz <span>/</span> Workbench`.
   - Keep exact session storage + in-memory fallback, skip/replay controls, `Tab`/`Escape`/control interruption, reduced-motion immediate completion, and StrictMode-safe cleanup.
   - Replace `power2.in` on drawing exit with `power3.out` (`y: -14, scale: 1.03, opacity: 0, duration: 0.42, ease: "power3.out"` at `0.72s`) and stage fade (`duration: 0.48, ease: "power2.out"` at `0.74s`).
   - Replace uniform `from(objects, { y: 16, ... })` with per-object assembly inside the same `gsap.context` (reverted cleanly on `finish()` / `restore()`):
     - `versus` (`0.76s`): settle from `{ scale: 0.985, opacity: 0.45, duration: 0.46, ease: "power3.out" }`; `[data-court-line]` `strokeDashoffset: 1 → 0` (`0.52s`, `power2.out`); `.badminton-shuttle` settles from `{ x: -12, y: 10, opacity: 0.4, duration: 0.48, ease: "power3.out" }`.
     - `photo` (`0.81s`): `.photo-print` drops into resting angle from `{ y: 12, rotate: 3.4, opacity: 0.5, duration: 0.5, ease: "power3.out" }`.
     - `salaread` (`0.87s`): `[data-salaread-frame]` unfolds from `{ scale: 0.96, y: 10, opacity: 0.4, duration: 0.46, ease: "power3.out" }`; `[data-salaread-callout]` enters at `0.93s` from `{ scale: 0.94, opacity: 0, duration: 0.32, ease: "power3.out" }`.
     - `metro` (`0.91s`): card settles (`y: 10, opacity: 0.45, 0.44s, power3.out`); `[data-metro-rail]` draws `strokeDashoffset: 1 → 0` (`0.48s`, `power2.out`).
     - `website` (`0.96s`): `[data-wire-cell]` staggers in (`opacity: 0.25, scale: 0.95`, `stagger: 0.035`, `duration: 0.34`, `power3.out`).
     - `fragment` (`1.04s`): `{ y: 6, opacity: 0.35, duration: 0.38, ease: "power2.out" }`.
   - Total timeline resolves cleanly around `1.45s`, calling `finish()` which kills & reverts the GSAP context so zero inline styles remain.
2. `src/components/notebook.tsx` & `src/app/globals.css`:
   - Keep `<details className="notebook-entry">` server-rendered.
   - Replace `.notebook-plus`/`.notebook-minus` swap with a single `+` `.notebook-indicator` rotating `45deg` (`200ms var(--ease-out)`), keep left-origin vermilion underline draw on fine-pointer hover, `:focus-visible`, and `[open]`.
   - Add smooth preview unfold on `.notebook-entry[open] .notebook-preview` (`@keyframes notebookUnfold { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }` at `220ms var(--ease-out)`).
3. `src/components/section-reveal.tsx` & `src/app/page.tsx`:
   - Wrap `Notebook` and `aboutSlot` in `<SectionReveal>`.
   - On mount, check `prefers-reduced-motion: reduce`, `typeof IntersectionObserver === "undefined"`, or whether `el.getBoundingClientRect().top < window.innerHeight * 0.92` — if already near/in viewport, do nothing (remains immediately visible). Only if strictly below the fold, set `data-reveal="pending"` and observe (`threshold: 0.12`, once), flipping to `data-reveal="visible"` on intersection (`opacity` + `translateY(10px → 0)`, `320ms var(--ease-out)`). CSS selector explicitly scopes pending hide to `html:not([data-teardown]) [data-reveal="pending"]` so X-Ray teardown opacity rules never conflict.

- [ ] **Step 4: Run motion & workshop tests to verify Task 5 passes**

Run: `npx playwright test tests/motion.spec.ts tests/workshop.spec.ts`
Expected: PASS across all tests, including reduced motion, no-JS, and interruption cases.

- [ ] **Step 5: Commit Task 5**

```bash
git add src/components/entrance.tsx src/components/notebook.tsx src/components/section-reveal.tsx src/app/page.tsx src/app/globals.css tests/motion.spec.ts tests/workshop.spec.ts
git commit -m "feat: add object-specific entrance choreography, notebook unfold, and section reveals"
```

---

### Task 6: Responsive Breakpoint Polish, Full 5-Suite Verification & Visual Audit

**Files:**
- Modify: `src/app/globals.css` (responsive tuning at `1100px`, `800px`, `540px`, `360px` as needed)
- Test: `tests/workshop.spec.ts` (add `320px` overflow check)

**Interfaces:**
- Verifies all 5 Playwright suites (`tests/workshop.spec.ts`, `tests/motion.spec.ts`, `tests/xray.spec.ts`, `tests/teardown.spec.ts`, `tests/specimens.spec.ts`), `npm run lint`, `npm run typecheck`, `npm run build`.

- [ ] **Step 1: Add `320px` overflow assertion to `tests/workshop.spec.ts`**

Extend `"the table arrives early and the mobile page fits its viewport"` in `tests/workshop.spec.ts` to also assert `document.documentElement.scrollWidth <= window.innerWidth` at `{ width: 320, height: 640 }` after setting `390x844`.

- [ ] **Step 2: Run full verification suite**

Run:
```bash
npm run lint
npm run typecheck
npm run build
npm test
```
Expected: All 4 commands exit 0; all 5 Playwright test files pass with 0 failures.

- [ ] **Step 3: Inspect live rendered pages across desktop (`1440px`), tablet (`768px`), and mobile (`390px`, `320px`) in both Editorial and X-Ray modes**

Start `npm run start` (or dev server) and capture/inspect screenshots or run a quick headless Playwright screenshot script into `.reanimate/v02-check/` (already gitignored!) to visually verify:
- Editorial `1440px`: `Mirz.` masthead, `Space Grotesk` intro, all 5 artifacts (Badgerminton scorecard, photo print, Salaread real screen + switcher, playable KL Metro Typing, 12-col Website wireframe) + `Newsreader` Notebook contrast.
- Editorial `768px`, `390px`, `320px`: zero clipping, zero text overlap, clean stacking, readable labels.
- X-Ray `1440px`: `Mirz.` masthead, `Space Grotesk` stage title + `IBM Plex Mono` kickers/indices, `Newsreader` Notebook below.
Fix any CSS spacing/sizing defect in `src/app/globals.css` and re-run `npm test` + `npm run build` if anything was adjusted.

- [ ] **Step 4: Commit any final responsive polish**

```bash
git add src/app/globals.css tests/workshop.spec.ts
git commit -m "polish: refine v0.2 responsive fit and verify full suite"
```
