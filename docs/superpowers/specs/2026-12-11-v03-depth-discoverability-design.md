# v0.3 — Depth and discoverability

Date: 2026-12-11

Status: Written specification approved on 2026-12-11; ready for implementation planning.

Design approach: Impeccable `shape`, preserving the established workshop identity, with the Superpowers brainstorming workflow.

## Purpose and success

The workshop should let a visitor discover what Mirza makes, play with the work, and understand how he thinks when curiosity takes them deeper. It remains a personal place for making, reflecting, and collecting, for Mirza first and then friends and curious peers. Recruiter conversion does not drive its structure.

v0.3 makes the existing artifacts more distinct, makes their next steps discoverable, and delivers one complete reading journey. The representative journey is:

**Try Versus → become curious about its making → read its story → return to the same place on the table.**

Reading is optional. The homepage remains an experience led by artifacts; the article becomes a calm surface for understanding. Success means both experiences work independently and connect naturally.

This specification includes the remaining interaction and accessibility fixes from the portfolio evaluation. It refines v0.2 rather than replacing its visual world.

## Scope and continuity

Preserve the warm chalk paper, graphite, restrained vermilion, “Mirza.” identity, existing hero, real photography, Versus court and shuttle imagery, About facts, and useful entrance/teardown sequences. Keep project colors local to their artifacts. Simplified artwork in the exploration previews does not authorize removing production artwork.

The complete v0.3 scope is:

1. Give the lower row distinct object silhouettes using the selected B composition.
2. Add the selected “Shadow becomes words” entrance to the existing X-Ray mode.
3. Clean up generic typography, decorative numbering, and repeated component anatomy.
4. Add one curated Versus entry to the homepage Notebook and one complete article route.
5. Make each artifact's useful next action legible.
6. Fix gallery stability, hidden focus targets, Metro completion, caption discoverability, X-Ray autoplay, and return continuity.
7. Validate the result with keyboard, touch, reduced motion, and responsive layouts.

There is no new visual rebrand, notes listing page, project dossier system, second essay, CMS, backend, or expanded 3D feature set. Other draft notes remain saved without becoming homepage promises. A new project does not require a bespoke article or custom 3D specimen.

## Information architecture

| Surface | Location | Responsibility |
| --- | --- | --- |
| Homepage | `/` | One continuous Table → Notebook → About page |
| Notebook destination | `/#notebook` | Scroll to the writing section on that homepage |
| Versus article | `/notes/versus` | One canonical personal and engineering story |
| X-Ray | Existing homepage mode | An alternate view of the same workshop |

**There is no separate `/notes` index in v0.3.** The Notebook navigation item remains a homepage anchor, including when reached from an article. The homepage shows exactly one curated writing entry: Versus. Both its title and the Versus artifact's “Read how Versus grew” link resolve to `/notes/versus`.

Use real links for navigation. The article supports direct loading, bookmarking, copying its URL, opening in a new tab, and native browser Back. Reading does not require an entrance animation, a dialog, or the 3D engine.

### Journey and return behavior

From the Versus artifact, the visitor reads the article and sees “Back to Versus.” Returning restores the originating section, scroll position, and focus to the article link. From Notebook, the return says “Back to Notebook” and restores focus to that entry's title.

Preserve local artifact selections across the round trip: for example, the selected Salaread screen or Versus view must not reset merely because an article was opened. If an entry was reached from the shared Notebook in X-Ray, restore that mode and its context as well. A return must not force the visitor through the entrance or teardown again.

Use saved, site-owned origin context for the explicit return control; do not blindly call browser Back and risk leaving the site. When no origin is available, show a “Back to Notebook” link to `/#notebook`. Native browser Back continues to behave normally. Without JavaScript, the explicit link still reaches its named homepage section, even though exact scroll and focus restoration may be unavailable.

## Table composition: B, distinct outlines

Keep the established object order and desktop placement proportions: Versus and the photo form the first row; Salaread, Metro, and This website form the lower row. Retain the placement schema's spans: 7/5 in the first row and 4/5/3 in the lower row.

