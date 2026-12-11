# v0.3 Depth and Discoverability — Verification Log

**Date:** 2026-12-11  
**Branch:** `codex/v03-depth-discoverability`  
**Worktree:** `/Users/mirzahaikarl/.codex/worktrees/v03-depth/portfolio-v2`  
**Spec:** `docs/superpowers/specs/2026-12-11-v03-depth-discoverability-design.md`  
**Plan:** `docs/superpowers/plans/2026-12-11-v03-depth-discoverability.md`  
**Runtime:** Node `v24.14.0`, Next.js `16.5.0` (webpack), Playwright Chromium (Desktop Chrome)

## Release Status

Implementation for Tasks 1–10 and verification/documentation for Task 12 are complete. **Release publication remains gated on three explicit release validations:**

1. **Task 11 — Editorial approval (Mirza):** `src/content/notes/versus.ts` intentionally remains `status: "draft"` (with `publishedAt` omitted) so unapproved draft copy never publishes publicly. Final prose approval—including one real engineering decision (constraint, alternatives considered, chosen approach, observed outcome/limitation)—is required before switching `status: "published"` and adding `publishedAt`.
2. **Real touch phone hardware validation (Mirza):** Desktop Chromium coarse-pointer/touch emulation passed, but physical phone hardware (iOS Safari / Android Chrome) is unavailable in this environment.
3. **Second browser validation (Mirza):** Local Playwright cache (`/Users/mirzahaikarl/Library/Caches/ms-playwright/`) has only Chromium installed; WebKit and Firefox executables are not installed locally. Second-browser verification (Safari or Firefox) is requested before release.

---

## 1. Visual Inspection (320, 390, 768, 1440 px)

Captured and visually inspected full-page screenshots of Editorial `/` and preview `/notes/versus` at `320 px`, `390 px`, `768 px`, and `1440 px`, plus desktop hover state on `#website-xray-button` at `1440 px`.

- **Defect found & fixed during inspection (`8470d56`):** Because `.worktable-grid` uses `align-items: start` on desktop grid layout and `@media (max-width: 540px)` switched it to `display: flex; flex-direction: column;`, `align-items: start` shrunk stacked mobile tiles horizontally at `320 px` and `390 px`. Fixed by setting `align-items: stretch` inside `@media (max-width: 540px) { .worktable-grid { ... } }` in `src/app/globals.css`, then re-captured and re-verified `320 px` and `390 px`.
- **Observed across all 4 viewports after fix:**
  - `scrollWidth === innerWidth` (`overflow: false`) on both `/` and `/notes/versus` at `320`, `390`, `768`, and `1440 px`.
  - Hero headline with red-pencil mark and Versus court art remain intact (shuttlecock/trail cleanly hidden under `540 px`).
  - Annapurna massif tilted print renders cleanly with `"Read caption"` fitting on one line at `320 px` (`photoLabelOverflow: false`).
  - Lower row preserves independent heights at `1440 px` (Salaread `553 px`, KL Metro Typing `389 px`, This website `228 px`) and B's protruding phone-on-sage-mat silhouette survives stacking cleanly down to `320 px`.
  - Website sheet is modest, upright, and stationary on fine-pointer hover while its shadow fades and reveals `"Show underneath."`.
  - Notebook renders one curated entry (`How Versus grew`) in preview and a quiet empty state with no dead links in public non-preview builds.
  - `/notes/versus` renders comfortably in Newsreader (`37 px` → `48 px` H1, `20 px` prose at `65ch`), Space Grotesk subheadings, centered measured figure, and warm chalk paper ground.

---

## 2. Interaction Matrix

