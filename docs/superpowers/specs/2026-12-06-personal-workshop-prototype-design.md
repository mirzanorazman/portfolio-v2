# Personal workshop: first creative prototype

Date: 2026-12-06

Status: Visual direction, interaction scope and written specification approved by the user in chat on 2026-12-06.

## Purpose

Create an exploratory, high-fidelity personal website that encourages making, noticing and documenting. The experience should feel like an invitation into a considered workshop: a visual table followed by a quieter notebook. Its contents can be small or unfinished.

The first prototype is a browser experience for evaluating composition, character and motion. It is not a conventional developer portfolio or a finished publishing platform.

Editorial principles:

- Small things are worth documenting.
- Unfinished is acceptable.
- Document rather than perform.
- Not everything needs to become something bigger.
- Personal does not necessarily mean private.
- The website itself is a work in progress.

## Context and decisions

The project directory was empty when explored, with no application, dependencies or Git history to preserve. Initialize a local Git repository to record this specification and subsequent work.

The source conversation, “Website Direction Guide,” established the table-and-notebook metaphor, actual project subjects, editorial bento direction and motion vocabulary. Its attached screenshot was recovered and visually inspected. Borrow its tactile canvas, restrained drafting patterns, muted surfaces and typography contrast, without copying its composition. MATA at https://mata.ngo is the user's motion reference for an entrance and SVG stroke drawing; its live animation was not inspected frame by frame. The truncated https://mata.ng address is not the intended reference.

The user chose a mixed arrangement of projects, photography and fragments as the first impression. They approved the editorial worktable composition and subsequently approved the motion and interaction scope described below.

Three approaches were considered:

| Approach | Strength | Trade-off |
| --- | --- | --- |
| Editorial worktable, selected | Asymmetric tiles, expressive typography and substantial photography | Proportions must avoid a dashboard appearance |
| Drafting sheet | Precise grids, diagrams and annotations | Can overemphasize engineering |
| Loose collection | Offset objects and playful movement | Can become cluttered, especially on mobile |

The selected direction incorporates selective drafting details and a little looseness within an orderly editorial composition.

## Page structure and composition

Build one responsive homepage at `/` with navigation anchors: Table, Notebook and About.

The opening has a small nameplate and a modest introduction, initially: “A little space for things I make, notice, and figure out.” Use “The workshop” as a provisional nameplate until the user supplies preferred public naming. The worktable begins within the first desktop viewport; an oversized hero must not push it below the fold.

The table contains six objects, with distinct treatments and unequal sizes:

| Object | Treatment | Content |
| --- | --- | --- |
| Versus | Wide graphic tile with a badminton-court illustration | “Made for friends.” A badminton league application used by the user's group; a lesson in the need for software design alongside fast AI-assisted implementation |
| Photography | Substantial image area beside Versus | A visual fragment with a caption, given comparable visual presence to software |
| Salaread | Muted sage surface with an interface study | “Taking shape.” An ongoing personal finance application, formerly FinPulse, developed more deliberately with product planning and issue tracking |
| KL Metro Typing | Horizontal rail diagram with a small train | A weekend typing toy inspired by the Klang Valley rail network |
| Loose fragment | Short text directly on the canvas | A small editorial thought, such as “Small things are worth documenting.” |
| This website | Compact drafting sketch | “An ongoing experiment.” The site itself is an object on the table |

Versus and photography share the prominent first grouping. The remaining objects vary in size and density, avoiding six identical cards. Exact grid spans and spacing are implementation choices to assess visually, not separate features requiring approval.

The notebook follows with generous whitespace and three ruled editorial rows. Each has a type annotation, expressive serif title and short excerpt. Use these subjects from the source conversation:

1. Three projects, three ways of building with AI.
2. On the enjoyment of putting things together: LEGO and software engineering.
3. Making room for unfinished things.

About appears further down with a modest introduction and provision for professional links. Professional information is accessible but does not dominate the homepage. No fabricated employment history, contact information or external destinations.

## Visual language

- Warm chalk paper canvas, charcoal ink and a distinctive vermilion accent.
- Muted sage, powder blue and lavender surfaces, assigned selectively to objects.
- Expressive serif headings, plain sans-serif body text and monospace technical annotations.
- Fine borders, mostly square or subtly softened corners, generous whitespace.
- Faint grain and graph-paper patterns in selected areas; textures must not reduce legibility.
- Small functional details such as object numbers, honest status labels and drafting marks.

Choose and tune exact font families, color values and dimensions during visual implementation. Keep comfortable contrast and a clear hierarchy. Avoid excessive rounded cards, glassmorphism, gradient-heavy backgrounds, skill meters and generic portfolio calls to action. Do not render wooden desks or realistic notebooks.

## Motion and interactions

Use the vocabulary draw, assemble, unfold and play.

### Entrance

An original SVG of offset frames draws itself, then resolves into the arrangement of the table. Coordinate the stroke drawing and table reveal in roughly 1.5 seconds. The full sequence plays once per browser session. A small replay control allows deliberate rewatching.

Provide a visible, keyboard-accessible skip button. Skipping or interacting with navigation immediately resolves the entrance and exposes the stable page. The entrance is presentation, not a network loading screen: do not wait for assets or impose an artificial loading delay. Keep content mounted and available immediately, and do not leave it hidden if animation setup fails. Do not trap focus in the introduction.

With reduced motion enabled, show the finished composition immediately. Replay also respects this preference. If session storage is unavailable, use an in-memory fallback; storage failure must not block access.

