---
name: Mirza — Workbench & notes
description: A personal workbench on warm chalk paper, with an X-Ray lens that shows how each thing was put together.
colors:
  chalk-paper: "#f3f0e7"
  graphite-ink: "#292b26"
  weathered-graphite: "#65685f"
  pencil-rule: "#cccbbf"
  drafting-vermilion: "#c64c31"
  sage-sheet: "#dce3d1"
  sheet-sage-ink: "#4b5642"
  sheet-sage-deep: "#3d4835"
  rail-blue-sheet: "#dce6ed"
  sheet-blue-ink: "#445762"
  sheet-blue-deep: "#203f50"
  sheet-blue-stage: "#eef4f7"
  sheet-blue-action: "#2d4c5d"
  lavender-sheet: "#e6dfeb"
  sheet-lavender-ink: "#5c5163"
  sheet-lavender-muted: "#6b5d76"
  sheet-lavender-cell: "#ebe3f0"
  court-brick: "#bd452e"
  sheet-brick-ink: "#fff7e8"
  print-white: "#faf8ef"
  bench-slate: "#22231e"
  bench-slate-soft: "#b7b5a8"
  bench-slate-muted: "#a7a598"
  bench-slate-win: "#ffba9f"
  bench-slate-live: "#ff8561"
  bench-slate-up: "#7cd48e"
  bench-slate-down: "#ff8e72"
  status-moss: "#84906e"
  kj-line-red: "#d93855"
  kj-line-red-text: "#b82442"
  error-red: "#b8332a"
  dialog-stage: "#14171a"
  obsidian: "#0b0c0e"
  xray-backdrop: "#0d0f12"
  xray-panel: "rgba(11, 12, 14, 0.88)"
  bone: "#ecece6"
  xray-prose: "rgba(236, 236, 230, 0.88)"
  xray-secondary: "#b4bcc5"
  xray-index: "#a8b1bc"
  xray-steel: "#97a0aa"
  xray-hairline: "rgba(208, 218, 232, 0.14)"
  xray-hairline-strong: "rgba(208, 218, 232, 0.24)"
  xray-vermilion: "#e06d53"
  specimen-versus: "#ff6b4a"
  specimen-salaread: "#a9c48d"
  specimen-metro: "#86b6f0"
  specimen-website: "#cbb7e0"
  specimen-default: "#e2d9c8"
typography:
  display:
    fontFamily: "Space Grotesk Variable, DM Sans Variable, sans-serif"
    fontSize: "clamp(38px, 4.4vw, 60px)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  object-title:
    fontFamily: "Space Grotesk Variable, DM Sans Variable, sans-serif"
    fontSize: "clamp(50px, 4.8vw, 72px)"
    fontWeight: 700
    lineHeight: 0.94
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Space Grotesk Variable, DM Sans Variable, sans-serif"
    fontSize: "clamp(30px, 3vw, 40px)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Space Grotesk Variable, DM Sans Variable, sans-serif"
    fontSize: "32px"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  title-compact:
    fontFamily: "Space Grotesk Variable, DM Sans Variable, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  title-photo:
    fontFamily: "Space Grotesk Variable, DM Sans Variable, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  section:
    fontFamily: "Space Grotesk Variable, DM Sans Variable, sans-serif"
    fontSize: "23px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  notebook-title:
    fontFamily: "Newsreader Variable, Georgia, serif"
    fontSize: "33px"
    fontWeight: 420
    lineHeight: 1.2
    letterSpacing: "-0.018em"
  note-italic:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.005em"
  body:
    fontFamily: "DM Sans Variable, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.8
  body-compact:
    fontFamily: "DM Sans Variable, Arial, sans-serif"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.5
  footer:
    fontFamily: "DM Sans Variable, Arial, sans-serif"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "10px"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0.06em"
  label-mobile:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0.06em"
  wordmark:
    fontFamily: "Space Grotesk Variable, DM Sans Variable, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.04em"
rounded:
  hairline: "2px"
  object: "3px"
  field: "4px"
  device: "12px"
  dot: "50%"
spacing:
  xs: "6px"
  sm: "12px"
  md: "20px"
  lg: "26px"
  xl: "48px"
  section: "92px"
components:
  button-notes:
    backgroundColor: "transparent"
    textColor: "inherit"
    typography: "{typography.label}"
    rounded: "{rounded.hairline}"
    padding: "0 8px"
    height: "36px"
  button-solid:
    backgroundColor: "{colors.graphite-ink}"
    textColor: "{colors.chalk-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.object}"
    padding: "0 12px"
    height: "36px"
  button-solid-hover:
    backgroundColor: "{colors.drafting-vermilion}"
    textColor: "{colors.chalk-paper}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.graphite-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.hairline}"
    padding: "0 12px"
    height: "44px"
  button-outline-hover:
    textColor: "{colors.drafting-vermilion}"
  segment-pill:
    backgroundColor: "transparent"
    typography: "{typography.label}"
    rounded: "{rounded.hairline}"
    padding: "0 7px"
  segment-pill-selected:
    backgroundColor: "{colors.bench-slate}"
    textColor: "{colors.chalk-paper}"
  input-field:
    backgroundColor: "#ffffff"
    textColor: "{colors.graphite-ink}"
    rounded: "{rounded.object}"
    padding: "6px 10px"
    height: "36px"
  project-object:
    rounded: "{rounded.object}"
    padding: "20px 24px 14px"
  project-dialog:
    backgroundColor: "{colors.chalk-paper}"
    textColor: "{colors.graphite-ink}"
    rounded: "{rounded.field}"
    padding: "26px 30px 32px"
    width: "min(640px, calc(100% - 32px))"
  xray-panel:
    backgroundColor: "{colors.xray-panel}"
    textColor: "{colors.bone}"
    rounded: "{rounded.object}"
    padding: "20px 22px"
