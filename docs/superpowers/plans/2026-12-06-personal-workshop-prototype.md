# Personal Workshop Prototype Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Build a locally reviewable, high-fidelity personal workshop homepage with a mixed editorial table, notebook previews and an original SVG entrance.

**Architecture:** A Next.js App Router page renders the static shell and local typed content. Small client components own the project dialog, photo caption, train interaction and entrance; native disclosures own notebook expansion. CSS Grid composes the table, and one scoped GSAP timeline coordinates its entrance without becoming a content-loading dependency.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, native SVG, GSAP, Playwright and ESLint; npm with a committed lockfile.

---

## Source and execution constraints

Approved specification: `docs/superpowers/specs/2026-12-06-personal-workshop-prototype-design.md`. All paths in this plan are relative to the repository root, `/Users/mirzahaikarl/Developer/Projects/portfolio-v2`.

The repository currently contains only the design and this plan. There are no baseline application tests or dependencies. Use a feature branch and the using-git-worktrees workflow when execution starts. Preserve the documentation commits. Do not publish or deploy.

The implementation is a creative prototype. Exact font selection, illustrations and spacing should be judged in the browser within the approved visual direction. Do not use snapshot tests to freeze those creative choices. Tests below verify behavior that could otherwise silently break.

## File map

| File | Responsibility |
| --- | --- |
| `package.json`, `package-lock.json` | Dependencies and scripts |
| `tsconfig.json`, `next-env.d.ts`, `next.config.ts` | TypeScript and Next configuration |
| `postcss.config.mjs`, `eslint.config.mjs`, `.gitignore` | Tailwind, lint and generated-file exclusions |
| `playwright.config.ts` | Chromium behavior checks against a local server |
| `src/app/layout.tsx` | HTML language, fonts, metadata and global stylesheet |
| `src/app/page.tsx` | Server-rendered introduction, navigation, section composition and About |
| `src/app/globals.css` | Design tokens, typography, grid, object treatments and responsive rules |
| `src/content/workshop.ts` | Typed project records, note records and provisional copy |
| `src/components/worktable/worktable.tsx` | Six-object composition and selected-project state |
| `src/components/worktable/project-art.tsx` | Original badminton, finance and website SVG studies |
| `src/components/worktable/project-dialog.tsx` | Native modal dialog with focus restoration |
| `src/components/worktable/photo-fragment.tsx` | Labelled photo placeholder and caption control |
| `src/components/worktable/metro-toy.tsx` | Rail illustration and independent train button |
| `src/components/notebook.tsx` | Three native draft-preview disclosures |
| `src/components/entrance.tsx` | SVG drawing, table reveal, skip/replay, session and motion preferences |
| `public/images/photo-study.svg` | Original architectural image study, explicitly a stand-in for a photo |
| `tests/workshop.spec.ts` | Content, dialogs, touch/caption and disclosures |
| `tests/motion.spec.ts` | Entrance, storage failure, reduced motion and train behavior |
| `README.md` | Run commands, content editing, provisional assets and limitations |

Do not add a shared component framework, icon package, CMS, MDX pipeline or second animation library. Use small inline SVG icons and focused components.

## Task 1: Establish the application and verification tools

**Files:** Create the root configuration files and `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`.

- [x] **Step 1: Scaffold Next.js into the current feature workspace.** Use npm, App Router, TypeScript, Tailwind, ESLint, a `src` directory and the `@/*` alias. Keep existing `docs` files. If the CLI rejects the nonempty directory, generate into a temporary directory and copy only its generated application files, excluding `.git` and `node_modules`.

```bash
npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias '@/*' --use-npm --yes
npm install gsap
npm install --save-dev @playwright/test
```

Expected: a Next application with a committed lockfile. Confirm Node satisfies the installed Next version's engine requirement before continuing; the initial environment reports Node 20.11.1.

- [x] **Step 2: Configure verification scripts and Playwright.** Retain the generated application scripts and add:

```json
{
  "lint": "eslint .",
  "typecheck": "tsc --noEmit",
  "test": "playwright test"
}
```

Use this `playwright.config.ts`:

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --hostname 127.0.0.1',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

Exclude `.next/`, `node_modules/`, `playwright-report/`, `test-results/` and local worktrees from Git. Keep configuration free of environment secrets.

- [x] **Step 3: Verify the generated baseline.**