### Table

Project tiles for Versus, Salaread, KL Metro Typing and This website open a shared compact detail panel with a title, short description, status and a making note. Keep copy grounded in the supplied facts. The loose fragment is static.

Use an accessible dialog for the detail panel: named heading, close button, managed initial focus, focus containment while open, Escape to dismiss, background made inert and focus restored to its trigger on close. On mobile, constrain the panel to the viewport with internal scrolling as needed. No project routes or full case studies in this prototype.

Photography exposes its caption on hover, keyboard focus or tap. A tap toggles the caption in place; this object does not need a full gallery. Make its control and state accessible without relying on hover alone.

KL Metro Typing has a separate “Send a train” button that moves a small train along the rail illustration. Keep it separate from the tile's detail trigger, with no nested interactive elements. Rapid activation restarts a single animation rather than stacking timelines. Reduced motion updates to the destination immediately. This is a miniature interaction, not an embedded typing game.

Tile emphasis and annotations respond to keyboard focus as well as pointer hover. Do not introduce dragging or scroll hijacking.

### Notebook

Each row expands and collapses a short draft preview using an accessible disclosure control with an announced expanded state. Keep the preview explicitly labelled as draft or sample content. Do not imply that a complete article exists. Underlines or annotations can draw on reveal, with no animation dependency for reading.

## Content and asset rules

Use a small local, typed content module for table objects and notebook previews. Separate content from layout so adding a fragment later does not require rewriting components.

No actual photographs, project screenshots, public name or professional URLs were supplied in this workspace. Use clearly labelled, visually considered placeholders for photography and interface studies. Original SVG illustrations may represent project concepts, but must not be presented as actual product screenshots. Do not substitute stock imagery and imply it was taken by the user.

Keep preview excerpts short and understated. Do not invent detailed personal experiences, usage statistics, project milestones, dates or testimonials. Hide unavailable external links rather than linking to `#` or invented destinations. Images need appropriate alternative text and a fallback surface if loading fails.

## Responsive behavior and accessibility

On wide screens use the asymmetric editorial grid, keeping both projects and photography prominent. On mobile establish a deliberate single-column reading order: introduction, Versus, photography, Salaread, KL Metro Typing, fragment, This website, notebook, About. Small objects may pair only where text and targets remain comfortable.

Use semantic landmarks, logical headings, a skip-to-content link and visible focus styles. Keep text readable at narrow widths and zoom, avoid horizontal overflow, preserve touch-sized controls, and never depend on color or motion alone to convey state. Navigation remains available without an elaborate mobile menu.

## Technical structure and data flow

Use Next.js App Router, TypeScript, Tailwind CSS, CSS Grid and native SVG. Use GSAP for the coordinated entrance, with CSS for simple emphasis and transitions. Do not add another animation framework.

Keep the static page server-rendered where practical. Local content feeds the page sections; small client components own transient interaction state. No backend, database, authentication, custom CMS or network content fetching. MDX can be considered in a later content phase; it is unnecessary for these previews.

Suggested component boundaries:

| Unit | Responsibility and interface | Dependencies |
| --- | --- | --- |
| Page shell | Landmarks, anchor navigation, introduction, section composition and About | Static content and section components |
| Worktable | Grid composition from typed objects; emits selected project identity | Content records and object renderers |
| Object renderers | Distinct visual treatment for project, photo, toy and fragment | Record data; local interaction where necessary |
| Project detail panel | Renders selected project; exposes dismissal | Selected record and selection state |
| Notebook | Renders three preview disclosures | Notebook records |
| Entrance | Session-aware draw and assembly timeline, skip and replay | GSAP, SVG and scoped references to reveal targets |

Shared selection state belongs at the smallest common client boundary for table and panel. Photo caption and notebook disclosures remain local. Animation code must clean up listeners and timelines on unmount and tolerate repeated development mounts. Entrance code must not own or rewrite content records.

## Verification and acceptance

Before claiming the prototype is ready, run the production build and configured lint/type checks. Verify in a browser at desktop and narrow mobile widths; inspect hierarchy, spacing, overflow, placeholders and whether the worktable appears early enough.

Exercise the meaningful state transitions: project open/close and focus restoration, photo caption by pointer/keyboard/touch, notebook expansion, train activation, entrance skip/replay and session repeat visit. Verify reduced motion and the stable page without animation initialization. Use focused automated interaction checks where they add confidence; do not build a large testing platform for the prototype.

Acceptance means:

- The first impression combines projects, photography and a fragment rather than presenting software credentials.
- The table has varied editorial composition and the notebook has a recognizably quieter pace.
- The signature drawing and assembly feel coordinated, brief and skippable.
- Every visible control performs its stated action, with usable keyboard and touch behavior.
- Unknown assets and prose are honestly identified; no invented personal claims or broken placeholder links.
- Desktop and mobile are both considered, and reduced motion gives immediate access.
- Local content and focused components make future additions straightforward.

## Out of scope

Full project pages, complete essays, a photography archive, an actual typing game, draggable objects, elaborate filtering, shared-element route transitions, analytics, publishing infrastructure and deployment. This phase ends with a locally reviewable prototype and documented implementation assumptions.

## Review record

Inline self-review completed for placeholders, internal consistency, scope and ambiguity. Intentional prototype content is distinguished from missing specification requirements. The user reviewed and approved the written specification. Proceed to the writing-plans workflow and implementation.