---

# Design System: Mirza — Workbench & notes

## Overview

**Creative North Star: "The Open Workbench"**

This is a real person's bench, caught mid-project. The surface is warm chalk paper with a faint grain. On it sit real artifacts: a live scorecard, a real photograph laid at an angle (Annapurna massif), Salaread's phone protruding from a small sage mat, a compact blue KL Metro typing toy, and a lavender "This website" sheet that draws the table itself as a live map, lighting whichever object you point at. Each object keeps its own colour, silhouette, and artifact-specific next steps. What ties them together is the table: an asymmetric 12-column grid, hairline rules, and quiet typography where every font has a clear job. The content can be messy; the bench is kept in order.

Two lenses show the same bench. **Editorial** is the default: chalk paper, graphite ink and one drafting-vermilion accent, calm and readable. **X-Ray** flips the bench over, not into a different site. Obsidian ground, bone text, steel hairlines and a single particle specimen stage show one project at a time with its making notes, starting stationary on arrival with opt-in cycling. X-Ray inverts the palette but keeps the same voice and identity. It never becomes a generic dark theme.

Type sets the pace. Space Grotesk carries titles, DM Sans carries ordinary UI and body copy, IBM Plex Mono carries useful technical/numeric information (scores, rankings, station codes, camera markings, code blocks, and italic drafting annotations), and Newsreader serif carries written reflection in the Notebook and standalone `/notes/[slug]` articles. When the serif shows up, the reader is meant to slow down.

**Key Characteristics:**
- Warm chalk paper with a fixed grain layer (12% Editorial, 7% X-Ray).
- An asymmetric 12-column bento of distinct objects with independent heights, never uniform cards.
- One accent, drafting vermilion, used like a red pencil: the wordmark dot, the hand-drawn mark under "tinkering", underlines, focus rings, drafting strokes.
- Space Grotesk for titles, DM Sans for UI, IBM Plex Mono for useful technical/numeric data, Newsreader for writing.
- Flat paper surfaces; only physical objects cast shadows.
- Motion that draws, assembles and unfolds, always with strong ease-out curves.

## Colors

A muted, warm-paper palette with one red-pencil accent. Each project keeps its own pastel "sheet" and sheet-tinted inks so objects read as different things on the same table.