The lower row gains identity through silhouette, material, and content height. Do not force the three objects into equal-height rectangles, align all their controls to one footer baseline, or wrap each in an identical Notes treatment. Preserve readable grouping and a clear scan order.

### Salaread

Use the selected phone/device outline, with the screen protruding from a small sage backing. Title and honest project status sit on the surrounding canvas. Past / Present / Future controls stay visibly associated with the phone. Preserve this device silhouette in the mobile stack; do not replace it with a generic full-width card.

“Open prototype” opens a fuller, readable view of the currently selected screen, with concise context and a build note. This uses the existing screenshot/prototype presentation rather than implying a live application that is not available. Screen changes retain a stable media frame.

### Metro

Keep the compact blue playable panel and its rail identity. The miniature remains usable in place, with “Play full game” linking to the live game. Concise context remains available without imposing the same footer pattern as every other artifact.

### This website

Use a modest physical sheet in muted lavender, titled “This website,” with “Still rearranging.” as secondary copy. The sheet's drop shadow supplies the invitation to explore underneath. It must feel like an object among the others, without becoming the row's dominant call to action.

### Versus and the photograph

Versus retains its playable matches/rankings and recognizable court art. “Read how Versus grew” is its visible route into the story. Individual controls remain separate targets; do not make the entire interactive artifact a link containing other controls.

The Annapurna photograph keeps its existing print treatment. Add a visible “Read caption” cue so the caption can be found without guessing. Support hover, keyboard focus, and tap, with a disclosure control whose `aria-expanded` matches the visible state.

## Website entrance: Shadow becomes words

This is the selected interaction. The explored lifting/tilting sheet and the earlier oversized dark X-Ray invitation are not part of the direction.

| State | Required behavior |
| --- | --- |
| Rest, fine pointer | Stationary sheet with a soft offset shadow |
| Hover | Sheet stays still; shadow recedes and “Show underneath” appears in its projected space |
| Keyboard focus | Invitation becomes visible immediately, with a clear focus indicator |
| Touch/coarse pointer | Invitation is visible without hover; one tap enters X-Ray |
| Reduced motion | Invitation remains legible through an instant or gentle opacity change; no movement |
| Activation | Enter the existing X-Ray transition and first specimen sequence |
| Return | Restore Editorial context, scroll, and focus to This website |

Treat the sheet and shadow invitation as one native button with stable target bounds, including the reveal area. Avoid nested controls, hover flicker, double-tap requirements, long presses, and invisible focus stops. Give the button an accessible name such as “Show underneath: enter X-Ray for this website.”

Use a static shadow layer and text layer, crossfading with CSS opacity and, where needed, a small transform on those layers. The sheet itself does not move. Start from the explored 240 ms transition and existing `--ease-out` curve, `cubic-bezier(.23, 1, .32, 1)`. Do not animate layout, blur, or box-shadow every frame. No loop or new animation dependency is needed.

This enters the current workshop X-Ray mode, initially at Versus. It does not create a website-only specimen or a second inspection system. Existing header/footer mode controls remain available and receive the same focus and accessibility care.

## Typography and shared component anatomy

Retain the four installed font families, giving each a clear job:

| Family | Role |
| --- | --- |
| Space Grotesk | Artifact titles, interface headings, article section headings |
| DM Sans | Controls, descriptions, statuses, and ordinary metadata |
| Newsreader | Notebook heading and entry title, article title and sustained prose |
| IBM Plex Mono | Code, measurements, and useful numeric data such as scores or camera settings |

Remove decorative object numbers, numbered section labels, and tiny uppercase mono eyebrows that contribute no information. Remove the numbered “Table rule” strip. Preserve internal object IDs and placement data needed by animation; removing visible numbers does not remove those identities.

Remove the repeated ruled Notes/footer anatomy from project objects. Actions belong where their object makes them understandable. Keep dividers where they separate actual information, rather than banning rules altogether. Consistency comes from type roles, spacing, interaction feedback, and accessibility.

Use plain statuses such as “In progress.” Show dates only when they are factual. Keep the red-pencil accent restrained. Avoid replacing the workshop with a generic editorial newspaper template.