| Check | Status | Browser / Environment | Observed Evidence |
| --- | --- | --- | --- |
| Fine pointer | Verified | Chromium (Desktop Chrome, 1440×900) | Hovering `#website-xray-button` keeps `.website-sheet` bounding box identical (`dx=0, dy=0`) while `.website-shadow` fades to `0` and `.website-shadow-words` (`"Show underneath."`) becomes visible (`opacity: 1`); `PhotoFragment` hover reveals caption and keeps `aria-expanded="true"`. Covered by `tests/v03-interactions.spec.ts` and visual hover capture. |
| Keyboard | Verified | Chromium (Desktop Chrome) | Focus rings visible across masthead X-Ray button, table controls, and article links; `SectionReveal` reveals below-the-fold sections on `focusin`; native links navigate cleanly; dialog/article return restores originating trigger focus; X-Ray specimen arrow keys and tab selection work. Covered by `tests/v03-interactions.spec.ts`, `tests/notes.spec.ts`, `tests/xray.spec.ts`. |
| Real touch phone | **Unverified (requested)** | Emulated touch Chromium only (`hasTouch: true`, `pointer: coarse`, 390×844) | **Emulation passed** (`tests/v03-interactions.spec.ts`, `tests/workshop.spec.ts`, `tests/xray.spec.ts`): `"Show underneath."` visible before tap, one-tap X-Ray entry works, `PhotoFragment` tap toggles caption without sticky hover, Metro touch input is `16 px`, controls meet touch-target floors. **Real hardware phone (iOS Safari / Android Chrome) is unverified** and requested from Mirza before release. |
| Reduced motion | Verified | Chromium (`reducedMotion: "reduce"`) | Entrance, teardown, website shadow swap, Metro train movement, and X-Ray transitions resolve immediately to readable states with usable enter/exit/return/restart. Covered by `tests/entrance.spec.ts`, `tests/teardown.spec.ts`, `tests/xray.spec.ts`, `tests/motion.spec.ts`. |
| Gallery slow / failure | Verified | Chromium (route interception with delayed/aborted images) | `ProjectDialog` thumbnails stay above the fixed-height stage (`clamp(240px, 48dvh, 420px)`), height delta `< 1 px` across portrait/landscape switches and delayed loads, `aria-busy` + `"Loading screen…"` show while pending, failed image shows `"Screen didn't load"` with alt description, and `"View full-size image"` link stays useful. Covered by `tests/v03-interactions.spec.ts` and `tests/table.spec.ts`. |
| Article origins | Verified | Chromium (`WORKSHOP_NOTE_PREVIEW=1`) | Both `#versus-story-link` and Notebook open `/notes/versus`; return links (`Back to Versus` / `Back to Notebook`) restore origin focus, scroll position, active scorecard/Salaread/Metro/X-Ray selections, website-origin X-Ray exit context, and skip entrance replay. Covered by `tests/notes.spec.ts` (26 passed in preview). |
| Direct load / new tab | Verified | Chromium (`WORKSHOP_NOTE_PREVIEW=1`) | Direct `/notes/versus` load and `ControlOrMeta`-click new tab open the warm reader independently with safe `"Back to Notebook"` fallback and working header anchors (`/#table`, `/#notebook`, `/#about`). Covered by `tests/notes.spec.ts`. |
| No JavaScript | Verified | Chromium (`javaScriptEnabled: false`) + raw SSR HTTP check | `/notes/versus` serves complete prose, links (`href="/#notebook"`), and measured figure without JS; homepage renders table/notebook/about without JS and omits JS-only X-Ray controls. Covered by `tests/notes.spec.ts` and `tests/xray.spec.ts`. |
| X-Ray | Verified | Chromium (Desktop + emulated touch) | First specimen arrives stationary (`"Start cycle"` shown on desktop and touch); cycling starts only on explicit request (`"Pause cycle"`), pauses on hover/focus/stage press; manual specimen selection, WebGL fallback, teardown, and return from Notebook preserve context. Covered by `tests/xray.spec.ts`, `tests/teardown.spec.ts`, `tests/notes.spec.ts`, `tests/v03-interactions.spec.ts`. |
| Metro | Verified | Chromium (Desktop + emulated touch) | Wrong-key feedback, `"Skip stop →"`, correct typing dispatch, live `DOMMatrix` interruption mid-trip, `"Route complete"` state, `"Start again"` restart, and persistence across reading round trips without stealing reading-origin focus all verified. Covered by `tests/workshop.spec.ts`, `tests/v03-interactions.spec.ts`, `tests/notes.spec.ts`. |
| Second browser | **Unverified (requested)** | Playwright Chromium only | WebKit (`webkit-2388`) and Firefox (`firefox-1572`) Playwright executables are not installed locally in `/Users/mirzahaikarl/Library/Caches/ms-playwright/`. Second-browser check (Safari or Firefox) is requested from Mirza (or installable via `npx playwright install webkit`). |

---

## 3. Production Loading Boundaries (`next build` + `next start` on `127.0.0.1:3103`)

Verified against the compiled production bundle served by `npm run start -- --hostname 127.0.0.1 --port 3103` (including with `WORKSHOP_NOTE_PREVIEW=1` set in the environment to confirm production ignores the preview flag):

- `GET /` → `200`, SSR HTML contains Table/Notebook/About and excludes `/notes/versus` while draft (`homeExcludesDraftVersusLink: true`).
- `GET /notes/versus` → `404` (draft excluded in production even when `WORKSHOP_NOTE_PREVIEW=1`).
- `GET /notes/unknown-note` → `404`.
- `GET /notes` → `404`.
- Fresh Editorial `/` browser load: `data-mode="editorial"`, `9` initial JS chunks, **0 Three.js chunks** (`WebGLRenderer`/`BufferGeometry` absent).
- Entering X-Ray via `#website-xray-button`: loads `3` additional chunks on demand including Three.js + `xray-canvas`, lands with `data-mode="xray"` and stationary `"Start cycle"`.
- Fresh `/notes/versus` browser load (preview dev server): `3` JS chunks, **0 Three.js chunks** and **0 `xray-canvas` chunks**; raw SSR HTML contains `"How Versus grew"`, `"It started with a paper clipboard"`, and `href="/#notebook"` without hydration.
- Full Playwright suite against production server (`PLAYWRIGHT_BASE_URL=http://127.0.0.1:3103 npm test`): **159 passed, 19 skipped (draft-gated article tests), 0 failed** (53.0s).

---

## 4. Final Verification Commands

Executed after the final code and documentation edits (Node `v24.14.0`):

- `npm run lint` → exit `0`
- `npm run typecheck` → exit `0`
- `npm run build` → exit `0` (`/` static, `/_not-found` static, `/notes/[slug]` dynamic)
- `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3103 npm test` (production `next start`) → **159 passed, 19 skipped, 0 failed**
- `WORKSHOP_NOTE_PREVIEW=1 npx playwright test tests/notes.spec.ts --workers=1` → **26 passed, 1 skipped, 0 failed**
- `npm test` (public default, cold `next dev` right after `npm run build` with `tests/global-setup.ts` route warmup) → **159 passed, 19 skipped, 0 failed** (1.4m)
- `git diff --check` → exit `0`