### Primary
- **Drafting Vermilion** (#c64c31): The red pencil. Used for the wordmark's full stop, the hand-drawn red-pencil mark drawn under "tinkering" in the hero headline, nav and notebook underlines that draw in, focus outlines (2px, offset 5px), the open-notebook "+", and the drafting strokes in the entrance. Never fills a large area on the Editorial page.
- **X-Ray Vermilion** (#e06d53): The same pencil lifted for the dark ground. It drives focus, selection, making-note labels and the cycle progress bar in X-Ray.

### Secondary
- **Court Brick** (#bd452e): The Versus object's own surface. A project identity, not a system accent. Text on it uses **Sheet Brick Ink** (#fff7e8, 4.86:1 contrast).
- **KJ Line Red** (#d93855) and **KJ Line Red Text** (#b82442): The Kelana Jaya line colour, used only inside the KL Metro Typing object. `#d93855` paints the rail graphic, while the darkened `#b82442` drives the KJ line pill and the next-character highlight (≥5.5:1 contrast). The rail's station labels are HTML, not SVG text, at 10px (11px on phones) in **Sheet Blue Ink** (#445762), and switch to station codes ("KJ15") when the rail is too narrow for names.
- **Error Red** (#b8332a): Typing errors inside KL Metro Typing — wrong character ink on a 14% red wash and bold error status.

### Tertiary
- **Sage Sheet** (#dce3d1) with **Sheet Sage Ink** (#4b5642) and **Sheet Sage Deep** (#3d4835): Pastel sheet and darkened sage inks for Salaread.
- **Rail Blue Sheet** (#dce6ed) with **Sheet Blue Ink** (#445762), **Sheet Blue Deep** (#203f50), **Sheet Blue Stage** (#eef4f7) and **Sheet Blue Action** (#2d4c5d): Pastel sheet, darkened slate-blue inks, typing stage ground and "Next stop" action fill for KL Metro Typing.
- **Lavender Sheet** (#e6dfeb) with **Sheet Lavender Ink** (#5c5163) and **Sheet Lavender Muted** (#6b5d76): Pastel sheet and darkened lavender inks for the "This website" sheet and its table map (cell #ebe3f0, self #d6cae0, rule #8a7b94). The sheet itself is flat lavender: no drafting-grid texture, because the map's own cells are the grid.
- **Specimen accents** (Versus #ff6b4a, Salaread #a9c48d, Metro #86b6f0, Website #cbb7e0, default #e2d9c8): In X-Ray, each specimen stays cool monochrome at rest and warms into its own accent only inside the cursor's reveal window. A project with no accent gets the default warm bone.

### Neutral
- **Chalk Paper** (#f3f0e7): The page ground and the dialog surface.
- **Graphite Ink** (#292b26): All primary text (including the entire hero H1) and solid buttons. Object borders use it at 12% (#292b2620).
- **Weathered Graphite** (#65685f): Secondary copy, labels, indices and captions.
- **Pencil Rule** (#cccbbf): Every hairline: masthead and section rules, notebook dividers, outline buttons.
- **Print White** (#faf8ef): The photo print's border and caption card.
- **Bench Slate** (#22231e) and its laid-object inks — **Bench Slate Soft** (#b7b5a8), **Bench Slate Muted** (#a7a598), **Bench Slate Win** (#ffba9f), **Bench Slate Live** (#ff8561), **Bench Slate Up** (#7cd48e), **Bench Slate Down** (#ff8e72): Dark objects laid on the table (the Versus scorecard, dev callouts, selected segment pills) and their high-contrast score/rank semantics.
- **Dialog Stage** (#14171a): Dark media stage behind screenshots inside the Notes dialog.
- **Status Moss** (#84906e): The small "still working" dot in the masthead.
- **Obsidian** (#0b0c0e), **X-Ray Backdrop** (#0d0f12), **X-Ray Panel** (rgba(11, 12, 14, 0.88)), **Bone** (#ecece6), **X-Ray Prose** (rgba(236, 236, 230, 0.88)), **X-Ray Secondary** (#b4bcc5), **X-Ray Index** (#a8b1bc), **X-Ray Steel** (#97a0aa), **X-Ray Hairline** (rgba(208, 218, 232, 0.14)) and **X-Ray Hairline Strong** (rgba(208, 218, 232, 0.24)): X-Ray's paper, backdrop, panel, inks and rules. Core surfaces swap in by redefining the same `--paper / --ink / --muted / --line / --accent` variables under `html[data-mode="xray"]`.

### Named Rules
**The Red Pencil Rule.** Drafting vermilion marks things; it does not fill them. It appears as strokes, dots, underlines, outlines and the hand-drawn mark beneath the intro headline. A filled vermilion area is allowed only as a hover state on one small control.

**The Same Variables Rule.** Editorial and X-Ray share one set of custom properties (`--paper`, `--ink`, `--muted`, `--line`, `--accent`). New components read those variables, so they work in both lenses without a second stylesheet.

**The Project Owns Its Sheet Rule.** A project's colour lives inside its object. It never leaks into the shared chrome (masthead, section headings, notebook, footer).

## Typography

**Display Font:** Space Grotesk Variable (with DM Sans Variable, sans-serif)
**Body Font:** DM Sans Variable (with Arial, sans-serif)
**Label/Mono Font:** IBM Plex Mono 400/500/600 and 400 italic (with ui-monospace)
**Reflective Serif:** Newsreader Variable, roman (with Georgia)

All four families are self-hosted through Fontsource and never fetched from Google.

**Character:** A tight, slightly technical grotesk for titles and headings, a plain-spoken sans for ordinary UI and body copy, mono reserved for useful technical/numeric information and drafting callouts, and a literary serif saved for writing in the Notebook and `/notes/[slug]` reader.

### Hierarchy
- **Display** (600, clamp(38px, 4.4vw, 60px), 1.04, −0.04em, max 17ch, `text-wrap: balance`): The single intro line ("Things I build, shoot, and keep tinkering with."), set entirely in graphite ink with a hand-drawn red-pencil mark (`--accent`) drawn beneath "tinkering" during the entrance. On fine-pointer hover, subtle dotted cues on "build" and "shoot" yield to small `aria-hidden` hover objects: a cut-paper dark slate code slip above "build", a drafting-pencil GR camera with shutter flash above "shoot", and a cut-paper isometric 2×2 LEGO brick clicking onto a slate base plate below "tinkering". No intro kicker sits above it.
- **Object title** (700, clamp(50px, 4.8vw, 72px), 0.94, −0.04em): The lead object on the table (Versus) only. Other objects use Title or Title compact.
- **Headline** (600, clamp(30px, 3vw, 40px), 1.08, −0.04em): About heading (`text-wrap: balance`), X-Ray making-of title (clamp(28px, 3vw, 38px)), dialog title (38px).
- **Title** (600, 32px, 1.04, −0.035em): Secondary project objects (Salaread, KL Metro Typing).
- **Title compact** (600, 27px, 1.12, −0.035em): Slim project objects (This website).
- **Title photo** (600, 22px, 1.1, −0.03em): The photo print caption title and shelf objects.
- **Section** (600, 23px, 1.1, −0.03em): Table-side section headings ("On the table.", "Also on the bench.") with a hairline rule and no section eyebrows or indices. The Notebook heading uses the serif instead (450, 31px).
- **Notebook title** (Newsreader 420, clamp(27px, 3vw, 33px), 1.2, −0.018em): The single curated Notebook entry title linking to `/notes/versus`.
- **Article reader** (Newsreader 450 H1 `clamp(37px, 4vw, 48px)/1.08`, Newsreader 400 body `20px/1.7` at `max-width: 65ch`, Space Grotesk 600 `24px` subheadings, IBM Plex Mono `14px` code blocks on `--sheet-paper`).
- **Note italic** (IBM Plex Mono italic 400, 15px, 1.5): Entrance & teardown captions (`17px`), teardown part names (`12.5px`, staggered leader draw + directional fade), and optional loose fragments (`15px`).
- **Body** (400, 14px, 1.8, max ~440px, `text-wrap: pretty`): About copy and Notebook excerpts (15px, pretty-wrapped). Intro description is 13.5px/1.68 at 34ch, pretty-wrapped.
- **Body compact** (400, 12.5px, 1.5): Copy inside objects (`--text-body-compact`).
- **Footer** (400, 12.5px, 1.5): Site footer notes, back-to-top link, and X-Ray/replay controls in DM Sans (`--text-footer`).
- **Technical / Numeric Mono** (IBM Plex Mono 400/500, 10px–14px; 11px floor on phones ≤540px via `--text-label-mobile`): Useful technical and numeric information only — scorecard scores/ranks/Elo, station codes and typing prompt/input, camera/lens photo border markings, code blocks, and optional table fragments. Ordinary UI controls (tabs, switcher pills, action links, status lines, masthead/footer controls, dialog buttons) use DM Sans instead of decorative uppercase mono.

### Named Rules
**The Slow Ink Rule.** The serif is for writing, not for making. It appears in the Notebook and standalone `/notes/[slug]` articles, always upright. Drafting notes and teardown callouts use engineered IBM Plex Mono italic instead.

**The Useful Mono Rule.** Decorative object numbers (`01`, `02`…) and repeated `Notes +` footers are removed from table tiles, X-Ray tabs, and dialogs. Stable assembly identities remain internal (`id`, `slug`, `projectId`). Mono is reserved for numbers, station codes, camera markings, code blocks, and drafting annotations.

## Layout

- **Shell:** `width: min(1248px, calc(100% − 128px))`, centered; widens to 1280px above 1500px; insets of 80px under 1100px and 56px under 800px.
- **Masthead:** 98px tall, a hairline below, wordmark on the left, nav (13px DM Sans 500, 28px gaps) and the quiet status note / hover-or-focus X-Ray entry on the right.
- **Intro:** 48px above and 46px below, with no kicker above the headline. Balanced display headline and pretty-wrapped description sit bottom-aligned on one row and stack under 800px.
- **Section headings:** Heading + full-width hairline rule only (`On the table.`, `Notebook.`); no section eyebrows or bracketed index counts.
- **The table:** a 12-column grid with `align-items: start` and 26px gaps (20px under 1100px), laid out from the ordered `table` list in `src/content/workshop.ts`, which references keyed `projects[]`, `photos[]` (`photoById`) and `fragments[]` (`fragmentById`). Each item names a width (`full` 12, `wide` 7, `print` and `medium` 5, `narrow` 4, `slim` 3 columns) and the grid flows them in order with independent heights. Today that gives Versus (7) + Annapurna massif real photo print (5), then a lower row of three distinct silhouettes: Salaread's phone against a small sage mat (4), the compact blue KL Metro Typing toy (5), and the lavender "This website" map sheet (3), which sits 56px lower than its row-mates like a sheet laid down last (no offset under 800px). The entrance plan, X-Ray specimens, and teardown boxes are all computed from the same `table` list. Under 800px the grid becomes 2 columns and every object spans both. At 540px and under the table becomes a bench: one column in table order (20px gap), each object laid by `phoneLay` in `src/components/worktable/table-plan.ts`, from the same `table` list. A project takes a share of the column by its span (12 and 7 the full width, 5 → 0.88, 4 → 0.65, 3 → 0.59) and a photo takes 0.74. The first drawn object is full width; later ones alternate right, left, right (a full-width object still takes its turn, notes are full width and skip it). The photo is tilted 2.4deg (on the print, the caption stays level) and the last project, when it is the last drawn object, −2.4deg; everything else lies square. The photo is laid 16px over the sheet above it and the last sheet 58px over its neighbour, each raised above it, and the object before gets that overlap plus 6px of bottom padding with its action row aligned to its own far side, so a laid object never covers a control. Versus' scorecard hangs 26px past the sheet's left edge over a cropped court corner (the shuttle stays, the trail hides, court lines at 0.65); Salaread keeps its protruding phone-on-sage-mat silhouette, narrower, with 92px of clear above it; controls fit without horizontal overflow. Adding an object to the list lays it on the bench with no other edit. Between 541px and 800px nothing changes: two columns, every object spanning both.
- **The shelf:** a project in the content but not in the `table` list sits in an "Also on the bench." strip under the table: a hairline, a section-style heading and a 3-column grid of small objects (2 under 1100px, 1 under 640px). The strip only renders when something is on it. The table arrives above the fold (`#table` y < 650px at 1440×900).
- **Notebook & Article Reader:** Notebook stays a homepage section at `/#notebook` (92px top margin) with one curated entry (`How Versus grew`) linking directly to `/notes/versus` when published (or under local `WORKSHOP_NOTE_PREVIEW=1`); there is no `/notes` listing route. Standalone `/notes/[slug]` articles render on warm chalk paper (`max-width: 720px`) with the same site frame, top and bottom origin-aware return links (`Back to Versus` or `Back to Notebook`), serif prose, measured images linking to full-size assets, and full readability without JavaScript.
- **About:** a 2-column grid (identity column / copy column) with 65px column gap, hairline above. The identity column pairs the balanced heading (with a vermilion full stop) directly over the full-ink Astro lead line; the copy column holds the muted paragraphs and a row of outline profile links (LinkedIn, GitHub) beneath them.
- **Footer:** 96px min-height, two-zone layout: left identity/status (`Mirza.` + `"Still rearranging · Last rearranged {date}."`) and right controls separated by a vertical hairline (`"Replay entrance ↺"` + outline `"Enter X-Ray"` in Editorial; `"Replay X-Ray teardown ↺"` + outline `"Exit X-Ray ×"` in X-Ray) alongside `"Back to the top ↑"`. Under 540px it stacks cleanly into two hairline-separated bands.
- **X-Ray stage:** a single framed stage, `min-height: clamp(560px, 74vh, 700px)`. The making-of panel and specimen controls sit in a 1.2 / 0.8 grid at the bottom over the canvas. From 541px to 800px the canvas becomes a 270–360px band and the controls stack first (tabs, `"Start cycle"`, the single making-of panel), exactly as on desktop. At 540px and under X-Ray is a walk instead: the steel table strip (`position: sticky; top: 0`, 40px) sits first inside the table section, then the specimen stage sticks under it (`top: 40px`, height `clamp(300px, 42svh, 360px)`, the same frame, grid, corner ticks and topline label, no HUD), and below it one making-of section per project in table order (`min-height: 70svh`, a hairline above, status kicker, title, label, "Making of" list, `Notes +` and the live link; no reveal, so the text stays still). There are no tabs and no cycle on phones (`paused` stays true, the cycle toggle and bar are not rendered). The current section is the last whose top has passed the stage's bottom edge plus 140px (the first before any does); the strip ring moves at once and the specimen follows after that section has held for 120ms, so a fast fling morphs once, to where it stops. Tapping a strip cell jumps with `scrollTo`, offset by the strip and the stage height (instant under reduced motion); the specimen morphs once on arrival (held until the target section is in place, with a 1s deadline), not through every section on the way. The walk opens at the top with the first project current, unless `home.xrayProjectId` names another, which is scrolled into place instantly. The strip's accessible name is "Where you are underneath" and its buttons read "Jump to {title}".
- **Breakpoints:** 1500, 1100, 800, 640, 540, 380, 360px. Everything must fit from 320px to 1440px.
- **Touch targets:** interactive controls are at least 44px tall in chrome (nav, X-Ray toggles, dialog close, article return links, artifact links). Inside objects, small pills are at least 24px tall to the eye; on coarse pointers they grow an invisible hit area to 36px, and on phones they are 36px to the eye (44px for the metro action and input).

**The Role Not Rank Rule.** An object's size reflects its role in the composition, not its importance or effort. A weekend toy can be large; a long-running project can be small.

## Elevation & Depth

The bench is flat paper. Structure comes from hairlines (Pencil Rule, or ink at 12%) and pastel sheets, not shadows. Shadows exist only where something physical is laid on the table: a photo print, a phone prototype, a scorecard, a sticky dev callout. The modal dialog is the one interface layer that floats above the page. In X-Ray, depth comes from the canvas and a radial vignette over `#0d0f12`; panels are near-opaque obsidian (88%) with hairline borders and no shadows.

### Shadow Vocabulary
- **Print rest** (`box-shadow: 0 2px 6px rgba(41,43,38,0.10), 0 10px 22px rgba(41,43,38,0.06)`): The photo print lying on the table.
- **Print lifted** (`box-shadow: 0 8px 18px rgba(41,43,38,0.14), 0 20px 32px rgba(41,43,38,0.08)`): The print on hover, with `rotate(0.2deg) translateY(-4px)`.
- **Device** (`box-shadow: 0 10px 24px rgba(36,48,30,0.20)` → `0 14px 28px rgba(36,48,30,0.26)` on hover): The tilted Salaread prototype; the shadow is tinted with the object's own hue.
- **Laid object** (`box-shadow: 0 12px 28px rgba(72,19,10,0.28)`): The scorecard on the Versus sheet, tinted toward brick.
- **Callout** (`box-shadow: 0 5px 14px rgba(35,37,31,0.22)`): Small dark sticky labels.
- **Dialog** (`box-shadow: 0 22px 80px rgba(41,43,38,0.28)`, backdrop `rgba(41,43,38,0.48)`): The project modal.

### Named Rules
**The Objects Lift Rule.** Panels and sections are flat. Only things that would physically sit on a desk cast a shadow. They may tilt (−1.5° to 2°) and they lift on fine-pointer hover. A shadow is tinted toward the surface beneath it, never pure black.

## Shapes

Corners are nearly square, like cut paper and card stock. Controls use a 2px radius, objects and panels 3px, fields and the dialog 4px. The single soft exception is a device: the Salaread prototype frame (24px), because it depicts a real phone screen protruding past a small sage mat. Status indicators are 5px circles. Lines are 1px hairlines, or 1.5px for underlines and frames. Dashed borders mean draft or missing-screen plan (scorecard row dividers, missing-screen fallback, shelved sheets). Only the photo print sits slightly rotated (1.4°, 1.2° on phones); the Salaread phone, the website sheet and every cell of its map stand square and upright.

**The Cut Paper Rule.** No radius above 4px except on a depicted device. No pill-shaped buttons.

## Components

Controls are **quiet, plain-spoken and tactile**: DM Sans labels, 2–3px corners, hairline borders, a 0.97 press. They read as clear next steps rather than repetitive button chrome.

### Buttons
- **Shape:** squared, 2px (outline and ghost) or 3px (solid) corners.
- **Artifact action links (`.artifact-link`):** underlined DM Sans 14px/500 inline links and buttons with 44px minimum height, phrased specifically to each object (`Read how Versus grew`, `View Versus screens`, `Open Salaread prototype`, `Play full game ↗`, `About KL Metro Typing`, `About {title}`). They sit as siblings of interactive miniatures, never wrapping them.
- **Solid:** graphite ink fill, chalk-paper text, DM Sans 12px, 36px. Hover turns the fill drafting vermilion. Used for the dialog's live link and the metro `"Skip stop →"` / `"Start again"` action (in rail slate #2d4c5d there).
- **Outline:** transparent with a Pencil Rule border, 44px tall (36px inside dialogs and X-Ray making-of actions), DM Sans (mono only on About profile links with a 14px mark). Hover turns border and text vermilion (or `--stage-accent` inside X-Ray). Used for X-Ray toggles, Skip entrance / Skip teardown, `"Replay entrance ↺"` and `"Replay X-Ray teardown ↺"` in the footer and `"This website"` dialog, X-Ray making-of actions, and About profile links.
- **Glyphs carry one meaning each:** ↗ leaves the site (`Play full game ↗`, dialog and X-Ray live links, profile links) and nothing else; × closes; → advances or skips ahead; ↺ replays. The X-Ray toggle reads "Enter X-Ray" / "Exit X-Ray ×" in the masthead and the footer alike.
- **Press:** buttons scale to 0.97 on `:active` (120–140ms ease-out). Hover effects are gated behind `(hover: hover) and (pointer: fine)`, so touch screens never get stuck hover states.

### Chips
- **Segmented switcher:** a 2px-padded track (ink at 8%, or white at 6% on dark objects) holding DM Sans pills, at least 24px tall (36px on phones). The selected pill is solid (bench slate on light, chalk paper on dark) and uses `aria-pressed`. Used for Matches/Ranking, Past/Present/Future and dialog media thumbs.
- **Status text:** plain DM Sans status lines (`Out in the world`, `In progress`) appear directly where useful on objects, dialogs, and X-Ray kickers — without mandatory mono index prefixes.

### Cards / Containers
- **Project object:** one composable frame (`ProjectObject`) with `id={project.id}`, optional `metadata` and `actions` slots, and no mandatory numbered topline or `Notes +` footer. Standard sheets use 3px radius and 1px ink border at 12%, while Salaread renders its own distinct silhouette. No full-card click target: artifacts stay interactive alongside their action links.
- **Artifacts:** Versus (live scorecard + court art + `"Read how Versus grew"` when published and `"View Versus screens"`), Annapurna massif (real photograph print with `"Read caption"` cue and hover/focus/tap caption), Salaread (unboxed upright phone protruding from a small sage mat + `Past`/`Present`/`Future` switcher + `"Open Salaread prototype"`), KL Metro Typing (compact blue working typing toy + `"Skip stop →"` / `"Route complete"` / `"Start again"` + `"Play full game ↗"` + `"About KL Metro Typing"`), and This website (a lavender sheet whose map is the object: a 12-column plan of the table read from the live table plan, every object's cell in its own sheet tone as hairline cells directly on the sheet, no numbers, no caption below the cells and no dashed box; this tile's own cell carries a short vermilion pencil tick; a caption along the foot sets the title as an underlined text button that opens the About dialog, with the label beneath; one link, `"Show underneath ↘"`, entering X-Ray; on phones (540px and under) the map draws the phone bench, the same widths, sides and tilts as the real table, read from the same plan; from 541px to 800px it keeps its 12 columns with 30px cells. On phones the cell for the object in view takes the same vermilion ring as hover does on a desktop). Any new project without custom art gets the **default object**: title, label, first screen or dashed empty plan ("No screens yet"), and `"About {title}"`. Shelf objects show title, label, and `"About {title}"`.
- **Missing screen:** wherever a screen should be (the default object, the Salaread phone, the Notes dialog), a file that fails to load is replaced by the same dashed plan reading "Screen didn't load" over the screen's description, so the visitor still learns what it showed. On dark frames the plan takes the frame's own ground and a light ink.
- **Shelved:** a shelved object keeps its sheet at 40% over the paper and swaps its border for a 1px dashed ink line (dashes mean draft or plan).
- **Background:** a pastel sheet or the project's own surface (court brick), or transparent ground for unboxed silhouettes (Salaread).
- **Shadow strategy:** shadows sit on laid physical artifacts (the photo print, the Versus scorecard, the protruding Salaread phone). The website sheet rests like the photo print (Print rest) because it is laid on the table too; the map's cells on it are flat.

### Inputs / Fields
- **Style:** white field, 1px border in the object's hue (#9eb3bf on rail blue), 3px radius, 36px tall (44px on phones), mono 11.5px; 16px on coarse pointers so iOS does not zoom. Placeholder in the sheet's ink (#66767f on white, 4.7:1).
- **Focus:** 2px vermilion outline at 1px offset, and the border turns vermilion. Feedback while typing is instant, with no animation lag.
- **Error:** the wrong character turns **Error Red** (#b8332a) on a 14% red wash with a 2px radius. The status reads in bold red mono.

### Navigation
- **Masthead nav:** DM Sans 13px/500, 44px tall targets. A 1.5px vermilion underline draws in from the left over 200ms on fine-pointer hover.
- **Status note:** a hairline-separated mono slot. On hover or focus-within, "Kuala Lumpur · workbench" crossfades to the quiet "Enter X-Ray" button. In X-Ray the slot becomes an outline "Exit X-Ray ×" button.
- **Footer controls:** Quiet borderless `"Replay entrance ↺"` paired with an outline `"Enter X-Ray"` button in Editorial (switching to `"Replay X-Ray teardown ↺"` + `"Exit X-Ray ×"` in X-Ray), separated from `"Back to the top ↑"` by a vertical hairline.
- **Mobile:** nav shrinks to 11px. In X-Ray under 640px it wraps onto its own row under a hairline.
- **Table strip (phones, 540px and under):** a fixed 40px bar (paper at 96%, hairline below) of one small cell per drawn object, in table order and in the object's sheet tone, each wider by its share of the page. It shows only while the `"On the table"` heading is above the top of the viewport and the table's bottom is below the bar, fading in over 200ms (opacity and a 4px drop). The object in view is the last whose top has passed 45% of the viewport height (none before the first); its cell takes a vermilion ring (`outline-color`, 140ms) and its title sits at the right in italic mono after a short vermilion pencil tick, "the table" when none is. Editorial publishes the current object as `html[data-table-at]`, which rings the same cell on the website map. Tapping a cell scrolls to its object (`scrollTo`, 40px bar plus offset, smooth unless reduced motion). Cells are 44px-tall targets and the bar is a labelled `nav`. X-Ray gets the same strip in steel, but always shown and `position: sticky; top: 0` inside the table section (so it sits under the masthead on arrival and sticks once scrolled), its ring following the walk's current section and its title its own. It listens to scroll through one `requestAnimationFrame` and does nothing above 540px.

### Notebook entry (signature)
Notebook is a quiet homepage section at `/#notebook` holding one curated entry (`How Versus grew` — kind + date metadata in DM Sans, Newsreader serif linked title, and a short DM Sans excerpt separated by hairlines). Clicking the title navigates to `/notes/versus` as a real `<a href="/notes/versus">`; returning from the reader restores the visitor's originating table artifact or Notebook context, active mode, and widget selections without replaying the entrance. When no public notes are published yet (before editorial approval), Notebook renders a dashed drafting slip (`.notebook-empty`, `1px dashed var(--line)`, `--notebook-slip`, `3px` radius) with a 5px vermilion dot, Newsreader note, and no links, disappearing automatically once a note publishes.

### Project dialog (signature)
A native `<dialog>` on chalk paper, up to 640px wide, with a 4px radius and the dialog shadow. It scales in from 0.96 (220ms ease-out) and out faster (160ms), and the backdrop fades to graphite at 48%. Clicking the backdrop closes the dialog alongside the Close button and Escape. On open, focus moves to the dialog heading (`tabIndex={-1}`), and returns to the trigger on close. Inside sit a header row with Close, a headline title with plain DM Sans status and updated date (plus a solid live link `↗` when `liveUrl` exists, or `"Replay entrance ↺"` / `"Replay X-Ray teardown ↺"` on `"This website"`), summary copy, the **Making note** behind a hairline, and then the gallery below it. Switcher thumbs (`shortLabel`, no numeric prefixes) sit **above** a fixed-height `#14171a` media stage (`height: clamp(240px, 48dvh, 420px)`) with `aria-busy` and a loading status so switching screens or waiting on slow media never shifts layout. Below the stage sit the caption and a `"View full-size image"` link opening the full-resolution asset in a new tab. Opening Salaread from the table syncs the dialog to whichever view (`Past` / `Present` / `Future`) is currently active.

### Specimen stage (signature, X-Ray)
One framed obsidian stage over `#0d0f12` with corner ticks, a faint 32px steel grid masked to an ellipse, and a Three.js particle specimen in the center. The making-of panel and the specimen tab list sit on 88% obsidian (`rgba(11, 12, 14, 0.88)`). Neither the kicker, tabs, nor making-of log use decorative index numbers. The panel shows the project's status kicker, title, a short "Making of" bullet list (`<ul>`, 2–4 lines that appear only in X-Ray), and a hairline-separated actions row (`About {title}` and, when `liveUrl` exists, an external `↗` live link). The selected tab gets the specimen's accent on its border, and a 1px accent bar shows cycle progress when cycling is running. **X-Ray always starts stationary** (paused on arrival across desktop and touch) so the first specimen never rotates away mid-read; visitors explicitly opt in via `"Start cycle"` / `"Pause cycle"`. On phones there is no cycle: the specimen follows the walk, changing only because the visitor scrolled or tapped the strip, so X-Ray still opens stationary (a horizontal drag on the canvas orbits, a vertical one scrolls the walk, `touch-action: pan-y`). The 3D engine loads only when X-Ray is entered (never on fresh Editorial or article loads).

A hand-tuned specimen depicts the project's idea, not its category, and its moving part carries that idea. **Versus** is a doubles rally, no players: a court at true proportions (13.4 × 6.1 m, every line), the net with its tape and posts, and a shuttle flying one dotted loop over it, a high clear to the back line and a flat drive back. The cork leads, so each hit turns the shuttle over (0.3s), and a short wake follows it. The first-entry teardown still opens on the large shuttle, taken apart into its five labelled pieces, and closing carries every particle to its place in the rally. **Salaread** is a payday hourglass: Future money in the top bulb, Present as the sand stream through the neck, Past as the pile below, and a dashed cash-floor mark notched to a post on both bulbs. Each month the top sand drains to the cash floor, then payday turns the glass over (1.1s) and the sand settles into the new bulbs; the specimen opens partway into a month, so the first payday lands about halfway through its 9s turn on stage. **KL Metro Typing** is the Petronas Twin Towers (star-plan floor slabs, setbacks, the floor 41–42 skybridge on its legs, spires) with a four-car Kelana Jaya train looping round them, underground on the near side where KLCC station (KJ10) sits and on a viaduct behind. **This website** is the workbench itself: a trestle table, its top tilted toward you like a drafting table, with the `table` list laid on it the way the page lays it out (12 columns, rows from the back, a print askew, the note as a thin slip along the front). Adding an object to the list changes the specimen with no other edit. In table order, each object lifts a few centimetres and settles back. Moving parts keep moving while the cycle is paused (pausing holds the cycle and the orbit); reduced motion shows the opening pose. Specimens fit the stage's open centre, between y −0.8 and 1.1, so the making-of panel never hides their subject. The static SVG emblem (shown while the engine loads, or without WebGL) draws the same subject.

- **Reveal notes:** the reveal window names the part it passes over, in the teardown's voice: italic mono 12.5px in bone after a 40px steel leader, fading in over 200ms when the window covers a part's anchor and hidden during morphs and the teardown. The hourglass names "future: left to spend", "the cash floor", "present: safe to spend today" and "past: spent", and shows "payday" on its own while the glass turns. KLCC names its star plan, the skybridge, KLCC station, the line under the plaza and its viaduct. The rally names the clear, the drive, the net (1.55 m at the posts), the short service line and the court, and shows "each hit turns it cork-first" on its own as the shuttle turns over after the drive. The table names each object by its number, title and width ("01 Versus, 7 of 12 columns"). Two notes never share a line: a timed moment wins, then the note listed first. A specimen without notes reveals colour only. Touch has no reveal window, so only cursor-free moments like "payday" appear there.

### Motion
Motion follows the brief's four verbs: draw, assemble, unfold, play.
- **Easing:** ease-out `cubic-bezier(0.23, 1, 0.32, 1)` for almost everything, and ease-in-out `cubic-bezier(0.77, 0, 0.175, 1)` for travel. Never `ease-in` on UI.
- **Durations:**
  - 120–160ms for presses and colour changes;
  - 180–220ms for swaps, underlines and dialog entry;
  - 280–320ms for lifts and section reveals;
  - 400–600ms for the X-Ray veil;
  - the first-entry teardown is a choreographed 5.7s sequence (cover, draw, separate, hold, close, arrive), skippable by any key or click, and replayable via `"Replay X-Ray teardown ↺"` inside the `"This website"` Notes dialog (in both Editorial and X-Ray modes).
- **Phone entrance and scroll reveals (540px and under):** the entrance draws a portrait version of the same plan, the phone bench's boxes stacked in a 240×400 frame (the wide drawing is hidden), instead of the table's. Objects that start below the first screen leave the settle: each arrives once per visit when 15% of it is on screen, `opacity 0→1` and `translate: 0 14px → 0` over 460ms, laid objects (the photo, the website sheet) also turning from their tilt + 2deg to their tilt. A part settles onto its sheet 80ms later over 320ms, `translate: 0 10px → 0` and `rotate: 1deg → 0`: the Versus scorecard (from −0.5deg to its −1.5deg, rising 10px), Salaread's phone frame (rising 12px) and the metro ticket. The website map's pencil tick draws left to right (`scale: 0 1 → 1 1`, 320ms) once its sheet has landed. Focusing inside a pending object reveals it at once. The motion state is removed 900ms after the reveal, and nothing is hidden unless the script has armed it. Reduced motion: the reveal is `opacity 0→1` over 200ms and nothing else moves.
- **Entrance:** a GSAP stroke drawing of the table plan (0.52–0.62s strokes), which then dissolves into the page as objects settle from small offsets (power3.out, ~0.46–0.5s) and draws the red-pencil mark under "tinkering" in the hero headline. It plays once per session, is skipped on article returns, can be skipped (Tab, Escape, any control), and can be replayed via `"Replay entrance ↺"`. Reduced motion shows the finished page.
- **Website map:** the map answers the table, not the cursor near it. Pointing at any object on the table (fine-pointer hover, or keyboard focus inside it) rings its cell in a vermilion outline over the cell's own tone (`140ms ease-out`, outline colour only, no scale or fill); pointing at the website tile rings its own cell. The reverse also works on fine pointers: pointing at a cell frames the real object on the table with a matching vermilion outline. Aiming at `"Show underneath ↘"` previews X-Ray: the map's fills drain to outlines and this tile's cell keeps a vermilion line and tick (`220ms` in, `140ms` out), and the arrow nudges 2px along its direction. Clicking it opens the X-Ray veil out of the map's own rectangle (`clip-path: inset()` from the map to the viewport: ink settles in at the map's rect for the first ~14% of the cover, then it expands on `cubic-bezier(0.6, 0, 0.25, 1)` over a `380ms` cover, with a `20ms` margin and a `200ms` reveal after the swap, 600ms in all) instead of the plain fade; the first-entry teardown is unchanged. Reduced motion skips the veil and the arrow nudge.
- **Headline verb hovers:** fine-pointer (`hover: hover` + `pointer: fine`) micro-illustrations on `build`, `shoot`, and `tinkering` (`180–240ms` ease-out container reveal after a `40ms` hover settle delay, faster `160ms` exit with zero delay; internal SVG keyframes draw code lines, click the GR camera shutter + vermilion flash, and click an isometric 2×2 vermilion LEGO brick onto a 2×3 slate base plate). Under `prefers-reduced-motion`, keyframes stop and each illustration fades in gently in its finished static pose.
- **Section reveal & focus visibility:** below-the-fold sections reveal on intersection (`320ms ease-out`) and immediately on `focusin` so keyboard Tab navigation never lands on an invisible section.
- **Reduced motion:** transitions are removed, the train snaps to its stop, the website map rings change without motion (and the cell-to-object frame does not animate) and X-Ray enters without the veil, headline verb hovers crossfade as static poses, and the cycle bar stops.

## Do's and Don'ts

### Do:
- **Do** build every new surface on `--paper / --ink / --muted / --line / --accent` so it works in both Editorial and X-Ray.
- **Do** give each new table object its own artifact (a real screen, a working miniature, a real print, a sheet) and artifact-specific next steps rather than mandatory numbered toplines or `Notes +` footers.
- **Do** keep drafting vermilion to strokes, dots, underlines, focus outlines, and the hand-drawn pencil mark under one hero word rather than colouring headline text.
- **Do** use Space Grotesk for titles, DM Sans for ordinary UI, Newsreader (upright) for written reflection in the Notebook and `/notes/[slug]`, and IBM Plex Mono for useful technical/numeric information and italic drafting annotations.
- **Do** gate hover effects behind `(hover: hover) and (pointer: fine)`, press at `scale(0.97)`, and use the ease-out curve.
- **Do** keep radii at 2–4px (except a depicted device) and lines at 1px.
- **Do** keep X-Ray restrained: obsidian, bone and steel hairlines, warmth only in the reveal window and selected states, with stationary arrival and opt-in cycling (`Start cycle`). Per the creative direction, no telemetry readouts, sensor HUDs or neon.

### Don't:
- **Don't** build a dev-portfolio card grid: uniform promo cards with a static illustration, a title and a full-card "Explore" button.
- **Don't** build a dark SaaS bento: glassy dark tiles filled with metrics, integrations or widgets that exist to fill space.
- **Don't** fall back on the generic editorial template, with serif headlines, intro kickers, section eyebrows/indices, an italic accent word and tiny uppercase labels on every surface. The table speaks grotesk and mono; the serif is earned.
- **Don't** let a project's colour leak into shared chrome, or fill large areas with vermilion.
- **Don't** use pill buttons, radii above 4px (except a depicted device), drop shadows on flat panels, or pure-black shadows.
- **Don't** nest interactive controls inside a clickable card, animate from `scale(0)`, use `transition: all`, or delay keyboard typing feedback.
- **Don't** let X-Ray become an automatic dark mode: Editorial always opens first, whatever the system theme.