For the reader, start with a Newsreader title around 48 px on desktop and 37 px on small screens, Newsreader body around 20 px with 1.7 line height, and a maximum text measure around 65 characters. Use Space Grotesk section headings around 24 px. Tune responsive sizes to prevent overflow and preserve hierarchy; these values are starting measurements, not a reason to compromise reading. Verify actual computed font inheritance in paragraphs and controls.

## Notebook and article

### Homepage Notebook

Notebook follows Table in the same document, before About. Show one Versus entry with a title, concise summary, and quiet, truthful kind/date metadata. The title is a normal article link. Avoid numbered rows, a category rail, multiple preview cards, and a short disclosure that promises a longer essay but does not deliver it.

The existing draft records are retained as drafts. They do not automatically populate the homepage. Additional published writing will be a future curation decision, without requiring the page to be redesigned now.

### The Versus reader

The article combines a personal story about building for friends with enough engineering detail to explain decisions and trade-offs. It is a continuous reading experience: narrative, relevant images and captions, and technical passages in the flow. Do not hide the important engineering material behind mandatory accordions or turn the story into a stack of marketing case-study cards.

Reuse the site's identity and restrained header/footer. Give the reader a clear return near the start and an easy return at the end. Use semantic article structure, a single page title, orderly headings, descriptive links, appropriate image alternatives, and page metadata. Images reserve their space and can be inspected at a readable size.

The known story sequence is:

1. Recording games on a paper clipboard, followed by data entry.
2. Introducing Elo and a small script to show ranking changes.
3. Moving toward fairer pairings.
4. Using Cursor to build a prototype.
5. Trying it in real play and encountering poor internet and slow score updates.
6. Finding enjoyment in the ranking and rating-change visuals.

These facts establish the arc; preview prose is not approved final copy. Do not invent a pairing algorithm, offline solution, performance result, adoption metric, or claim that the observed limitations were solved.

The release requires a complete, approved article with at least one real engineering decision: the constraint, alternatives considered, chosen approach, and observed outcome or current limitation. This editorial input is the remaining release dependency. The design does not require writing the final essay during this specification task. Publish and curate the article and its homepage links together, so the public journey never lands on a stub or sample draft.

## Interaction quality and continuity

### Stable media

Reserve gallery space before images load and throughout switching. Support portrait and landscape material without collapsing the dialog or moving controls under the pointer. Fit screens legibly; allow a larger inspection view when the fitted image is too small. Loading or failed media retains its frame, provides useful feedback, and leaves close/navigation controls usable.

### Metro feedback and completion

Replace the ambiguous “Next stop” action with “Skip stop.” A correct full station name, matched case-insensitively, advances. Incorrect input gives immediate feedback without advancing. Skipping is explicit. At the final station, show “Route complete” and a deliberate “Start again” action; do not silently loop to the beginning. Keep typing feedback immediate and existing train motion interruptible, with reduced-motion support.

### X-Ray defaults and focus

X-Ray starts stationary at its first specimen. Automatic cycling is opt-in on desktop and touch. Preserve manual specimen selection, keyboard controls, and pause/cycle affordances. Entering the mode must not silently enable cycling.

Audit controls hidden during mode changes. A hidden control must either be unavailable to focus or reveal itself visibly when focused. No tab stop may strand the visitor on an invisible element. Preserve existing dialog focus restoration and restore the originating control after mode exit.

## Implementation boundaries

Keep the existing Next.js App Router, React, TypeScript, Tailwind, self-hosted fonts, GSAP entrance/teardown, and dynamically loaded Three.js approach. Do not add a CMS, animation library, framework upgrade, or unrelated repository refactor. Read the installed Next.js guides before application changes, as required by AGENTS.md.

Use a generic `/notes/[slug]` route backed by repository-owned note metadata and body content. Unknown or unpublished slugs return 404. Separate long-form notes from the short project context used in dialogs. Both Versus entry points reference one canonical note identity, avoiding duplicate copies or divergent URLs.

