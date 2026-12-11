# v0.3 Depth and Discoverability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refine the workshop's artifact identities and discovery paths, deliver the Versus article journey, and resolve the agreed interaction defects without replacing the site's identity.

**Architecture:** Keep the data-driven homepage and existing X-Ray engine. Add a repository-owned note registry and server-rendered reader, with a small persistent client provider for same-tab return context and artifact selections. Give project frames composition slots instead of mandatory numbered headers and Notes footers.

**Tech Stack:** Installed Next.js 16.5 App Router, React 19.3, TypeScript, Tailwind v4/global CSS, self-hosted fonts, GSAP, lazy-loaded Three.js, and Playwright. No new runtime dependencies.

---

## Authority and execution rules

The approved [design specification](../specs/2026-12-11-v03-depth-discoverability-design.md) controls scope. The selected companion references are `versus-reading-journey.html` and **Shadow becomes words** in `workbench-shadow-entrance.html`, under `/Users/mirzahaikarl/.codex/visualizations/2026/12/10/01a25f45-3f41-7560-9d97-3487bde701a6/`. Preserve actual production court artwork, shuttle, photograph, hero, and About copy; the previews simplify these.

This is one connected release, divided into independently reviewable commits. Tasks 1–5 establish reading and navigation; 6–9 refine artifacts and reliability; 10–12 verify, publish approved content, and synchronize documentation. Do not publish a draft article to finish the release early.

Code blocks below are additions or replacements at the named boundary; retain surrounding code explicitly identified as unchanged. Read the actual file before applying a replacement. Use the installed Next.js docs, especially promised `params`; do not copy an older synchronous route API.

Use behavioral tests for routing, state restoration, game completion, and media stability. Pure visual cleanup gets rendered review rather than tests that restate CSS. Commit only the named files for each task. The implementation worker must read the relevant Superpowers execution skill and Impeccable craft floor before UI edits.

## File responsibilities

| File | Responsibility/change |
| --- | --- |
| `src/content/note-types.ts` | Note and block types shared without importing article bodies |
| `src/content/notes/versus.ts` | Known-facts editorial draft, then approved article; no invented engineering claims |
| `src/content/notes.ts` | Visibility, lookup, explicit one-note curation |
| `src/content/workshop.ts` | Versus story reference; remove Table rule from active table; retain draft records |
| `src/components/workshop-session.tsx` | Lightweight session provider, return origin, selected artifact state; no X-Ray import |
| `src/components/notes/article-link.tsx` | Native Next link that captures same-tab origin without intercepting modified clicks |
| `src/components/notes/return-link.tsx` | Origin-aware return with a real homepage-anchor fallback |
| `src/components/notes/note-body.tsx` | Server-side semantic body/figure/code renderer |
| `src/components/site-frame.tsx` | Shared brand header/footer and optional homepage control slots |
| `src/app/notes/[slug]/page.tsx` | Article lookup, metadata, 404, independent reading surface |
| `src/app/layout.tsx` | Mount session provider without pulling worktable/3D into reader |
| `src/app/page.tsx`, `src/components/notebook.tsx` | Server-selected single Notebook entry; same-page section |
| `src/components/xray/workshop-mode.tsx` | Return restoration and website-origin X-Ray exit, shared frame wiring |
| `src/components/xray/xray-stage.tsx` | Stationary default, retained selection, clean informational typography |
| `src/components/worktable/project-object.tsx` | Identity/geometry frame with optional metadata/actions |
| `src/components/worktable/worktable.tsx` | Pass canonical story metadata to matching artifact |
| `src/components/worktable/versus-tile.tsx` | Story link and preserved scorecard selections |
| `src/components/worktable/salaread-tile.tsx` | Phone silhouette, selected-screen prototype action |
| `src/components/worktable/website-tile.tsx` | One-button stationary sheet and shadow invitation |
| `src/components/worktable/metro-toy.tsx` | Explicit skip/completion/restart, retain live-position train movement |
| `src/components/worktable/photo-fragment.tsx` | Discoverable caption with matching disclosure state |
| `src/components/worktable/project-dialog.tsx` | Stable media stage and full-size image inspection |
| `src/components/worktable/default-tile.tsx` | Useful generic details action after frame cleanup |
| `src/components/entrance.tsx` | Remove obsolete wireframe choreography; preserve rest and skip returning journey |
| `src/components/section-reveal.tsx` | Reveal when focus enters a pending section |
| `src/app/globals.css` | Edit existing rules in place; scoped reader and selected artifact styling |
| `tests/notes.spec.ts`, `tests/v03-interactions.spec.ts` | New behavioral coverage |
| `tests/table.spec.ts`, `tests/workshop.spec.ts`, `tests/motion.spec.ts`, `tests/xray.spec.ts`, `tests/teardown.spec.ts` | Migrate superseded assertions, retain regression intent |
| `DESIGN.md`, `docs/creative-direction.md` | Record shipped typography, objects, reading/navigation behavior |

## Task 1: Establish an isolated baseline

**Files:** Read `AGENTS.md`, `package.json`, `.nvmrc`, `playwright.config.ts`, and the approved spec. No application edits.

- [ ] **Step 1: Create the execution worktree.** Use `superpowers:using-git-worktrees`. Developer policy fixes the location, so do not ask for a directory:

```bash
git status --short
git worktree add /Users/mirzahaikarl/.codex/worktrees/v03-depth/portfolio-v2 -b codex/v03-depth-discoverability
```

If the branch/worktree already exists, inspect and reuse its matching checkout rather than overwriting it. Call `mcp__codex_app__create_attachment` with `attachment_type: "worktree"` and that absolute checkout path. All subsequent implementation commands run there.

- [ ] **Step 2: Install the locked dependencies under the repository's Node version.**

```bash
node --version
npm ci
```

Expected: Node 24.x and a successful lockfile installation. Do not upgrade Next.js or regenerate dependencies opportunistically.

- [ ] **Step 3: Read installed guides and establish the baseline.**

Read `node_modules/next/dist/docs/app/getting-started/layouts-and-pages.md`, `app/getting-started/linking-and-navigating.md`, `app/api-reference/file-conventions/page.md`, and `app/api-reference/functions/generate-metadata.md`, resolved under that docs directory.

```bash
npm run lint
npm run typecheck
npm test
```

Expected: all commands pass. Record actual counts/results. Diagnose baseline failures before attributing them to v0.3. Capture current homepage at 390 and 1440 px, plus entrance and X-Ray first-entry behavior, as local review evidence.

## Task 2: Add the note model and honest publication boundary

**Files:** Create `src/content/note-types.ts`, `src/content/notes/versus.ts`, `src/content/notes.ts`, `tests/notes.spec.ts`. Modify `src/content/workshop.ts`.

- [ ] **Step 1: Add a failing registry contract test.** Start `tests/notes.spec.ts` with:

```ts
import { expect, test } from "@playwright/test";
import { getHomeNotes, getNote, noteIsVisible } from "../src/content/notes";
import { versusNote } from "../src/content/notes/versus";

test("curation contains only Versus and never exposes a draft by default", () => {
  expect(getNote("missing")).toBeUndefined();
  expect(noteIsVisible({ ...versusNote, status: "draft" }, false)).toBe(false);
  expect(noteIsVisible({ ...versusNote, status: "draft" }, true)).toBe(true);
  expect(getHomeNotes(true).map((note) => note.slug)).toEqual(["versus"]);
  expect(getHomeNotes(false).map((note) => note.slug)).toEqual(
    versusNote.status === "published" ? ["versus"] : [],
  );
});
```

- [ ] **Step 2: Run the test.**

```bash
npx playwright test tests/notes.spec.ts --grep 'curation'
```

Expected before implementation: missing registry module/export failure.

- [ ] **Step 3: Add these exact types and registry.**

`src/content/note-types.ts`:

```ts
export type NoteBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; id: string; text: string }
  | { type: "figure"; src: string; alt: string; caption: string; width: number; height: number }
  | { type: "code"; language: string; text: string };

export type NoteSummary = {
  slug: string;
  title: string;
  summary: string;
  kind: "Build log" | "Reflection";
  publishedAt?: string;
};

export type Note = NoteSummary & {
  author: string;
  status: "draft" | "published";
  blocks: readonly NoteBlock[];
};
```

`src/content/notes/versus.ts` contains a **development draft assembled only from confirmed facts**. It is deliberately unpublished; Task 11 replaces it with approved copy rather than treating this short draft as the finished article:

```ts
import type { Note } from "../note-types";

export const versusNote: Note = {
  slug: "versus",
  title: "How Versus grew",
  summary: "From a paper clipboard to a badminton app for friends, and what playing with it revealed.",
  kind: "Build log",
  author: "Mirza",
  status: "draft",
  blocks: [
    { type: "paragraph", text: "It started with a paper clipboard. We recorded our games manually, then entered the data afterwards." },
    { type: "heading", id: "rankings", text: "Watching the rankings change" },
    { type: "paragraph", text: "We introduced Elo and built a small script to show changes in ranking. After that came the question of pairing players fairly." },
    { type: "figure", src: "/images/versus/01-leaderboard.png", alt: "Versus Elo ranking leaderboard.", caption: "The ranking view in Versus.", width: 473, height: 1024 },
    { type: "heading", id: "on-court", text: "Taking the prototype on court" },
    { type: "paragraph", text: "Cursor helped us build a prototype. A run through in real life exposed limitations in the design, including poor internet connection and slow score updates." },
    { type: "paragraph", text: "The visuals were fun: seeing the rankings and rating changes was part of the enjoyment." },
  ],
};
```

The figure's 473 × 1024 dimensions were measured from the current file. Verify again if the asset changes: `sips -g pixelWidth -g pixelHeight public/images/versus/01-leaderboard.png`. Measure every additional authored figure rather than inferring its intrinsic dimensions.

`src/content/notes.ts`:

```ts
import type { Note, NoteSummary } from "./note-types";
import { versusNote } from "./notes/versus";

const notes: readonly Note[] = [versusNote];
const homeSlugs = ["versus"] as const;

export function allowDraftNotes(): boolean {
  return process.env.NODE_ENV === "development" && process.env.WORKSHOP_NOTE_PREVIEW === "1";
}

export function noteIsVisible(note: Note, preview = false): boolean {
  return preview || (note.status === "published" && Boolean(note.publishedAt) && note.blocks.length > 0);
}

export function getNote(slug: string, preview = false): Note | undefined {
  return notes.find((note) => note.slug === slug && noteIsVisible(note, preview));
}

export function getHomeNotes(preview = false): NoteSummary[] {
  return homeSlugs.flatMap((slug) => {
    const note = getNote(slug, preview);
    if (!note) return [];
    const { title, summary, kind, publishedAt } = note;
    return [{ slug, title, summary, kind, publishedAt }];
  });
}
```

Add `storySlug?: string` to `Project` in `src/content/workshop.ts` and `storySlug: "versus"` only to Versus. Keep `notebookEntries` and its three draft records intact. Neither client tiles nor the session provider imports `notes.ts` or article bodies.

- [ ] **Step 4: Run the registry test and typecheck.** Expected: pass. Also assert that a published note without a date remains invisible:

```ts
test("publication requires a factual date and body", () => {
  expect(noteIsVisible({ ...versusNote, status: "published", publishedAt: undefined })).toBe(false);
  expect(noteIsVisible({ ...versusNote, status: "published", publishedAt: "2026-12-11", blocks: [] })).toBe(false);
});
```

- [ ] **Step 5: Commit.**

```bash
git add src/content/note-types.ts src/content/notes.ts src/content/notes/versus.ts src/content/workshop.ts tests/notes.spec.ts
git commit -m "feat: model curated writing with explicit publication"
```

## Task 3: Add a lightweight session and native reading links

**Files:** Create `src/components/workshop-session.tsx`, `src/components/notes/article-link.tsx`, `src/components/notes/return-link.tsx`. Modify `src/app/layout.tsx`.

- [ ] **Step 1: Add the persistent provider.** Its scope is same-tab client navigation under the root layout; it does not add cross-tab persistence, storage permissions, or a global mode preference. Fresh/direct loads start Editorial. The default context keeps isolated tile/server-render tests working.

```tsx
"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { SalareadViewId } from "@/content/workshop";

export type HomeState = {
  mode: "editorial" | "xray";
  versusTab: "matches" | "ranking";
  versusMatchIndex: number;
  salareadView: SalareadViewId;
  xrayProjectId: string;
  metro: { stopIndex: number; typed: string; statusText: string; statusDetail: string; complete: boolean };
};
export type ReadingOrigin = {
  slug: string;
  source: "versus" | "notebook";
  focusId: string;
  scrollY: number;
};

const initialHome: HomeState = {
  mode: "editorial", versusTab: "matches", versusMatchIndex: 0,
  salareadView: "present", xrayProjectId: "versus",
  metro: { stopIndex: 0, typed: "", statusText: "Ready", statusDetail: "", complete: false },
};
type Session = {
  home: HomeState;
  origin: ReadingOrigin | null;
  patchHome: (patch: Partial<HomeState>) => void;
  setOrigin: (origin: ReadingOrigin) => void;
};
const SessionContext = createContext<Session>({
  home: initialHome, origin: null, patchHome: () => {}, setOrigin: () => {},
});
export const useWorkshopSession = () => useContext(SessionContext);

export function WorkshopSessionProvider({ children }: { children: ReactNode }) {
  const [home, setHome] = useState(initialHome);
  const [origin, setOrigin] = useState<ReadingOrigin | null>(null);
  const patchHome = useCallback((patch: Partial<HomeState>) => {
    setHome((previous) => ({ ...previous, ...patch }));
  }, []);
  const value = useMemo(() => ({ home, origin, patchHome, setOrigin }), [home, origin, patchHome]);
  return <SessionContext value={value}>{children}</SessionContext>;
}
```

Wrap `{children}` inside `<WorkshopSessionProvider>` in the root layout's body, leaving fonts, metadata, `html lang`, and default `data-mode` intact. No worktable/X-Ray module belongs in this provider's imports.

- [ ] **Step 2: Add the link that captures origin.** `src/components/notes/article-link.tsx`:

```tsx
"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useWorkshopSession, type ReadingOrigin } from "@/components/workshop-session";

export function ArticleLink({ slug, source, id, className, children }: {
  slug: string; source: ReadingOrigin["source"]; id: string;
  className?: string; children: ReactNode;
}) {
  const { setOrigin } = useWorkshopSession();
  return (
    <Link id={id} href={`/notes/${slug}`} className={className} onClick={(event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      setOrigin({ slug, source, focusId: id, scrollY: window.scrollY });
    }}>
      {children}
    </Link>
  );
}
```

Do not call `preventDefault`, replace the href with a click handler, or append origin query parameters to the canonical article URL. Modified clicks/new tabs get the normal independent reader.

- [ ] **Step 3: Add the explicit return link.** `src/components/notes/return-link.tsx`:

```tsx
"use client";

import Link from "next/link";
import { useWorkshopSession } from "@/components/workshop-session";

export function ReturnLink({ slug }: { slug: string }) {
  const { origin } = useWorkshopSession();
  const hasOrigin = Boolean(origin && origin.slug === slug);
  const source = origin && origin.slug === slug ? origin.source : "notebook";
  return (
    <Link className="article-return" href={source === "versus" ? "/#versus" : "/#notebook"} scroll={!hasOrigin}>
      {source === "versus" ? "Back to Versus" : "Back to Notebook"}
    </Link>
  );
}
```

The saved source affects the label/href only for this article. It never invokes `history.back()`. Retain normal anchor behavior when JavaScript is unavailable. Task 5 implements restoration; test that behavior after the actual route and links exist.

- [ ] **Step 4: Run `npm run typecheck` and `npm run lint`.** Expected: pass. This provider has no DOM effects or storage reads during server render.

- [ ] **Step 5: Commit.**

```bash
git add src/components/workshop-session.tsx src/components/notes/article-link.tsx src/components/notes/return-link.tsx src/app/layout.tsx
git commit -m "feat: retain workshop selections across reading navigation"
```

## Task 4: Build the independent reader and the one-entry Notebook

**Files:** Create `src/components/site-frame.tsx`, `src/components/notes/note-body.tsx`, `src/app/notes/[slug]/page.tsx`. Modify `src/app/page.tsx`, `src/components/notebook.tsx`, `src/app/globals.css`, `tests/notes.spec.ts`.

- [ ] **Step 1: Add route and curation behavior tests.** Append these imports and tests to `tests/notes.spec.ts` (consolidate imports at the top):

```ts
const hasArticle = versusNote.status === "published" || process.env.WORKSHOP_NOTE_PREVIEW === "1";

test("public draft is unavailable until published", async ({ page }) => {
  test.skip(hasArticle, "This run intentionally enables the article.");
  const response = await page.goto("/notes/versus");
  expect(response?.status()).toBe(404);
  await page.goto("/");
  await expect(page.locator('a[href="/notes/versus"]')).toHaveCount(0);
});

test("unknown notes and the unbuilt notes index return 404", async ({ page }) => {
  expect((await page.goto("/notes/unknown-note"))?.status()).toBe(404);
  expect((await page.goto("/notes"))?.status()).toBe(404);
});

test("one Notebook entry links to a directly readable article", async ({ page }) => {
  test.skip(!hasArticle, "Run with WORKSHOP_NOTE_PREVIEW=1 while editorial copy is unpublished.");
  await page.goto("/");
  await expect(page.locator("#notebook .notebook-entry")).toHaveCount(1);
  await expect(page.locator("#notebook details")).toHaveCount(0);
  const link = page.locator("#notebook-versus-link");
  await expect(link).toHaveAttribute("href", "/notes/versus");
  await link.click();
  await expect(page).toHaveURL(/\/notes\/versus$/);
  await expect(page.getByRole("article").getByRole("heading", { level: 1 })).toHaveText(versusNote.title);
  await expect(page).toHaveTitle(`${versusNote.title} — Mirza`);
  await expect(page.locator(".xray-canvas-layer, .entrance-stage")).toHaveCount(0);
});
```

- [ ] **Step 2: Run the new route tests red.**

```bash
WORKSHOP_NOTE_PREVIEW=1 npx playwright test tests/notes.spec.ts --grep 'one Notebook'
```

Playwright's spawned `next dev` inherits this environment. Stop any reused server that was started without the preview flag before this command; do not silently reuse a production or unrelated local server. Expected now: missing Notebook link/route. Production must ignore the preview flag through `allowDraftNotes()`.

- [ ] **Step 3: Add shared chrome and body renderer.** `src/components/site-frame.tsx`:

```tsx
import type { ReactNode } from "react";
import { tableUpdated } from "@/content/workshop";

export function SiteHeader({ controls, home = false }: { controls?: ReactNode; home?: boolean }) {
  const base = home ? "" : "/";
  return (
    <header className="masthead">
      <a className="wordmark" href={home ? "#" : "/"} aria-label="Mirza home">Mirza<span>.</span></a>
      <nav aria-label="Main">
        <a href={`${base}#table`}>Table</a><a href={`${base}#notebook`}>Notebook</a><a href={`${base}#about`}>About</a>
      </nav>
      {controls}
    </header>
  );
}

export function SiteFooter({ controls, home = false }: { controls?: ReactNode; home?: boolean }) {
  return (
    <footer className="site-footer">
      <div className="footer-meta">
        <span className="footer-wordmark">Mirza<span>.</span></span>
        <p>Still rearranging · Last rearranged {tableUpdated}.</p>
      </div>
      <div className="footer-end">
        {controls}
        <a className="footer-top-link" href={home ? "#main-content" : "#article-title"}>Back to the top <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  );
}
```

`src/components/notes/note-body.tsx`:

```tsx
import Image from "next/image";
import type { NoteBlock } from "@/content/note-types";