```bash
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
```

Expected: all three application checks exit zero; Chromium installs or is already available. Dependency or browser downloads blocked by the sandbox require normal escalation, not a workaround.

- [x] **Step 4: Commit the application foundation.**

```bash
git add package.json package-lock.json tsconfig.json next-env.d.ts next.config.ts postcss.config.mjs eslint.config.mjs .gitignore playwright.config.ts src public
git commit -m "chore: establish workshop prototype application"
```

## Task 2: Build the content, static shell and visual composition

**Files:** Create `src/content/workshop.ts`, `src/components/worktable/worktable.tsx`, `src/components/worktable/project-art.tsx`, `src/components/worktable/photo-fragment.tsx`, `public/images/photo-study.svg`, `tests/workshop.spec.ts`; modify the app files.

- [x] **Step 1: Write and run the first behavior checks before adding the page content.**

```ts
import { expect, test } from '@playwright/test';

test('introduces a mixed workshop with anchor navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  for (const name of ['Table', 'Notebook', 'About']) {
    await expect(page.getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name, exact: true })).toBeVisible();
  }
  await expect(page.getByRole('heading', { name: 'On the table.', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Versus', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'From the camera roll.', exact: true })).toBeVisible();
  await expect(page.getByText('Small things are worth documenting.', { exact: true })).toBeVisible();
});

test('keeps the table early and the mobile page within its viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const table = await page.locator('#table').boundingBox();
  expect(table).not.toBeNull();
  expect(table!.y).toBeLessThan(650);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
```

Run `npm test -- tests/workshop.spec.ts`. Expected: assertions fail because the generated page does not contain the workshop, rather than because the server cannot start.

- [x] **Step 2: Define the local content contract and records.**

```ts
export type ProjectId = 'versus' | 'salaread' | 'metro' | 'website';

export type Project = {
  id: ProjectId;
  title: string;
  label: string;
  status: string;
  summary: string;
  makingNote: string;
};

export type NotebookEntry = {
  id: string;
  kind: 'Reflection' | 'Build log';
  title: string;
  excerpt: string;
};
```

Populate an array of `Project` records for Versus, Salaread, KL Metro Typing and This website, and an array of three `NotebookEntry` records. Use only facts and subjects in the approved specification. Keep all interface studies and notebook excerpts visibly identified as studies/drafts. Keep professional URLs absent until real values exist.

- [x] **Step 3: Establish the shell and design tokens.** Begin with these CSS tokens and adjust only when browser inspection demonstrates a clearer result:

```css
@import 'tailwindcss';

:root {
  --paper: #f3f0e7;
  --ink: #292b26;
  --muted: #65685f;
  --line: #cccbbf;
  --accent: #c64c31;
  --sage: #dce3d1;
  --blue: #dce6ed;
  --lavender: #e6dfeb;
}

html { scroll-behavior: smooth; }
body { margin: 0; background: var(--paper); color: var(--ink); }
button, a { -webkit-tap-highlight-color: transparent; }
button { font: inherit; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 5px; }
section[id] { scroll-margin-top: 24px; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

Use an expressive serif such as Newsreader for display text, a plain sans-serif for body text and a restrained monospace for annotations. Prefer local font files when available; keep fallbacks usable and avoid making build success depend on a runtime font network request. A nameplate, visible main navigation, skip-to-content link and modest introductory copy precede the table. The server page owns the introduction and About.

- [x] **Step 4: Compose the six table objects and original artwork.** Use a 12-column grid on desktop, with Versus spanning seven columns and photography five in the first row. The second group gives Salaread four columns, Metro five and This website three. Place the plain-text fragment as a light, unboxed strip. In the DOM, keep fragment before This website so the mobile reading order matches the specification; assign desktop placement explicitly.

The badminton study should use a graphic court, boundary lines and shuttlecock rather than a product screenshot. The finance study uses a small stylized device with abstract content and a visible “Interface study” label, without invented balances. The website study uses the same offset-frame motif as the entrance. Create a framed architectural SVG study for the photograph stand-in; label it “Photo placeholder / illustration study,” include useful alternative text, and never call it the user's photograph.

Use fine borders, a faint paper texture, selective drafting grids and varied typography. Keep decorative patterns pointer-transparent and hidden from assistive technology. Use `data-assemble` on table objects for the later entrance timeline; do not hide them with default CSS.

- [x] **Step 5: Verify desktop and mobile composition.** Run the two checks from Step 1 until they pass. Inspect the page at 1440×900 and 390×844. Check the introduction does not crowd out the table and the two largest objects feel visually balanced. Also inspect at 768 px and 320 px, including long titles and 200% browser zoom.

- [x] **Step 6: Commit the static composition.**

```bash
git add src public tests/workshop.spec.ts
git commit -m "feat: compose the personal workshop homepage"
```

## Task 3: Make the table explorable

**Files:** Create `src/components/worktable/project-dialog.tsx` and `src/components/worktable/metro-toy.tsx`; modify `worktable.tsx`, `photo-fragment.tsx`, `globals.css` and `tests/workshop.spec.ts`.

- [x] **Step 1: Add meaningful interaction tests and run them red.**

```ts
test('project details close with Escape and restore trigger focus', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Explore Versus', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Versus', exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Making note', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('photo caption toggles on touch and train has its own control', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const caption = page.getByRole('button', { name: 'Show photo caption', exact: true });
  await caption.click();
  await expect(caption).toHaveAttribute('aria-expanded', 'true');
  await caption.click();
  await expect(caption).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Send a train', exact: true }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
});
```

Run `npm test -- tests/workshop.spec.ts`. Expected: missing controls produce assertion failures while static composition checks still pass.

- [x] **Step 2: Implement the shared dialog with native modal behavior.** The component interface is:

```ts
type ProjectDialogProps = {
  project: Project | null;
  onClose: () => void;
};
```

Use a `<dialog>` labelled by its project heading. Synchronize `project` with `showModal()` and `close()` in an effect. Save the active trigger before opening and restore its focus on the native close event. A visible Close button calls `close()`. Escape uses the browser's native cancel/close behavior, which must clear parent selection. Use the native modal's focus containment and inert background; do not write a second competing focus trap. Constrain height to the viewport and let the panel content scroll. Render summary, status and making note from the selected typed record.

- [x] **Step 3: Add the caption control and independent train animation.** Keep photo caption state local. Pointer hover and focus reveal it; a button toggles a persistent `aria-expanded` state on tap. Preserve the stable accessible name “Show photo caption” so the state is communicated through `aria-expanded`.

For the train, use an SVG route and a group with `data-testid="train"`. Use the Web Animations API for one active transform animation stored in a ref; cancel it before restarting and on unmount. On completion set `data-arrived="true"`; reset it when another trip starts. Under reduced motion, update the final position and arrived state immediately. Keep the “Explore KL Metro Typing” and “Send a train” buttons as siblings, never nested.

- [x] **Step 4: Verify keyboard behavior and commit.** Run all current tests. Manually open every project, Tab through the dialog, close via button and Escape, and verify focus restoration. Confirm photo caption works without hover and repeated train activation does not create multiple overlapping trips.

```bash
git add src/components/worktable src/app/globals.css tests/workshop.spec.ts
git commit -m "feat: add accessible worktable interactions"
```

## Task 4: Add the quieter notebook and About

**Files:** Create `src/components/notebook.tsx`; modify `src/app/page.tsx`, `src/app/globals.css` and `tests/workshop.spec.ts`.

- [x] **Step 1: Add a disclosure test and observe the missing feature.**

```ts
test('notebook entries reveal honestly labelled draft previews', async ({ page }) => {
  await page.goto('/');
  const entry = page.locator('#notebook details').first();
  await entry.locator('summary').click();
  await expect(entry).toHaveAttribute('open', '');
  await expect(entry.getByText('Draft preview', { exact: true })).toBeVisible();
  await entry.locator('summary').click();
  await expect(entry).not.toHaveAttribute('open', '');
});
```

Run `npm test -- tests/workshop.spec.ts`. Expected: the new test fails on the missing notebook disclosure.

- [x] **Step 2: Implement three native disclosures from content records.** Each row contains a number, type annotation, serif title and small expansion indicator. Use `<details>` and `<summary>` for keyboard and announced state without another state library. Expanded content shows “Draft preview” followed by the short excerpt. Keep all three subject titles in the content module; avoid invented long-form essays. Add a decorative underline draw that disables with reduced motion.

- [x] **Step 3: Finish the About section and footer.** Use the supplied workshop philosophy for the short introduction. Include the provisional “The workshop” naming and an honest “Always a work in progress” footer. Render external professional links only if real URLs are later supplied; do not add inactive buttons or invented handles. Reserve a real button for replaying the entrance in Task 5.

- [x] **Step 4: Verify the reading experience and commit.** Run the updated tests, then follow Table, Notebook and About links by keyboard. Inspect the visual change from the spatial table to ruled, generously spaced notebook rows.

```bash
git add src tests/workshop.spec.ts
git commit -m "feat: add notebook draft previews and about section"
```

## Task 5: Choreograph the entrance without blocking content

**Files:** Create `src/components/entrance.tsx` and `tests/motion.spec.ts`; modify `src/app/page.tsx` and `src/app/globals.css`.

- [x] **Step 1: Add the entrance, motion-preference and train behavior checks.**

```ts
import { expect, test } from '@playwright/test';