A small typed note model can support paragraphs, headings, figures, and technical passages without a new publishing pipeline. Keep homepage curation explicit and limited to Versus. Adding a future article should primarily add content and metadata; choosing to feature it is a separate curation action.

The reader is server-rendered meaningful HTML, with a lightweight shared site frame. It must not import the interactive worktable or Three.js to display prose. Use a small client boundary for origin/context restoration. Native links and the article remain useful without JavaScript. Keep the default homepage Editorial regardless of OS theme, and avoid adding X-Ray weight to its initial load.

Refine the shared project frame so it no longer forces numbered toplines and identical Notes footers. Preserve data-backed ordering and stable assembly IDs. Update placement measurements for the actual silhouettes so entrance and teardown use real geometry. Keep fallback project tiles and procedural X-Ray specimens available for future content.

Relevant existing boundaries are `src/content/workshop.ts`, `src/components/worktable/project-object.tsx`, `table-plan.ts`, `worktable.tsx`, `project-dialog.tsx`, `src/components/notebook.tsx`, and the X-Ray workshop shell/stage. Keep improvements limited to the responsibilities affected by this scope. Synchronize the affected DESIGN.md guidance and surface briefs when the implementation lands; do not replace the broader product foundations.

## Acceptance and verification

The implementation is ready for review when the following observable conditions hold:

| Area | Acceptance |
| --- | --- |
| Composition | Selected B silhouettes remain distinct at desktop and in the mobile stack; original artwork and photograph remain |
| Typography | Defined font roles are visible; decorative numbering, Table rule, and repeated Notes footers are removed |
| Website entrance | Shadow becomes words works with pointer, visible keyboard focus, one-tap touch, and reduced motion; sheet stays still |
| Notebook | One Versus entry on `/`; Notebook navigation reaches `/#notebook`; no separate listing page |
| Article | Both entry points reach `/notes/versus`; complete approved story, readable direct load, correct metadata, unpublished/unknown slugs 404 |
| Return | Explicit and browser returns preserve the relevant section/context; focus restored for in-site origin; safe direct-load fallback |
| Project actions | Versus story, selected Salaread screen, Metro full game, and photo caption are discoverable and usable |
| Gallery | Loading, failure, and switching do not collapse the frame or displace controls; screenshots are inspectable |
| Metro | Correct/error/skip behavior is clear; completion and explicit restart replace silent looping |
| X-Ray | Stationary by default, cycling opt-in, usable selection and exit, no invisible tab stops |
| Accessibility | Semantic navigation/article, visible focus, no nested targets or keyboard traps, meaningful labels and alternatives |
| Responsive | Review at 320, 390, 768, and 1440 px, with readable content and no unintended horizontal overflow |
| Resilience | Article and navigation remain useful without JavaScript; reduced-motion flows remain understandable |

Run the repository's lint, typecheck, build, and relevant Playwright suites during implementation. Extend coverage for the two article origins, direct load/fallback, return continuity, curated publication, shadow entrance, Metro completion, and gallery stability. Preserve existing motion, specimen, and teardown regression coverage.

The existing automated browser configuration is desktop Chromium; it does not prove phone behavior. Also inspect real touch hardware, keyboard navigation, reduced motion, and a second browser. These are implementation acceptance checks, not completed findings from the visual prototypes.

## Decision closure and references

There are no unresolved structural or interaction-design decisions in the depth/discoverability pillar. The remaining editorial dependency is the final approved Versus story and evidence for its engineering decisions. Responsive tuning and interaction verification are implementation work within the direction above.

The approved visual references are the companion's `versus-reading-journey.html` and the **Shadow becomes words** option in `workbench-shadow-entrance.html`, stored in the thread's visualization directory:

`/Users/mirzahaikarl/.codex/visualizations/2026/12/10/01a25f45-3f41-7560-9d97-3487bde701a6/`

They illustrate composition and journey, with sample copy and simplified interaction/artwork. This specification governs production behavior. The earlier four-entry Notebook study, separate listing interpretation, lifting-sheet variation, and oversized/overly quiet X-Ray alternatives are superseded.

Next step after written-spec review: write the implementation plan. Application implementation has not started as part of this design-lock task.
