# The workshop

A creative personal website prototype: a mixed worktable of projects, a photographic illustration study, a loose thought, and a quieter notebook. Built with Next.js App Router, TypeScript, Tailwind, native SVG and GSAP.

## Run locally

Use Node 24; `.nvmrc` pins the verified runtime to 24.14.0. Run these commands from the directory containing `package.json`:

```bash
nvm use
npm ci
npm run dev
```

Open [the local website](http://localhost:3000). The full entrance plays once per browser session. Use **Replay entrance** in the footer to watch it again. **Skip entrance**, Tab, Escape, or interacting with page controls resolves the sequence immediately. Reduced motion always presents the finished page.

For a production preview:

```bash
npm run build
npm start
```

Development and production builds use Next.js's supported Webpack mode. Turbopack's internal process/port requirements were restricted in the original authoring environment. Node 24 also supports the current Tailwind dependency chain without transitive overrides.

## What is interactive

- Four project objects open a shared native modal with project context and making notes. Escape or Close dismisses it and restores focus.
- The photo study reveals a caption on hover, keyboard focus or tap. Its text is also associated with the control for screen readers.
- **Send a train** sends a small train along the rail diagram. Repeated sends restart one trip; reduced motion snaps it to its destination.
- Three notebook rows open short draft previews with native keyboard-accessible disclosures.
- The SVG entrance draws a miniature layout, then dissolves into the table. Page content remains server-rendered and available without JavaScript.

## Edit the content

`src/content/workshop.ts` contains the typed project records and notebook entries. Change titles, labels, statuses, summaries, making notes and excerpts there.

The first prototype deliberately uses these stand-ins:

- **The workshop** is a provisional public nameplate.
- `public/images/photo-study.svg` is an original architecture illustration, clearly labelled as a photo placeholder. It is not presented as the owner's photograph. Replace it with supplied photography and update the alternative text/caption in `photo-fragment.tsx`.
- Badminton, finance-interface and website graphics are original SVG studies, rather than actual application screenshots.
- Notebook entries are labelled **Draft preview** and contain short representative excerpts, not full articles.
- Professional/contact links are omitted until real destinations are supplied.

The photography frame retains its size and a readable placeholder if its image cannot load.

## Structure

`src/app/page.tsx` composes the server-rendered introduction, Table, Notebook and About. `src/components/worktable/` contains the table, original project artwork, native dialog, caption and train interaction. `src/components/notebook.tsx` renders the native reading disclosures. `src/components/entrance.tsx` owns the session-aware GSAP timeline and cleans up its listeners/styles independently of the content.

`src/app/globals.css` contains the paper/ink palette, typography, object treatments and responsive layouts. Newsreader and DM Sans are served locally through Fontsource packages; builds do not fetch fonts from Google.

There is no backend, authentication, database, CMS or publishing/deployment setup in this prototype.

## Verify

```bash
npm run lint
npm run typecheck
npx playwright install chromium
npm test
npm run build
git diff --check
```

The Playwright suite exercises real browser behavior: native modal focus, touch captions, train cancellation, notebook disclosures, first-session/replayed/skipped entrances, blocked storage, motion preference changes, missing imagery and JavaScript-disabled content. Browser coverage currently targets Chromium, with touch behavior emulated.

To run the same suite against an already running production server on another port:

```bash
npm start -- --hostname 127.0.0.1 --port 3002
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3002 npm test
```

The second command runs in another terminal. Supplying `PLAYWRIGHT_BASE_URL` prevents the test runner from starting a development server.

The approved direction and implementation plan are in `docs/superpowers/specs/` and `docs/superpowers/plans/`. No site has been published.