test('entrance is skippable and does not replay after a session reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Replay entrance', exact: true }).click();
  await page.getByRole('button', { name: 'Skip entrance', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Skip entrance', exact: true })).toBeHidden();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Skip entrance', exact: true })).toBeHidden();
  await expect(page.getByRole('heading', { name: 'On the table.', exact: true })).toBeVisible();
});

test('reduced motion exposes content and resolves a train trip immediately', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Skip entrance', exact: true })).toBeHidden();
  await page.getByRole('button', { name: 'Replay entrance', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Skip entrance', exact: true })).toBeHidden();
  await page.getByRole('button', { name: 'Send a train', exact: true }).click();
  await expect(page.getByTestId('train')).toHaveAttribute('data-arrived', 'true');
});

test('blocked session storage does not block content or replay', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get() { throw new DOMException('Unavailable', 'SecurityError'); },
    });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Replay entrance', exact: true }).click();
  await page.getByRole('button', { name: 'Skip entrance', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'On the table.', exact: true })).toBeVisible();
});
```

Run `npm test -- tests/motion.spec.ts`. Expected: missing entrance controls cause failures, rather than test infrastructure errors.

- [x] **Step 2: Implement a scoped, cleaned-up GSAP timeline.** Use one original offset-frame SVG, `pathLength="1"` on its paths and the same motif as the website object. Target only the entrance root and `[data-assemble]` elements within the page's main content. Draw the strokes over approximately 0.8 seconds, dissolve the entrance graphic as the table assembles, and finish around 1.5 seconds. Use GSAP context cleanup on unmount and explicitly cancel any active timeline before replay.

The stable page is visible in base HTML/CSS. Apply temporary transforms and opacity only after a working timeline is initialized. Resolve the final state in a `finally`/cleanup path so failure cannot strand content. The entrance layer is pointer-transparent except its Skip control, never inerting the page or trapping focus. Any main navigation or content interaction skips the timeline immediately.

- [x] **Step 3: Handle session and preference state.** Use the session key `workshop:entrance-seen:v1`. Wrap reads and writes in try/catch with a module-level in-memory fallback. Strict Mode setup/cleanup must not suppress the first usable sequence or leave an invisible overlay. Read `matchMedia('(prefers-reduced-motion: reduce)')`, listen for changes while active, and finish immediately if reduced motion becomes enabled. Replay must preserve the same preference and skip semantics. If Skip had focus, move focus to the main content when the control disappears; do not move focus automatically at natural completion.

- [x] **Step 4: Verify every entrance path and commit.** Run the full suite. Visually review first load, skip, replay and same-session refresh; then inspect reduced motion. Confirm no flashes of a blank hidden page and no decorative animation running indefinitely.

```bash
git add src tests/motion.spec.ts
git commit -m "feat: add the workshop drawing and assembly entrance"
```

## Task 6: Review, refine and hand off the local prototype

**Files:** Modify visual components and styles only as review requires; create `README.md`.

- [x] **Step 1: Perform a visual review at 1440×900, 768×1024, 390×844 and 320×740.** Capture screenshots to a temporary output directory for inspection. Check the table is the main visual experience, photography has substantial presence, labels remain readable, and grain/grid are quiet. Tune spacing, typography, illustration proportions and color contrast based on the rendered result. Do not add new features during polish.

- [x] **Step 2: Exercise remaining failure and access paths.** Test focus containment and restoration, 200% zoom, touch captions, multiple train activations, blocked session storage, JavaScript disabled, and reduced motion. With JavaScript disabled the content and native notebook disclosures must still be available; client-only controls need not operate. Ensure the page is not covered by a persistent entrance layer. Decorative illustrations require no network access and have a legible fallback; if any raster image is introduced, test its error fallback.

- [x] **Step 3: Write concise run and content-editing instructions.** `README.md` must include these commands, the typed content file location, the provisional nameplate and asset disclosures, and the fact that the notebook contains previews rather than full articles:

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

Record significant implementation assumptions and any verification limitations. No deployment is included.

- [x] **Step 4: Run final verification and inspect its actual output.** Run lint and typecheck, the full browser suite, then a production build. Start the production server on an available port and inspect the built page; do not assume the development server proves production behavior. Run `git diff --check`. Address failures before claiming readiness.

```bash
npm run lint
npm run typecheck
npm test
npm run build
git diff --check
```

Expected: all commands exit zero. If environment restrictions prevent a required check, report exactly what was not run and why instead of claiming it passed.

- [x] **Step 5: Commit the reviewed prototype and provide a local preview.**

```bash
git add src public tests README.md
git commit -m "polish: verify and document the workshop prototype"
git status --short
```

Use the finishing-a-development-branch workflow for integration. Provide the actual local preview URL, summarize what is interactive, identify the intentional content/asset stand-ins and report verification results. Do not deploy or publish.

## Plan self-review

- Specification coverage: mixed six-object table (Task 2), project dialog/photo/train (Task 3), notebook/About (Task 4), entrance/session/preferences (Task 5), responsive/accessibility/failure/production verification and documentation (Task 6).
- Type consistency: the four project identifiers, `Project`, `NotebookEntry`, dialog props, `data-assemble`, test control names and storage key are specified once and used consistently.
- Scope: one local homepage with representative content; no backend, complete articles, project routes, real typing game or deployment.
- Intentional provisional assets and draft copy are product requirements, not unresolved implementation requirements.


## Execution record — 2026-12-06

All six implementation tasks are complete. At the user's request, the prototype was fast-forward merged into `main`. The merged result was verified from the main project directory, then the temporary feature branch and worktree were removed. No remote repository or deployment was created.

Environment adjustments:

- Used the already installed Node 24.14.0, pinned in `.nvmrc`, because the active Node 20.11.1 could not load the current Tailwind ESM dependency chain.
- Used Next.js's supported Webpack compiler for development/build after Turbopack's internal process/port operations failed in this environment, including an elevated retry.
- Packaged Newsreader and DM Sans locally so font downloads are not required during builds or visits.
- Added a production target option to Playwright and a same-sized image-error fallback.
- Excluded `.worktrees/**` from ESLint after integration checks showed it scanning generated files inside the nested temporary worktree.

Verification evidence:

- `npm run lint`, `npm run typecheck`, `npm run build`, and `git diff --check` passed.
- All 18 Chromium checks passed against both development and production servers. Cases include real touch emulation, modal focus/close behavior, native disclosures, one active train animation, entrance completion/skip/replay/session persistence, blocked session storage, changing reduced-motion preferences, Tab/Escape interruption, missing imagery, and JavaScript-disabled content.
- After merging, a fresh dependency install, lint, type check, production build and all 18 Chromium checks passed again from the main project directory.
- Production captures at 1440×900, 768×1024, 390×844, and 320×740 returned HTTP 200, no page errors, and no horizontal overflow. Desktop/mobile panels and sampled entrance frames were inspected.
- Magnification was reviewed using a 720×450 CSS viewport at double pixel density, equivalent to the layout dimensions of a 1440×900 display at 200% browser zoom. This was browser emulation rather than a manual zoom check on a physical device.
- Browser coverage is Chromium; touch and magnification checks are emulated. Safari, Firefox, and physical mobile devices were not tested.

Review provenance: application foundation, composition, table interactions, and notebook passed separate subagent specification and quality reviews. The entrance was implemented by a subagent; after that agent hit its usage limit, the primary agent completed the entrance review, keyboard/image fallbacks, documentation and final verification inline. No independent final subagent review is claimed.

Intentional provisional content: public nameplate, photography/interface illustrations and short draft excerpts remain clearly identified. There are no invented professional URLs or complete articles.