export function NoteBody({ blocks }: { blocks: readonly NoteBlock[] }) {
  return <div className="article-prose">{blocks.map((block, index) => {
    switch (block.type) {
      case "paragraph": return <p key={index}>{block.text}</p>;
      case "heading": return <h2 id={block.id} key={block.id}>{block.text}</h2>;
      case "figure": return (
        <figure key={index}>
          <a href={block.src} target="_blank" rel="noopener noreferrer" aria-label={`View full-size image: ${block.alt}`}>
            <Image src={block.src} alt={block.alt} width={block.width} height={block.height} sizes="(max-width: 720px) 100vw, 720px" />
          </a>
          <figcaption>{block.caption}</figcaption>
        </figure>
      );
      case "code": return <pre key={index}><code data-language={block.language}>{block.text}</code></pre>;
    }
  })}</div>;
}
```

- [ ] **Step 4: Add the async server page and metadata.** `src/app/notes/[slug]/page.tsx`:

```tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allowDraftNotes, getNote } from "@/content/notes";
import { SiteHeader, SiteFooter } from "@/components/site-frame";
import { NoteBody } from "@/components/notes/note-body";
import { ReturnLink } from "@/components/notes/return-link";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug, allowDraftNotes());
  if (!note) notFound();
  return {
    title: `${note.title} — Mirza`, description: note.summary,
    ...(note.status === "draft" ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function NotePage({ params }: Props) {
  const { slug } = await params;
  const note = getNote(slug, allowDraftNotes());
  if (!note) notFound();
  return (
    <div className="workshop-shell reading-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <article className="note-article" aria-labelledby="article-title">
          <ReturnLink slug={slug} />
          <header className="article-header">
            <p className="article-meta">{note.author} · {note.kind}{note.status === "draft" ? " · Draft preview" : ""}</p>
            <h1 id="article-title">{note.title}</h1>
            {note.publishedAt && <time dateTime={note.publishedAt}>{note.publishedAt}</time>}
          </header>
          <NoteBody blocks={note.blocks} />
          <ReturnLink slug={slug} />
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
```

Do not add `src/app/notes/page.tsx`. Do not add worktable/X-Ray/GSAP imports to this route. Omit canonical-domain metadata until an actual configured site origin exists; do not invent a hostname.

- [ ] **Step 5: Replace Notebook and pass the same curated summary to the shell.** `src/components/notebook.tsx` becomes a server-capable component:

```tsx
import type { NoteSummary } from "@/content/note-types";
import { ArticleLink } from "@/components/notes/article-link";

export function Notebook({ notes }: { notes: readonly NoteSummary[] }) {
  return (
    <section id="notebook" className="notebook-section" aria-labelledby="notebook-heading">
      <div className="section-heading"><h2 id="notebook-heading">Notebook.</h2></div>
      <div className="notebook-entries">{notes.map((note) => (
        <div className="notebook-entry" key={note.slug}>
          <p className="notebook-meta">{note.kind}{note.publishedAt ? ` · ${note.publishedAt}` : ""}</p>
          <h3><ArticleLink slug={note.slug} source="notebook" id={`notebook-${note.slug}-link`} className="notebook-title">{note.title}</ArticleLink></h3>
          <p className="notebook-excerpt">{note.summary}</p>
        </div>
      ))}</div>
    </section>
  );
}
```

In `src/app/page.tsx`, import `getHomeNotes` and `allowDraftNotes`, add `const notes = getHomeNotes(allowDraftNotes())` inside `Home`, and pass `<Notebook notes={notes} />`. Also pass `story={notes.find((note) => note.slug === "versus")}` to `WorkshopShell`. Import `NoteSummary` from `@/content/note-types` in the shell, worktable, and frame modules; add optional `story?: NoteSummary` to their prop types and destructure it in the shell/worktable. Replace the shell's Worktable invocation with:

```tsx
<Worktable projects={projects} table={table} onOpenProject={openProject} story={story} />
```

Replace the project's tile invocation in Worktable with:

```tsx
<Tile key={cell.key} project={project} number={cell.number} span={cell.span} onOpen={handleOpen}
  story={project.storySlug === story?.slug ? story : undefined} />
```

Task 6 renders the story action. Until publication the section can be empty on the development branch; that branch is not a finished v0.3 release.

- [ ] **Step 6: Replace obsolete Notebook disclosure rules and add reader styles.** Remove rules scoped solely to `.notebook-entry summary`, `.notebook-number`, `.notebook-kind`, `.notebook-indicator`, `.notebook-preview`, `.notebook-related`, and `notebookUnfold`, including old mobile grid overrides. Keep `.section-reveal` and About styles. Add:

```css
.notebook-entry { padding: 28px 0; border-bottom: 1px solid var(--line); max-width: 760px; }
.notebook-meta, .article-meta, .article-header time { font: 400 13px/1.5 var(--sans); color: var(--muted); }
.notebook-entry h3 { margin: 8px 0 12px; }
.notebook-title { display: inline; font: 420 clamp(27px, 3vw, 33px)/1.2 var(--serif); letter-spacing: -.018em; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .18em; text-decoration-color: var(--line); }
.notebook-title::after { content: none; }
.notebook-excerpt { max-width: 60ch; font: 400 15px/1.7 var(--sans); color: var(--muted); }
.note-article { max-width: 720px; margin: 48px auto 80px; }
.article-return { display: inline-flex; align-items: center; min-height: 44px; font: 500 14px/1.5 var(--sans); text-decoration: underline; text-underline-offset: 4px; }
.article-header { margin: 30px 0 36px; }
.article-header h1 { margin: 12px 0 16px; font: 450 clamp(37px, 4vw, 48px)/1.08 var(--serif); letter-spacing: -.025em; text-wrap: balance; }
.article-prose { font: 400 20px/1.7 var(--serif); overflow-wrap: anywhere; }
.article-prose p { font: inherit; max-width: 65ch; margin: 0 0 1.25em; }
.article-prose h2 { font: 600 24px/1.25 var(--display); margin: 2em 0 .75em; letter-spacing: -.025em; }
.article-prose figure { margin: 32px 0; }
.article-prose figure img { display: block; width: auto; max-width: 100%; height: auto; max-height: 640px; margin-inline: auto; object-fit: contain; }
.article-prose figcaption { margin-top: 10px; font: 400 13px/1.6 var(--sans); color: var(--muted); }
.article-prose pre { max-width: 100%; overflow-x: auto; padding: 16px; background: var(--sheet-paper); font: 400 14px/1.6 var(--mono); }
.article-prose + .article-return { margin-top: 28px; }
@media (max-width: 540px) { .note-article { margin-top: 28px; } }
```

- [ ] **Step 7: Run route tests and inspect 390/1440 px reader/Notebook.** Expected: one entry in preview, real route, 404 for missing/index, no reader entrance. Also test no-JS direct reading with the test in Task 10. Run lint/typecheck. Commit all Task 4 files, plus prop changes to the shell/worktable/frame, with `feat: add the Versus reader and curated homepage Notebook`.

## Task 5: Restore the reading origin, mode, and selections

**Files:** Modify `src/components/xray/workshop-mode.tsx`, `src/components/xray/xray-stage.tsx`, `src/components/worktable/versus-tile.tsx`, `src/components/worktable/salaread-tile.tsx`, `src/components/entrance.tsx`, `tests/notes.spec.ts`.

- [ ] **Step 1: Add a failing round-trip test.** Append to `tests/notes.spec.ts`:

```ts
test("Notebook round trip restores focus and the selected Salaread screen", async ({ page }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const salaread = page.locator('[data-assemble="salaread"]');
  await salaread.getByRole("button", { name: "Future", exact: true }).click();
  const origin = page.locator("#notebook-versus-link");
  await origin.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await origin.click();
  await page.getByRole("link", { name: "Back to Notebook", exact: true }).first().click();
  await expect(origin).toBeFocused();
  await expect(salaread.getByRole("button", { name: "Future", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(3);
  await expect(page.locator(".entrance-stage")).toBeHidden();
});
```

Run with the preview flag as in Task 4. Expected before implementation: selection/focus restoration fails.

- [ ] **Step 2: Persist small selection state in the existing tiles.** Import `useWorkshopSession`. Replace Versus's local `tab`/`matchIndex` state and next-match function with:

```tsx
const { home, patchHome } = useWorkshopSession();
const tab = home.versusTab;
const matchIndex = home.versusMatchIndex;
const setTab = (versusTab: ScorecardTab) => patchHome({ versusTab });
const nextMatch = () => patchHome({ versusMatchIndex: (matchIndex + 1) % versusMatches.length });
```

Keep its scorecard DOM/artwork. Remove now-unused `useState`. In Salaread, replace its `viewId` state with:

```tsx
const { home, patchHome } = useWorkshopSession();
const viewId = home.salareadView;
const setViewId = (salareadView: SalareadViewId) => patchHome({ salareadView });
```

Keep the existing valid-index fallback and image failure handling.

In `XRayStage`, import the session hook, initialize the active index from the retained project ID, and record selection changes. Add `useEffect` if not already present (it currently is):

```tsx
const { home, patchHome } = useWorkshopSession();
const [activeIndex, setActiveIndex] = useState(() => {
  const index = projects.findIndex((project) => project.id === home.xrayProjectId);
  return index < 0 ? 0 : index;
});
```

After `activeProject` is derived:

```tsx
const activeProjectId = activeProject?.id;
useEffect(() => {
  if (activeProjectId) patchHome({ xrayProjectId: activeProjectId });
}, [activeProjectId, patchHome]);
```

Stable `patchHome` in Task 3 prevents an effect loop. A new entry still starts Versus; a reading return can retain its previous specimen. Task 8 makes every mount stationary.

- [ ] **Step 3: Restore on homepage remount and skip entrance replay.** In `WorkshopShell`, read the session before initializing mode:

```tsx
const { home, origin, patchHome } = useWorkshopSession();
const returnOriginRef = useRef(origin);
const [mode, setMode] = useState<WorkshopMode>(origin ? home.mode : "editorial");
const modeRef = useRef<WorkshopMode>(mode);
useEffect(() => { patchHome({ mode }); }, [mode, patchHome]);
```

Replace the old declarations of `mode` and `modeRef`, rather than adding duplicate state. Keep the existing document `data-mode` layout effect. Move document-attribute resets out of the existing passive unmount cleanup into a layout cleanup, so the reader becomes warm before its first paint:

```tsx
useLayoutEffect(() => () => {
  document.documentElement.dataset.mode = "editorial";
  delete document.documentElement.dataset.veilPhase;
  delete document.documentElement.dataset.teardown;
}, []);
```

Keep timer cancellation in the passive cleanup; do not leave a second passive attribute reset that can override a newly mounted shell. Add this **after** the mode-setting layout effect:

```tsx
useLayoutEffect(() => {
  if (!hydrated || !returnOriginRef.current) return;
  const saved = returnOriginRef.current;
  let second = 0;
  const first = requestAnimationFrame(() => {
    second = requestAnimationFrame(() => {
      document.getElementById(saved.focusId)?.focus({ preventScroll: true });
      window.scrollTo({ top: saved.scrollY, behavior: "instant" });
    });
  });
  return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
}, [hydrated]);
```

Capturing origin in a ref at mount avoids restoring while the outgoing link is being clicked. Retaining the origin in the root provider supports native Back/Forward and both return controls; fresh loads/new tabs have no saved origin. Do not store a permanent OS/theme preference.

In `Entrance`, read `origin` from the session and change automatic startup to:

```tsx
if (!hasSeenEntrance() && !origin) start();
```

Explicit replay still calls `start`; storage-failure behavior remains supported. Include `origin` in the entrance setup effect dependency list if read there; an origin change may clean up an outgoing entrance but must not automatically replay it.

- [ ] **Step 4: Use shared chrome without changing homepage controls.** Import `SiteHeader` and `SiteFooter` into `workshop-mode.tsx`. Move the existing masthead mode/status conditional intact into `SiteHeader`'s `controls` prop, and the footer hydrated mode/action conditional intact into `SiteFooter`'s `controls` prop. The resulting boundaries are:

```tsx
<SiteHeader home controls={mode === "editorial" ? (
  <div className="masthead-note" onPointerEnter={warmXRayStageChunk}>
    <span className="masthead-note-status"><span className="masthead-note-dot" aria-hidden="true" />Kuala Lumpur · workbench</span>
    {hydrated && <button ref={mastheadEnterRef} type="button" className="masthead-xray-enter" onFocus={warmXRayStageChunk} onClick={() => enterXRay()}>Enter X-Ray</button>}
  </div>
) : hydrated && <button type="button" className="masthead-xray-exit" onClick={() => exitXRayFrom("masthead")}>Exit X-Ray <span aria-hidden="true">×</span></button>} />

<SiteFooter home controls={hydrated && (
  <div className="footer-actions" onPointerEnter={mode === "editorial" ? warmXRayStageChunk : undefined}>
    <button type="button" className="footer-replay-button" data-entrance-control={mode === "editorial" ? "" : undefined} onClick={mode === "editorial" ? handleReplayEntranceFromFooter : handleReplayTeardownFromFooter}>
      {mode === "editorial" ? "Replay entrance" : "Replay X-Ray teardown"} <span className="footer-replay-glyph" aria-hidden="true">↺</span>
    </button>
    {mode === "editorial" ? <button ref={footerEnterRef} type="button" className="footer-xray-button" onFocus={warmXRayStageChunk} onClick={() => enterXRay()}>Enter X-Ray</button> : <button type="button" className="footer-xray-button" onClick={() => exitXRayFrom("footer")}>Exit X-Ray <span aria-hidden="true">×</span></button>}
  </div>
)} />
```

Remove the old duplicate wrapper/header/nav/footer markup and unused `tableUpdated` import. Do not move the shell's canvas, dialogs, teardown, or timers into the shared frame.

- [ ] **Step 5: Run the round-trip tests, lint, and typecheck.** Expected: retained screen, focused origin, no entrance replay; direct reader stays Editorial. Commit with `feat: restore workshop context after article reading`.

## Task 6: Replace repeated object anatomy with useful actions

**Files:** Modify `src/components/worktable/project-object.tsx`, `worktable.tsx`, `versus-tile.tsx`, `salaread-tile.tsx`, `metro-toy.tsx`, `website-tile.tsx`, `default-tile.tsx`, `photo-fragment.tsx`, `src/content/workshop.ts`, `tests/table.spec.ts`, `tests/notes.spec.ts`, `src/app/globals.css`.

- [ ] **Step 1: Add the second article origin test.**

```ts
test("Versus and Notebook share a canonical article; Versus return restores its link", async ({ page }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const story = page.locator("#versus-story-link");
  await expect(story).toHaveText("Read how Versus grew");
  await expect(story).toHaveAttribute("href", "/notes/versus");
  await page.locator('[data-assemble="versus"]').getByRole("button", { name: "Ranking", exact: true }).click();
  await story.click();
  await page.getByRole("link", { name: "Back to Versus", exact: true }).first().click();
  await expect(story).toBeFocused();
  await expect(page.locator('[data-assemble="versus"]').getByRole("button", { name: "Ranking", exact: true })).toHaveAttribute("aria-pressed", "true");
});
```

Run preview notes tests; expected before implementation: missing story action.

- [ ] **Step 2: Replace `ProjectObject` with a composable frame.** Keep `TileProps` including its internal number and optional story summary. Replace the rest of `project-object.tsx` with:

```tsx
type ProjectObjectProps = TileProps & {
  className?: string;
  backdrop?: ReactNode;
  metadata?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
};

export function ProjectObject({ project, span, className, backdrop, metadata, actions, children }: ProjectObjectProps) {
  return (
    <article id={project.id} className={["project-object", className].filter(Boolean).join(" ")}
      data-assemble={project.id} data-span={span} data-sheet={project.sheet ?? "paper"} data-state={project.state}>
      {backdrop}
      {metadata}
      {children}
      {actions}
    </article>
  );
}
```

Remove unused `PROJECT_STATE_LABEL` import. Keep `ReactNode`, `Project`, and `NoteSummary` type imports. Delete all callers' `footerClassName`, `footerStart`, and shared automatic footer assumptions in this commit.

- [ ] **Step 3: Put actions into the objects, keeping their existing body/art.** In Versus add `ArticleLink` import and pass this `actions` prop:

```tsx
actions={<div className="versus-actions">
  {props.story && <ArticleLink slug={props.story.slug} source="versus" id="versus-story-link" className="artifact-link">Read how Versus grew</ArticleLink>}
  <button type="button" className="artifact-link" onClick={() => props.onOpen(project)}>View Versus screens</button>
</div>}
```

Use `metadata={<p className="project-status">{project.status}</p>}` for Versus. Keep the primary story link visually ahead of the quieter screen-inspection action. In Salaread remove the `onOpen` override and place `{switcher}` directly after its stage; pass:

```tsx
metadata={<p className="project-status">In progress</p>}
actions={<button type="button" className="artifact-link" onClick={() => props.onOpen(project, activeViewIndex)}>Open Salaread prototype</button>}
```

In Metro pass:

```tsx
actions={<div className="metro-actions">
  {project.liveUrl && <a className="artifact-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">Play full game <span aria-hidden="true">↗</span></a>}
  <button type="button" className="artifact-link" onClick={() => props.onOpen(project)}>About KL Metro Typing</button>
</div>}
```

In DefaultTile and ShelfTile pass `metadata={<p className="project-status">{project.status}</p>}` and `actions={<button type="button" className="artifact-link" onClick={() => props.onOpen(project)}>About {project.title}</button>}`. Include the existing factual `footnote`, if present, in an ordinary `.project-context` paragraph in those generic tiles. Website temporarily keeps its incumbent body without an automatic footer; Task 7 replaces it entirely.

Remove the numbered eyebrow from PhotoFragment's figcaption and its unused `number` destructuring; keep the prop accepted until a deliberate API cleanup is needed. Remove only `{ kind: "note", id: "table-rule", width: "full" }` from the active `table` array. Retain the fragment model/data and generic fragment renderer, but remove decorative `cell.number` from rendered fragment notes. Do not delete `table-plan.ts` numbering, stable IDs, generic specimens, or fallback tiles.

- [ ] **Step 4: Migrate table tests to behavioral layout expectations.** Keep pure placement/unknown-ID coverage. Change today's expected composition to the first five entries, range `[ 01 — 05 ]`; define `withLego` as `[...table, { kind: "project", id: lego.id, width: "full" }]`; its range becomes `[ 01 — 06 ]`. A shelved sixth project has internal number `06`. Replace assertions for visible `06 / LEGO`, visible photo numbers, and wireframe-cell counts with identity/content assertions:

```ts
expect(html).toContain(`data-assemble="${lego.id}"`);
expect(html).toContain("Half built");
expect(html).toContain("Bags 1–4 of 9");
expect(html).not.toContain("06 / LEGO");
expect(html).toContain("About Train station build");
```

The current multi-photo/fragment fixture appends its second photo and note to `table`: expected IDs/numbers become the five originals plus `photo:cameron-highlands`/`06` and `note:second-note`/`07`. It must still verify the second note text and missing IDs being dropped. Remove expectations for an active `note:table-rule`, and verify it is absent on today's table. Keep `planSlots`, `planBoxes`, shelf, missing-data, and `projectTableNumbers` coverage; update the shelf expectation to `06`.

- [ ] **Step 5: Add unruled action/status styling and clean the corresponding old rules.**

```css
.project-status, .project-context { position: relative; z-index: 2; font: 400 12px/1.5 var(--sans); }
.project-status { color: inherit; }
.artifact-link { display: inline-flex; align-items: center; min-height: 44px; padding: 0; border: 0; background: transparent; color: inherit; font: 500 13px/1.5 var(--sans); text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
.versus-actions, .metro-actions { position: relative; z-index: 2; display: flex; align-items: center; flex-wrap: wrap; gap: 4px 18px; }
```

Remove unused numbered-topline/footer rules after all callers have migrated. Preserve scorecard dividers and numeric data. Run `npx playwright test tests/table.spec.ts`, preview notes tests, lint, and typecheck. Visually inspect Versus art/scorecard before committing `refactor: let workshop objects own their actions and anatomy`.

## Task 7: Build B's Salaread outline and Shadow becomes words

**Files:** Modify `src/components/worktable/salaread-tile.tsx`, `website-tile.tsx`, `src/components/xray/workshop-mode.tsx`, `src/components/workshop-session.tsx`, `src/components/entrance.tsx`, `src/app/globals.css`. Create `tests/v03-interactions.spec.ts`.

- [ ] **Step 1: Write the website-entry/exit regression test.** Start `tests/v03-interactions.spec.ts`:

```ts
import { expect, test } from "@playwright/test";
import { TEARDOWN_SESSION_KEY } from "../src/components/xray/teardown";

test("website sheet enters X-Ray and exit restores its focus and scroll", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "This website: Show underneath — enter X-Ray", exact: true });
  await trigger.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await trigger.focus();
  await expect(page.locator(".website-shadow-words")).toHaveCSS("opacity", "1");
  await trigger.click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await page.getByRole("banner").getByRole("button", { name: "Exit X-Ray", exact: true }).click();
  await expect(trigger).toBeFocused();
  await expect.poll(async () => Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(3);
});
```

Run `npx playwright test tests/v03-interactions.spec.ts`; expected before implementation: no website entry button.

- [ ] **Step 2: Reshape Salaread without rewriting its selection/media logic.** Keep the state and switcher from Tasks 5–6. Replace its visual body inside ProjectObject with:

```tsx
<div className="salaread-head"><h3>{project.title}</h3><p>{project.label}.</p></div>
<div className="salaread-stage">
  <div className="salaread-frame-wrap">
    <div className="salaread-proto-frame" data-salaread-frame="">
      {failedScreens.has(activeView.src) ? <MissingScreen label="Screen didn’t load" detail={activeView.alt} /> : (
        <Image key={activeView.id} src={activeView.src} alt={activeView.alt} width={420} height={910} unoptimized className="salaread-screen-img" onError={() => markFailed(activeView.src)} />
      )}
    </div>
  </div>
</div>
<p className="salaread-callout" data-salaread-callout="">{activeView.callout}</p>
{switcher}
```

Retain the explicit prototype action and status from Task 6. Replace old Salaread container/frame/switcher rules and their conflicting media/hover overrides with:

```css
.worktable-grid { align-items: start; }
.salaread-object { min-height: 0; padding: 12px 0 0; border: 0; overflow: visible; background: transparent; display: flex; flex-direction: column; align-items: flex-start; gap: 10px; }
.salaread-head { margin: 0; }
.salaread-head h3 { font-size: 32px; }
.salaread-stage { position: relative; align-self: stretch; display: grid; place-items: center; margin: 12px 0 0; padding: 0 18px 16px; flex: none; }
.salaread-stage::before { content: ""; position: absolute; bottom: 0; inset-inline: 0; height: 68%; background: var(--sheet-sage); border-radius: 3px; }
.salaread-frame-wrap { position: relative; width: min(174px, 100%); }
.salaread-proto-frame { width: 100%; height: 292px; border: 5px solid var(--bench-slate); border-radius: 24px; overflow: hidden; background: var(--sheet-sage-screen); box-shadow: 0 8px 18px rgb(41 43 38 / .13); transform: none; transition: none; }
.salaread-screen-img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; }
.salaread-callout { font: 400 12px/1.5 var(--sans); color: var(--sheet-sage-ink); }
.salaread-switcher { display: flex; flex-wrap: wrap; gap: 4px; background: none; padding: 0; }
.salaread-pill { min-height: 36px; padding: 0 10px; font: 500 12px/1.4 var(--sans); }
.metro-object { min-height: 0; gap: 18px; }
@media (max-width: 800px) { .salaread-frame-wrap { width: min(190px, 100%); } .salaread-proto-frame { height: 320px; } }
```

The phone remains a recognizable device on small screens. Keep the existing one-column worktable breakpoint; do not add a second horizontal carousel. The mat belongs to the phone area, not the whole rectangular object.

- [ ] **Step 3: Replace WebsiteTile with the selected stationary-sheet button.**

```tsx
"use client";

import { useOptionalWorkshopMode } from "@/components/xray/workshop-mode";
import { ProjectObject, type TileProps } from "./project-object";

export function WebsiteTile(props: TileProps) {
  const workshop = useOptionalWorkshopMode();
  return (
    <ProjectObject {...props} className="website-object">
      <h3 className="visually-hidden">This website</h3>
      <button id="website-xray-button" type="button" className="website-entrance"
        aria-label="This website: Show underneath — enter X-Ray" disabled={!workshop || workshop.isTransitioning}
        onClick={() => workshop?.enterXRay("website")}>
        <span className="website-shadow" aria-hidden="true" />
        <span className="website-sheet"><span className="website-title">This website</span><span className="website-subtitle">Still rearranging.</span></span>
        <span className="website-shadow-words" aria-hidden="true">Show underneath</span>
      </button>
    </ProjectObject>
  );
}
```

The optional hook preserves isolated Worktable rendering in `tests/table.spec.ts`. The inactive button in that static fixture does not require a provider containing the engine.

Remove the old wireframe tile rules/imports, then add:

```css
.website-object { min-height: 0; padding: 16px 10px 0; background: transparent; border: 0; overflow: visible; }
.website-entrance { position: relative; display: block; width: 100%; padding: 0 12px 44px 0; border: 0; background: transparent; text-align: left; cursor: pointer; }
.website-sheet { position: relative; z-index: 1; display: flex; flex-direction: column; justify-content: center; min-height: 168px; padding: 24px 18px; background: var(--sheet-lavender); border: 1px solid rgb(41 43 38 / .12); border-radius: 3px; }
.website-title { font: 600 27px/1.12 var(--display); letter-spacing: -.035em; }
.website-subtitle { margin-top: 10px; font: 400 13px/1.5 var(--sans); color: var(--sheet-lavender-ink); }
.website-shadow { position: absolute; inset: 10px 0 34px 12px; border-radius: 3px; background: rgb(41 43 38 / .18); filter: blur(5px); opacity: 1; transition: opacity 240ms var(--ease-out); }
.website-shadow-words { position: absolute; left: 18px; bottom: 8px; font: 500 14px/1.5 var(--sans); color: var(--ink); opacity: 0; transform: translateY(-4px); transition: opacity 240ms var(--ease-out), transform 240ms var(--ease-out); }
@media (hover: hover) and (pointer: fine) {
  .website-entrance:hover .website-shadow { opacity: 0; }
  .website-entrance:hover .website-shadow-words { opacity: 1; transform: none; }
}
.website-entrance:focus-visible .website-shadow { opacity: 0; transition: none; }
.website-entrance:focus-visible .website-shadow-words { opacity: 1; transform: none; transition: none; }
@media (hover: none), (pointer: coarse) {
  .website-shadow { opacity: .55; }
  .website-shadow-words { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .website-shadow, .website-shadow-words { transition: none; transform: none; }
}
```

The shadow's blur is static; only layer opacity/transform changes. Do not animate the sheet or add a lift. Ensure any global button `:active` transform does not move this sheet.

- [ ] **Step 4: Wire a website origin through existing mode transitions.** Add `websiteEntryY: number | null` to `HomeState`, default `null`. Extend `ControlOrigin` with `"website"` and the context signature to `enterXRay: (origin?: ControlOrigin) => void`. In the existing `enterXRay` callback, immediately after its reentry guard, add:

```tsx
patchHome({ websiteEntryY: origin === "website" ? window.scrollY : null, xrayProjectId: "versus" });
```

Rename that callback's parameter to `origin?: ControlOrigin`; include `patchHome` in its dependencies. Header/footer handlers remain zero-argument wrappers, as in Task 5. In `replayTeardown`, add `patchHome({ xrayProjectId: "versus" })` after its reentry guard and add the stable callback to its dependencies. This preserves replay's existing first-Versus sequence while a reader return retains the selected specimen without invoking replay.

Extend `PendingScroll` with `{ kind: "website"; scrollY: number }`. In `exitXRayFrom`, after the existing Editorial early return and before the old top/Notebook logic, handle website-origin return:

```tsx
if (home.websiteEntryY !== null) {
  pendingScrollRef.current = { kind: "website", scrollY: home.websiteEntryY };
  pendingExitFocusRef.current = "website";
  patchHome({ websiteEntryY: null });
  modeRef.current = "editorial";
  setMode("editorial");
  return;
}
```

Add `home.websiteEntryY` and `patchHome` to that callback's dependency list. In the existing Editorial layout-effect scroll dispatch, add a `website` branch that scrolls to `scrollAction.scrollY`. In its focus dispatch, add a `website` branch that focuses `#website-xray-button` with `preventScroll: true`; keep old masthead/footer fallbacks. Because entry position lives in the lightweight provider, it survives a Notebook article round trip while X-Ray is open.

- [ ] **Step 5: Retire only obsolete entrance choreography.** Remove `wireCells` collection and the `if (wireCells.length > 0)` animation block from `entrance.tsx`. Add the website sheet to the plain-object settle group by removing `"website"` from `CHOREOGRAPHED`; preserve all other timing and real geometry measurement. Entrance settle may move the whole object once; the hover sheet itself remains stationary.

- [ ] **Step 6: Verify pointer, keyboard, touch, and reduced motion.** Run the new regression and inspect the lower row at 390/768/1440 px against B. The exact touch regression is supplied in Task 10; use its one-tap and pre-tap visibility assertions when verifying this surface. Record the actual phone check separately in Task 12. Commit with `feat: give the lower row distinct silhouettes and a shadow entrance`.

## Task 8: Make X-Ray deliberate and informational typography purposeful

**Files:** Modify `src/components/xray/xray-stage.tsx`, `src/app/globals.css`, `tests/v03-interactions.spec.ts`, `tests/xray.spec.ts`.

- [ ] **Step 1: Add a stationary-default test.** Import `MOTION_PROFILE` in `tests/v03-interactions.spec.ts` and append:

```ts
test("X-Ray holds its first specimen until cycling is requested", async ({ page }) => {
  await page.addInitScript((key) => sessionStorage.setItem(key, "true"), TEARDOWN_SESSION_KEY);
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("button", { name: "Enter X-Ray", exact: true }).click();
  const cycle = page.locator(".xray-cycle-toggle");
  await expect(cycle).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("xray-making-of").getByRole("heading", { name: "Versus", exact: true })).toBeVisible();
  await page.waitForTimeout(MOTION_PROFILE.cycleDurationMs + 100);
  await expect(page.getByTestId("xray-making-of").getByRole("heading", { name: "Versus", exact: true })).toBeVisible();
  await cycle.click();
  await expect(cycle).toHaveAttribute("aria-pressed", "false");
});
```

This intentional timer-span observation tests the absence of automatic cycling. Keep all waits below the test's timeout; increase that one test's timeout to `MOTION_PROFILE.cycleDurationMs + 20_000` if necessary. Run red before changing the default.

- [ ] **Step 2: Replace pointer-dependent default pause state.**

```tsx
const [paused, setPausedOverride] = useState(true);
```

Remove the previous `pausedOverride`/`paused` pair, coarse-pointer subscription/snapshot helpers, and its unused hook call. Change toggle handler to `onClick={() => setPausedOverride((previous) => !previous)}`. Keep reduced-motion, visibility, reading holds, keyboard controls, timer cleanup, and manual-selection pause behavior. Use “Start cycle” while paused and “Pause cycle” while running; the current `aria-pressed` convention continues to mean paused.

- [ ] **Step 3: Remove decorative indexing from informational copy.** Set `targetKicker` to `activeProject?.status ?? ""`, retaining useful real technical measurements and specimen state. Remove the printed `.xray-tab-index` child from specimen tabs and the now-unused local `tabNumber` and `indexLabel`. Remove `tableNumbers` from the stage's parameter destructuring, retaining the optional prop type for compatibility; the shell/teardown's internal ID/number maps remain intact. Keep roving focus. Render making-of lines as an unnumbered semantic list, preserving `data-testid="xray-making-log"`, and remove the CSS counter/pseudo-number styling:

```css
.xray-making-note ul { margin: 6px 0 0; padding: 0; list-style: none; display: grid; gap: 6px; }
.xray-making-note li { padding-left: 0; }
.xray-making-note li::before { content: none; }
.xray-making-kicker, .xray-making-note-label, .xray-controls-label,
.xray-notes-trigger, .xray-live-link { font-family: var(--sans); letter-spacing: 0; text-transform: none; }
```

Keep real rank/score/camera measurements monospaced. Do not remove geometric labels from the entrance drafting diagram or data needed for particle specimens.

- [ ] **Step 4: Migrate existing cycle tests to explicit intent.** In `tests/xray.spec.ts`, tests that assert cycling or countdown advancement must click `.xray-cycle-toggle` once after entry before exercising pause/visibility/hover behavior. Move the pointer away from controls when testing automatic advancement, so the existing reading hold does not mask the timer. Tests that assert stationary/manual reading need no start click. Replace “Resume cycle” locators with “Start cycle”; replace numeric kicker text expectations with the project status alone. In X-Ray and teardown suites change tab names `01 Versus`, `03 Salaread`, `04 KL Metro Typing`, and `05 This website` to the title alone, including dynamically constructed tab names. Preserve teardown skip/double-click, keyboard tab navigation, fallback, and pause-on-interaction assertions.

- [ ] **Step 5: Run `npx playwright test tests/xray.spec.ts tests/v03-interactions.spec.ts` and inspect the first specimen on desktop/touch.** Expected: first entry stays still; explicit start still cycles; manual selection still pauses. Commit with `fix: make X-Ray cycling opt-in and simplify its reading chrome`.

## Task 9: Fix Metro completion, captions, media stability, and hidden focus

**Files:** Modify `src/components/worktable/metro-toy.tsx`, `photo-fragment.tsx`, `project-dialog.tsx`, `src/components/section-reveal.tsx`, `src/app/globals.css`, `tests/v03-interactions.spec.ts`.

- [ ] **Step 1: Add failing Metro and gallery behavior tests.**

```ts
test("Metro rejects errors, skips explicitly, completes, and restarts", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const toy = page.locator('[data-assemble="metro"]');
  const input = toy.getByRole("textbox");
  await input.fill("wrong");
  await expect(toy.getByRole("status")).toContainText("Check spelling");
  await expect(page.getByTestId("train")).toHaveAttribute("data-stop-index", "0");
  await input.fill("kl sentral");
  await expect(page.getByTestId("train")).toHaveAttribute("data-stop-index", "1");
  await toy.getByRole("button", { name: "Skip stop", exact: true }).click();
  await expect(page.getByTestId("train")).toHaveAttribute("data-stop-index", "2");
  await input.fill("dang wangi");
  await input.fill("damai");
  await expect(toy.getByRole("status")).toContainText("Route complete");
  await expect(page.getByTestId("train")).toHaveAttribute("data-stop-index", "3");
  await toy.getByRole("button", { name: "Start again", exact: true }).click();
  await expect(page.getByTestId("train")).toHaveAttribute("data-stop-index", "0");
  await expect(input).toBeEnabled();
});

test("portrait media reserves its frame through a failed screen switch", async ({ page }) => {
  await page.route("**/images/salaread/future-dark.png", (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Open Salaread prototype", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Salaread", exact: true });
  const stage = dialog.locator(".dialog-media-stage");
  const before = await stage.boundingBox();
  expect(before).not.toBeNull();
  await dialog.getByRole("button", { name: "Future", exact: true }).click();
  await expect(stage.getByText("Screen didn’t load", { exact: true })).toBeVisible();
  const after = await stage.boundingBox();
  expect(after).not.toBeNull();
  expect(Math.abs(after!.height - before!.height)).toBeLessThan(1);
  await dialog.getByRole("button", { name: "Close details", exact: true }).click();
  await expect(page.getByRole("button", { name: "Open Salaread prototype", exact: true })).toBeFocused();
});
```

Run these tests red before their changes. Remove numeric prefixes from gallery thumbnail button children in the implementation so names are exactly their semantic screen labels.

- [ ] **Step 2: Add completion while retaining live-position train interruption.** Import the session hook into Metro. Replace its current initial progress/ref declarations with these retained values, keeping `trainRef`, `animationRef`, and `arrived` as local animation state:

```tsx
const { home, patchHome } = useWorkshopSession();
const initialStop = Math.min(metroStations.length - 1, Math.max(0, home.metro.stopIndex));
const initialXRef = useRef(metroStations[initialStop].x);
const currentXRef = useRef(initialXRef.current);
const targetStopRef = useRef(initialStop);
const [stopIndex, setStopIndex] = useState(initialStop);
const [typed, setTyped] = useState(home.metro.typed);
const [statusText, setStatusText] = useState(home.metro.statusText);
const [statusDetail, setStatusDetail] = useState(home.metro.statusDetail);
const [complete, setComplete] = useState(home.metro.complete);
```

Change the train's initial inline transform to `trainTransform(initialXRef.current)`, so React does not overwrite a running trip with a newly rendered target position. Persist progress and add the explicit actions:

```tsx
const actionRef = useRef<HTMLButtonElement>(null);
const inputRef = useRef<HTMLInputElement>(null);
useEffect(() => {
  patchHome({ metro: { stopIndex, typed, statusText, statusDetail, complete } });
}, [stopIndex, typed, statusText, statusDetail, complete, patchHome]);
useEffect(() => { if (complete) actionRef.current?.focus({ preventScroll: true }); }, [complete]);

function advance(reason: string) {
  if (complete) return;
  if (stopIndex === metroStations.length - 1) {
    arriveAt(stopIndex);
    setTyped("");
    setStatusText("Route complete");
    setStatusDetail("");
    setComplete(true);
  } else {
    moveToStop(stopIndex + 1, reason);
  }
}

function handleRestart() {
  setComplete(false);
  moveToStop(0, "Ready");
  requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
}
```

Replace the exact-match branch in `handleTyping` with `advance("Arrived"); return;`, retaining incorrect/prefix feedback. Replace `handleNextStop` with `const handleSkipStop = () => advance("Skipped")`. Add `ref={inputRef}` and `disabled={complete}` to the textbox. Replace the action button's props/content with:

```tsx
<button ref={actionRef} type="button" className="metro-send-btn" onClick={complete ? handleRestart : handleSkipStop}>
  {complete ? "Start again" : "Skip stop"}<span aria-hidden="true">→</span>
</button>
```

Do not change `sampleLiveX`, `animationRef` cancellation, reduced-motion arrival, or the 520 ms trip easing. Removing modulo advancement is the behavioral fix; the animation remains interruptible. Preserve progress across reader navigation without persisting an in-flight animation object.

- [ ] **Step 3: Make photo visibility and disclosure state agree.** Replace the caption's single state with:

```tsx
const [pinned, setPinned] = useState(false);
const [hovered, setHovered] = useState(false);
const [keyboardFocused, setKeyboardFocused] = useState(false);
const expanded = pinned || hovered || keyboardFocused;
```

On the existing photo button use:

```tsx
aria-label={`Read caption: ${photo.title}`}
aria-expanded={expanded}
onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
onPointerLeave={() => setHovered(false)}
onFocus={(event) => setKeyboardFocused(event.currentTarget.matches(":focus-visible"))}
onBlur={() => setKeyboardFocused(false)}
onClick={() => setPinned((previous) => !previous)}
```

Add a visible `<span className="photo-caption-cue">Read caption</span>` inside the button, associated with the print label. Replace CSS hover/focus-only caption visibility selectors with `.photo-print[aria-expanded="true"] .photo-caption`. Retain the base hidden caption opacity/transition and touch toggle behavior. Give the cue DM Sans at 12–13 px and a quiet underline; keep actual camera settings mono. Test that touch taps toggle `aria-expanded` true then false and the caption follows.

- [ ] **Step 4: Reserve a stable gallery stage and expose full-size inspection.** In `ProjectDialog`, add a loaded-src list with functional updates:

```tsx
const [loadedScreens, setLoadedScreens] = useState<string[]>([]);
const mediaLoading = Boolean(activeMedia && !loadedScreens.includes(activeMedia.src) && !failedScreens.has(activeMedia.src));
```

Declare `mediaLoading` after both `activeMedia` and `failedScreens`. Move the existing thumbnail group before the media stage, remove its printed `{String(index + 1).padStart(2, "0")}` child, and keep its `aria-pressed`/selection handler. On the stage set `aria-busy={mediaLoading}`. Keep the fallback. Add a loading label and image callback:

```tsx
{mediaLoading && <span className="dialog-media-loading" role="status">Loading screen…</span>}
```

```tsx
onLoad={() => setLoadedScreens((previous) => previous.includes(activeMedia.src) ? previous : [...previous, activeMedia.src])}
```

After the caption add `<a className="artifact-link" href={activeMedia.src} target="_blank" rel="noopener noreferrer">View full-size image</a>`. This is an ordinary link to the real asset, with no new modal/zoom subsystem. Loading/failure must never prevent closing or switching.

Replace variable/max-height-only frame rules with:

```css
.dialog-media-stage, .dialog-media-stage[data-orientation="portrait"] { position: relative; height: clamp(240px, 48dvh, 420px); max-height: none; padding: 14px; overflow: hidden; }
.dialog-media-img, .dialog-media-stage[data-orientation="portrait"] .dialog-media-img { display: block; width: 100%; height: 100%; max-width: 100%; max-height: 100%; object-fit: contain; }
.dialog-media-stage .missing-screen { min-height: 0; height: 100%; }
.dialog-media-loading { position: absolute; inset: 0; display: grid; place-items: center; font: 400 13px/1.5 var(--sans); color: var(--dialog-stage-ink); pointer-events: none; }
.dialog-media-thumbs { margin: 0 0 12px; }
.dialog-media-caption { font-family: var(--sans); }
```

- [ ] **Step 5: Reveal focused content and audit the masthead control.** In `SectionReveal`'s existing effect, register `el.addEventListener("focusin", reveal)` alongside hashchange, and remove that listener in cleanup. This reveals keyboard-focused Notebook/About content synchronously rather than leaving it behind opacity zero.

The current masthead already has `:focus-within` reveal rules. Preserve those, explicitly add `.masthead-xray-enter:focus-visible { opacity: 1; clip-path: none; pointer-events: auto; }`, and verify it with keyboard traversal rather than assuming the old reported bug still reproduces. Remove any remaining hidden-but-focusable mode control only if it fails that check; preserve deliberate hover discovery on fine pointers. Retain visible footer/touch alternatives.

- [ ] **Step 6: Run new interaction tests and existing train interruption/dialog/focus tests.** Expected: explicit completion, unchanged interruptibility, no media collapse, caption state matches display, and every focused control is visible. Commit with `fix: complete workshop interactions and stabilize media`.

## Task 10: Complete journey coverage and migrate superseded regressions

**Files:** Modify `tests/notes.spec.ts`, `tests/v03-interactions.spec.ts`, `tests/workshop.spec.ts`, `tests/motion.spec.ts`, `tests/xray.spec.ts`, `tests/teardown.spec.ts`, and `tests/table.spec.ts`. Application fixes belong in the component responsible for a failing behavior.

- [ ] **Step 1: Test direct reading, new tabs, no JavaScript, and native Back.** Append these tests to `tests/notes.spec.ts`:

```ts
test("direct article has a safe fallback and real homepage navigation", async ({ page }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");
  await page.goto("/notes/versus");
  const back = page.getByRole("link", { name: "Back to Notebook", exact: true }).first();
  await expect(back).toHaveAttribute("href", "/#notebook");
  await expect(page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link", { name: "Notebook", exact: true })).toHaveAttribute("href", "/#notebook");
  await back.click();
  await expect(page).toHaveURL(/\/#notebook$/);
  await expect(page.locator("#notebook")).toBeInViewport();
});

test("native Back restores Notebook and a new tab receives an independent reader", async ({ page }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const link = page.locator("#notebook-versus-link");
  await link.click();
  await page.goBack();
  await expect(link).toBeFocused();
  const popupPromise = page.waitForEvent("popup");
  await link.click({ modifiers: ["ControlOrMeta"] });
  const popup = await popupPromise;
  await popup.waitForLoadState();
  await expect(popup).toHaveURL(/\/notes\/versus$/);
  await expect(popup.getByRole("link", { name: "Back to Notebook", exact: true }).first()).toHaveAttribute("href", "/#notebook");
  await popup.close();
});

test("article and its navigation work without JavaScript", async ({ browser, baseURL }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const reader = await context.newPage();
    await reader.goto("/notes/versus");
    await expect(reader.getByRole("article").getByRole("heading", { level: 1 })).toHaveText(versusNote.title);
    await expect(reader.locator(".article-prose p").first()).toBeVisible();
    await reader.getByRole("link", { name: "Back to Notebook", exact: true }).first().click();
    await expect(reader).toHaveURL(/\/#notebook$/);
    await expect(reader.locator("#notebook-versus-link")).toBeVisible();
  } finally { await context.close(); }
});

test("X-Ray Notebook reading restores its mode and selected specimen", async ({ page }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("button", { name: "Enter X-Ray", exact: true }).click();
  await page.getByRole("tab", { name: /Salaread/ }).click();
  await page.locator("#notebook-versus-link").click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");
  await page.getByRole("link", { name: "Back to Notebook", exact: true }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(page.getByRole("tab", { name: /Salaread/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#notebook-versus-link")).toBeFocused();
  await expect(page.locator(".xray-cycle-toggle")).toHaveAttribute("aria-pressed", "true");
});
```

The new-tab test uses an actual modified link click; do not fake it with a new tab URL and call that proof of modified-click handling. On a runner that cannot surface a background-tab popup event, use a middle-click with the context's `page` event and verify the same URL/fallback, then manually verify the platform modifier.

- [ ] **Step 2: Add touch, caption, and delayed-media coverage.** Append to `tests/v03-interactions.spec.ts`:

```ts
test("touch exposes the shadow invitation and the photo caption toggles honestly", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  try {
    const phone = await context.newPage();
    await phone.goto("/");
    const caption = phone.getByRole("button", { name: "Read caption: Annapurna massif", exact: true });
    await caption.tap();
    await expect(caption).toHaveAttribute("aria-expanded", "true");
    await expect(caption.locator(".photo-caption")).toBeVisible();
    await caption.tap();
    await expect(caption).toHaveAttribute("aria-expanded", "false");
    await expect(caption.locator(".photo-caption")).toBeHidden();
    await expect(phone.locator(".website-shadow-words")).toHaveCSS("opacity", "1");
    await phone.locator("#website-xray-button").tap();
    await expect(phone.locator("html")).toHaveAttribute("data-mode", "xray");
  } finally { await context.close(); }
});

test("delayed gallery image does not change the reserved stage", async ({ page }) => {
  let release = () => {};
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/images/versus/01-leaderboard.png", async (route) => { await gate; await route.continue(); });
  try {
    await page.goto("/");
    await page.getByRole("button", { name: "View Versus screens", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Versus", exact: true });
    await dialog.getByRole("button", { name: "Leaderboard", exact: true }).click();
    const stage = dialog.locator(".dialog-media-stage");
    await expect(stage).toHaveAttribute("aria-busy", "true");
    const before = await stage.boundingBox();
    release();
    await expect(stage).toHaveAttribute("aria-busy", "false");
    const after = await stage.boundingBox();
    expect(before).not.toBeNull(); expect(after).not.toBeNull();
    expect(Math.abs(after!.height - before!.height)).toBeLessThan(1);
    await expect(dialog.getByRole("link", { name: "View full-size image", exact: true })).toHaveAttribute("href", "/images/versus/01-leaderboard.png");
  } finally { release(); }
});
```

- [ ] **Step 3: Migrate existing homepage selectors without weakening behavior assertions.** Use these replacements only where the control is in the Editorial table:

| Previous name/assertion | Replacement |
| --- | --- |
| `Notes on Versus` | `View Versus screens` |
| `Notes on Salaread` | `Open Salaread prototype` |
| `Notes on KL Metro Typing` | `About KL Metro Typing` |
| `Next stop` | `Skip stop` |
| Six current table objects | Five current table objects |
| Visible table numbers/website wire cells | Stable assembly IDs/order, real content, and unchanged plan/teardown placement |

Keep X-Ray's separate Notes dialog actions unchanged; do not globally replace their names. In `tests/workshop.spec.ts`, limit its “each project opens” loop to an explicit map of the three homepage detail actions above. Generic tile/shelf details remain covered by the static table fixture. Website replay is covered through footer controls and X-Ray's existing website details.

Replace each `triggerReplayEntrance` helper in `tests/motion.spec.ts` and `tests/xray.spec.ts` with:

```ts
async function triggerReplayEntrance(page: Page) {
  await page.getByRole("contentinfo").getByRole("button", { name: "Replay entrance", exact: true }).click();
}
```

Replace the old homepage “This website Notes” portion of the footer test with assertions that the website entry button exists and footer replay/Enter X-Ray remain accessible. Keep the existing X-Ray website dialog replay assertions.

Delete the superseded three-draft disclosure tests from `tests/workshop.spec.ts` after confirming the new route, curation, and no-JS tests cover their replacement behavior. Remove the unused `notebookEntries` import from that suite. Replace its initial `tableFragment.quote` visibility assertion with `await expect(page.locator('[data-assemble="note:table-rule"]')).toHaveCount(0)` and remove an unused `tableFragment` import. Update photo-button names to `Read caption: Annapurna massif`. Keep About, profile links, media existence, contrast, mobile width, typo/backspace, train interruption, dialog exit retention, and focus restoration tests. Change thumbnail-name expectations to plain screen labels after removing numeric prefixes.

- [ ] **Step 4: Apply the typography cleanup to ordinary controls.** Edit existing CSS declarations in place, including mobile overrides. Switch scorecard tabs/team labels, Salaread controls/callouts, dialog controls/captions, ordinary statuses, footer metadata, and Metro action controls to DM Sans. Keep Newsreader for Notebook/reader; Space Grotesk for titles and article sections; mono for numeric scores/ranks/measurements, code, and the station-typing prompt where letter alignment is functional.

The final font assignments for the main affected controls are:

```css
.scorecard-tab, .scorecard-next, .scorecard-team, .scorecard-tag,
.salaread-pill, .metro-send-btn, .dialog-close, .dialog-live-link,
.dialog-replay-button, .dialog-status, .dialog-media-thumb,
.footer-meta p, .footer-xray-button, .footer-replay-button,
.masthead-note, .masthead-xray-enter, .masthead-xray-exit {
  font-family: var(--sans); letter-spacing: 0; text-transform: none;
}
.scorecard-score, .scorecard-rank-pos, .scorecard-rank-wl, .scorecard-rank-elo { font-family: var(--mono); }
```

Check the narrow-screen label-floor rules after removing unused selectors. Maintain readable contrast and the current 16 px touch-input floor. Do not convert every tiny label into a new decorative eyebrow.

- [ ] **Step 5: Run the full preview regression suite.**

```bash
WORKSHOP_NOTE_PREVIEW=1 npm test
npm run lint
npm run typecheck
npm run build
```

Expected: preview article journeys pass; all preserved regression behaviors pass; the production build still excludes unpublished notes. Any failing old assertion must be classified as a changed requirement or a real regression before it is modified. Do not blanket-update snapshots or delete motion tests to get green. Commit with `test: cover the complete v0.3 discovery and reading journey`.

## Task 11: Approve the Versus article and activate its public journey

**Files:** Modify `src/content/notes/versus.ts`; update measured figure dimensions/captions in that file. No new listing route or extra homepage notes.

- [ ] **Step 1: Resolve the editorial release input with Mirza.** Present the development reader and use the confirmed story sequence from the design spec. Obtain final prose approval, including one real engineering decision, its alternatives/constraint, and its observed outcome or current limitation. This is a content review, not a reopening of the layout direction. Do not infer an offline solution or algorithm from the mere existence of slow updates or Elo.

Work on Tasks 6–10 can finish while this input is pending. Keep `status: "draft"` and omit `publishedAt` until the article is approved. A successful infrastructure preview does not authorize publishing sample text.

- [ ] **Step 2: Put the approved narrative into the typed blocks.** Preserve `slug: "versus"`, the single canonical reference, and one-entry curation. Use only actual screenshots and measured intrinsic dimensions. Include the approved personal/engineering passages in the ordinary reading flow; no technical accordion or second essay. Review the renderer's final output at 390 and 1440 px with the real text.

- [ ] **Step 3: Publish atomically with truthful metadata.** Once approved copy is in the file, change:

```ts
status: "published",
```

Add `publishedAt` using the actual approval/publication date in Asia/Kuala_Lumpur, as a `YYYY-MM-DD` string. The registry then exposes both entry points in the same build. Do not predate it to the design-spec date. This is the single editorial activation; there is no separate array of manually duplicated article summaries.

- [ ] **Step 4: Verify public and preview behavior.** Stop the preview development server before running without its flag:

```bash
npm test
npm run build
```

Expected after publication: the same route/entry/return tests run and pass without the preview flag; production serves the complete article; unknown routes and `/notes` return 404. The “public draft unavailable” test is intentionally skipped once the note is published; the registry's explicit draft-visibility unit tests must still run and pass. Test a production `npm run start` session against the route as part of Task 12. Commit with `content: publish the approved Versus building story`.

## Task 12: Validate the finished surfaces and document the shipped system

**Files:** Modify `DESIGN.md`, `docs/creative-direction.md`; create `docs/superpowers/reviews/2026-12-11-v03-verification.md` as the execution evidence log. Use the actual execution date in that review filename if implementation occurs later.

- [ ] **Step 1: Inspect the complete homepage/article journey at 320, 390, 768, and 1440 px.** Capture representative local screenshots. Verify the hero and court art remain, B's phone/mat silhouette survives stacking, the website sheet is modest and stationary on hover, only one Notebook entry appears, and the article reads comfortably with actual copy. Check overflow, focus rings, selected-screen legibility, and the lower row's independent heights. Fix visual failures in their owning CSS/component before taking another set.

- [ ] **Step 2: Perform the interaction matrix.** Record observed results, browser/device, and evidence in the review file:

| Check | Required observation |
| --- | --- |
| Fine pointer | Shadow becomes words; no sheet lift or hover flicker; caption discovery works |
| Keyboard | Every focused target is visible; native links work; dialog/return focus restores; specimen arrow keys work |
| Real touch phone | Invitation visible before tap; one-tap entry; caption toggles; prototype actions/typing fit; no sticky hover dependency |
| Reduced motion | Immediate readable states, no unnecessary movement, usable enter/exit/return/restart |
| Gallery slow/failure | Frame and controls remain stable; failure describes missing screen; full-size link remains useful |
| Article origins | Versus and Notebook reach the same route, return to their source, retain selections/mode, skip entrance replay |
| Direct load/new tab | Warm reader, safe Notebook fallback, working home anchors |
| No JavaScript | Readable article, real links, stable images, usable homepage content |
| X-Ray | First specimen stationary, cycle opt-in, preserved manual selection/fallback/teardown |
| Metro | Error/skip/correct/completion/restart and interrupted train trip all work |
| Second browser | Homepage, article, native dialog, focus/return, and shadow states work outside Chromium |

Desktop touch emulation is useful but is not a substitute for a real-phone result. If hardware is unavailable, record that check as unverified and request that specific validation from Mirza; do not mark the release verified on emulation alone.

- [ ] **Step 3: Check production loading boundaries.** Run the built site on a free local port and inspect a fresh article load and a fresh Editorial homepage load in the browser network panel. Confirm neither loads the Three.js/canvas chunk merely to read or view the default table; X-Ray loads it on entry or its existing explicit warm-up affordance. Confirm article HTML contains the prose and links without hydration. Keep the current procedural/default specimen when adding a fixture project; custom art remains optional.

```bash
npm run build
npm run start -- --hostname 127.0.0.1 --port 3103
```

Expected: complete published article at `http://127.0.0.1:3103/notes/versus`, missing/index routes 404, default Editorial and independent reader. Stop this task-owned server after inspection. Deployment/publication to hosting is outside this local implementation plan.

- [ ] **Step 4: Synchronize existing design documentation in place.** Update DESIGN.md's Overview, Typography, Layout, Shapes, Buttons, Cards/Containers, Notebook, Project dialog, and Motion descriptions. Replace the old wireframe/numbered-footer/three-disclosure descriptions with the shipped system. Preserve tokens and unrelated component rules. Record these exact enduring decisions in `docs/creative-direction.md`:

```markdown
## v0.3: Depth and discoverability

The homepage remains Table → Notebook → About. Notebook is a section at /#notebook, with one curated Versus entry linked to /notes/versus. There is no notes listing page.

The lower row uses distinct silhouettes: Salaread's phone against a small sage mat, the compact blue Metro toy, and a modest lavender website sheet. The website sheet stays still as its shadow becomes “Show underneath.” Touch and keyboard expose the invitation without hover.

Space Grotesk carries titles, DM Sans carries ordinary UI, Newsreader carries writing, and IBM Plex Mono carries useful technical/numeric information. Decorative object numbers and repeated Notes footers are removed; stable assembly identities remain internal.

Reading returns to its originating artifact or Notebook context. X-Ray starts stationary with cycling requested explicitly. New projects retain default tile/specimen support and do not require an article.
```

Do not overwrite PRODUCT.md or regenerate the whole design system as an incidental cleanup.

- [ ] **Step 5: Run final checks once after the last relevant edits.**

```bash
npm run lint
npm run typecheck
npm test
npm run build
git diff --check
git status --short
```

Record actual results and any outstanding validation in the review file. Commit the documentation/evidence with `docs: record the v0.3 design system and verification`. Use `superpowers:verification-before-completion` before claiming success, then the appropriate finishing-branch workflow. Default any requested PR to draft; do not merge or deploy without authorization.

## Spec coverage and completion boundary

| Approved requirement | Tasks |
| --- | --- |
| Owner-first workshop identity, real art, no redesign | 1, 6, 7, 12 |
| One homepage, one Notebook entry, one canonical article, no listing | 2, 4, 6, 10, 11 |
| Personal story plus real engineering decisions | 2, 11 |
| Native routes, no-JS reader, independent loading | 3, 4, 10, 12 |
| Origin-aware return, focus, selections, X-Ray context | 3, 5, 7, 9, 10 |
| B's lower row and mobile Salaread outline | 6, 7, 12 |
| Stationary sheet/shadow invitation, touch/keyboard/reduced motion | 7, 10, 12 |
| Font roles and removal of generic numbered/footer anatomy | 4, 6, 8, 10, 12 |
| Artifact-specific next steps and full-size media | 6, 7, 9 |
| Caption, stable galleries, completion/restart, visible focus | 9, 10, 12 |
| Stationary X-Ray, opt-in cycling, preserved teardown | 7, 8, 10, 12 |
| Sustainable content/default tiles/specimens, no new backend/dependencies | 2, 4, 6, 12 |

Completion requires the approved public article, passing implementation checks, and candidly recorded device/browser results. If final article approval or real-phone validation is outstanding, the implementation may be reviewable but must be reported as awaiting that specific release input. No additional design decision is required to start execution.
