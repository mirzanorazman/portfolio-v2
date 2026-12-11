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
  sheet-lavender-box: "#f6f2f8"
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

This is a real person's bench, caught mid-project. The surface is warm chalk paper with a faint grain. On it sit real artifacts: a live scorecard, a real photograph laid at an angle (Annapurna massif), a tilted phone prototype, a typing toy that works, and a wireframe of the page itself. Each object keeps its own colour and character. What ties them together is the table: a precise 12-column grid, hairline rules, and small monospaced labels that number and tag things the way a maker labels parts. The content can be messy; the bench is kept in order.

Two lenses show the same bench. **Editorial** is the default: chalk paper, graphite ink and one drafting-vermilion accent, calm and readable. **X-Ray** flips the bench over, not into a different site. Obsidian ground, bone text, steel hairlines and a single particle specimen stage show one project at a time with its making notes, indexed with the table's exact numbers (`01`, `03`, `04`, `05`). X-Ray inverts the palette but keeps the same type and labels, so it reads as the same voice. It never becomes a generic dark theme.

Type sets the pace. Space Grotesk, DM Sans and IBM Plex Mono (roman for labels, 400 italic for drafting notes and teardown callouts) carry the table, the teardown and the shared chrome: quick, technical, hands-on. Newsreader serif appears only where writing slows down: the Notebook. When the serif shows up, the reader is meant to slow down.

**Key Characteristics:**
- Warm chalk paper with a fixed grain layer (12% Editorial, 7% X-Ray).
- An asymmetric 12-column bento of distinct objects, never uniform cards.
- One accent, drafting vermilion, used like a red pencil: the wordmark dot, the hand-drawn mark under "tinkering", underlines, focus rings, drafting strokes.
- Sans and mono for making; serif for thinking.
- Flat paper surfaces; only physical objects cast shadows and lift.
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
- **Lavender Sheet** (#e6dfeb) with **Sheet Lavender Ink** (#5c5163), **Sheet Lavender Muted** (#6b5d76), **Sheet Lavender Box** (#f6f2f8) and **Sheet Lavender Cell** (#ebe3f0): Pastel sheet, darkened lavender inks and wireframe diagram surfaces for This website.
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

**Character:** A tight, slightly technical grotesk for things that are made, a plain-spoken sans for explaining them, mono for the labels a maker scribbles on parts, and a literary serif saved for writing.

### Hierarchy
- **Display** (600, clamp(38px, 4.4vw, 60px), 1.04, −0.04em, max 17ch, `text-wrap: balance`): The single intro line ("Things I build, shoot, and keep tinkering with."), set entirely in graphite ink with a hand-drawn red-pencil mark (`--accent`) drawn beneath "tinkering" during the entrance. On fine-pointer hover, subtle dotted cues on "build" and "shoot" yield to small `aria-hidden` hover objects: a cut-paper dark slate code slip above "build", a drafting-pencil GR camera with shutter flash above "shoot", and a cut-paper isometric 2×2 LEGO brick clicking onto a slate base plate below "tinkering". No intro kicker sits above it.
- **Object title** (700, clamp(50px, 4.8vw, 72px), 0.94, −0.04em): The lead object on the table (Versus) only. Other objects use Title or Title compact.
- **Headline** (600, clamp(30px, 3vw, 40px), 1.08, −0.04em): About heading (`text-wrap: balance`), X-Ray making-of title (clamp(28px, 3vw, 38px)), dialog title (38px).
- **Title** (600, 32px, 1.04, −0.035em): Secondary project objects (Salaread, KL Metro Typing).
- **Title compact** (600, 24px, 1.08, −0.035em): Slim project objects (This website).
- **Title photo** (600, 22px, 1.1, −0.03em): The photo print caption title and shelf objects.
- **Section** (600, 23px, 1.1, −0.03em): Table-side section headings ("On the table.", "Also on the bench.") with a hairline rule and no section eyebrows or indices. The Notebook heading uses the serif instead (450, 31px).
- **Notebook title** (Newsreader 420, 33px, 1.2, −0.018em): Notebook entry titles. 25px on small screens.
- **Note italic** (IBM Plex Mono italic 400, 15px, 1.5): Loose fragments on the table (`15px`), entrance & teardown captions (`17px`), teardown part names (`12.5px`, staggered leader draw + directional fade).
- **Body** (400, 14px, 1.8, max ~440px, `text-wrap: pretty`): About copy and notebook previews (15px, pretty-wrapped). Intro description is 13.5px/1.68 at 34ch, pretty-wrapped.
- **Body compact** (400, 12.5px, 1.5): Copy inside objects (`--text-body-compact`).
- **Footer** (400, 12.5px, 1.5): Site footer notes, back-to-top link, and the `"See what's underneath"` + `"Enter X-Ray"` teaser (`--text-footer`).
- **Label** (IBM Plex Mono 500, 10px, 1.5, 0.06em, often uppercase): Indices ("01 / Badminton league"), states, footers inside objects, buttons. 10px (`--text-label`) is the floor on desktop, toplines included (10px/0.06em); on phones (≤540px) every mono label rises to **Label mobile** (`11px`, 1.5, 0.06em; `--text-label-mobile`). Nothing on the table is drawn below 10px, including SVG text that scales down.

### Named Rules
**The Slow Ink Rule.** The serif is for writing, not for making. It appears only in the Notebook (both lenses), always upright. Drafting notes, loose fragments, and teardown callouts use engineered IBM Plex Mono italic instead.

**The Labelled Parts Rule.** Every object carries a mono topline (index, name, status) and a mono footer. Labels are numbered `01`, `02`… and separated with ` / ` or ` · `. Uppercase belongs to mono labels only, never to headings.

## Layout

- **Shell:** `width: min(1248px, calc(100% − 128px))`, centered; widens to 1280px above 1500px; insets of 80px under 1100px and 56px under 800px.
- **Masthead:** 98px tall, a hairline below, wordmark on the left, nav (13px DM Sans 500, 28px gaps) and the quiet status note / hover-or-focus X-Ray entry on the right.
- **Intro:** 48px above and 46px below, with no kicker above the headline. Balanced display headline and pretty-wrapped description sit bottom-aligned on one row and stack under 800px.
- **Section headings:** Heading + full-width hairline rule only (`On the table.`, `Notebook.`); no section eyebrows or bracketed index counts.
- **The table:** a 12-column grid with 26px gaps (20px under 1100px), laid out from the ordered `table` list in `src/content/workshop.ts`, which references keyed `projects[]`, `photos[]` (`photoById`) and `fragments[]` (`fragmentById`). Each item names a width (`full` 12, `wide` 7, `print` and `medium` 5, `narrow` 4, `slim` 3 columns) and the grid flows them in order, wrapping when the next one does not fit. Today that gives Versus (01) 7 + Annapurna massif real photo print (02) 5, then Salaread (03) 4 + KL Metro (04) 5 + This website (05) 3, then the full-width loose fragment (06). Items are numbered `01`… in table order, and the entrance plan, the X-Ray specimen indices (`01`, `03`, `04`, `05`), the teardown boxes and the wireframe tile are all computed from the same list. Under 800px the grid becomes 2 columns and every object spans both, and the wireframe inside "This website" mirrors that by stacking into 1 column. Under 540px the table stacks vertically, court art hides the clipped shuttlecock and trail (dimming the court lines to 0.65), and object footnotes wrap cleanly to 2 lines instead of truncating mid-word.
- **The shelf:** a project in the content but not in the `table` list sits in an "Also on the bench." strip under the table: a hairline, a section-style heading and a 3-column grid of small objects (2 under 1100px, 1 under 640px), numbered after the table. The strip only renders when something is on it. The table arrives above the fold (`#table` y < 650px at 1440×900).
- **Notebook:** 92px top margin. Each entry is a grid of index (40px), kind + draft/updated sub-line (140px), title and indicator, separated by full-width hairlines. Previews indent 220px (234px in X-Ray) and cap at 650px.
- **About:** a 2-column grid (identity column / copy column) with 65px column gap, hairline above. The identity column pairs the balanced heading (with a vermilion full stop) directly over the full-ink Astro lead line; the copy column holds the muted paragraphs and a row of outline profile links (LinkedIn, GitHub) beneath them.
- **Footer:** 96px min-height, two-zone layout: left identity/status (`Mirza.` + `"Still rearranging · Last rearranged {date}."`) and right controls separated by a vertical hairline (`"Replay entrance ↺"` + outline `"Enter X-Ray"` in Editorial; `"Replay X-Ray teardown ↺"` + outline `"Exit X-Ray ×"` in X-Ray) alongside `"Back to the top ↑"`. Under 540px it stacks cleanly into two hairline-separated bands.
- **X-Ray stage:** a single framed stage, `min-height: clamp(560px, 74vh, 700px)`. The making-of panel and specimen controls sit in a 1.2 / 0.8 grid at the bottom over the canvas. Under 800px the canvas becomes a 270–360px band and the controls stack first.
- **Breakpoints:** 1500, 1100, 800, 640, 540, 380, 360px. Everything must fit from 320px to 1440px.
- **Touch targets:** interactive controls are at least 44px tall in chrome (nav, X-Ray toggles, dialog close). Inside objects, controls are at least 24px tall to the eye and the Notes button 36px; on coarse pointers the small pills grow an invisible hit area to 36px, and on phones they are 36px to the eye (44px for the Notes trigger and typing action).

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

Corners are nearly square, like cut paper and card stock. Controls use a 2px radius, objects and panels 3px, fields and the dialog 4px. The single soft exception is a device: the Salaread prototype frame (12px top, 6px bottom), because it depicts a phone. Status indicators are 5px circles. Lines are 1px hairlines, or 1.5px for underlines and frames. Dashed borders mean draft or plan (the wireframe box, scorecard row dividers). A few objects sit slightly rotated: the print at 1.4°, the prototype at −1.5°, a wireframe cell at 2° (straightened when stacked under 800px), callouts at 1.8°. Those small tilts make the table look arranged by hand.

**The Cut Paper Rule.** No radius above 4px except on a depicted device. No pill-shaped buttons.

## Components

Controls are **small, typed and tactile**: mono labels, 2–3px corners, hairline borders, a 0.97 press. They read like tool labels, not app buttons.

### Buttons
- **Shape:** squared, 2px (outline and ghost) or 3px (solid) corners.
- **Notes trigger (ghost):** the per-object "Notes +" button, named "Notes on {title}" for screen readers. The + opens and the dialog's × closes, as in Notebook rows. Transparent, inherits the object's text colour, mono 10.5px/500, 36px tall (44px on phones), 0 8px padding. On fine-pointer hover a `currentColor` border and an 8% white wash appear. It is a sibling of the object's own controls, never a wrapper around them.
- **Solid:** graphite ink fill, chalk-paper text, mono 10.5px, 36px. Hover turns the fill drafting vermilion. Used for the dialog's live link and the metro "Next stop →" (in rail slate #2d4c5d there).
- **Outline:** transparent with a Pencil Rule border, 44px tall (36px inside dialogs, notebook related links and X-Ray making-of actions), 10px mono with 0.04em tracking (12.5px mono on the footer X-Ray button). Hover turns border and text vermilion (or `--stage-accent` inside X-Ray). Used for X-Ray toggles, Skip entrance / Skip teardown, `"Replay entrance ↺"` and `"Replay X-Ray teardown ↺"` inside the `"This website"` Notes dialog, notebook related-project triggers, X-Ray making-of actions, and the About profile links (with a 14px mark in the text colour).
- **Glyphs carry one meaning each:** ↗ leaves the site (the tile footer live link, the dialog and X-Ray live links, the profile links) and nothing else; + opens and × closes; → advances or skips ahead; ↺ replays (`"Replay entrance ↺"` and `"Replay X-Ray teardown ↺"` inside the `"This website"` Notes dialog). The X-Ray toggle reads "Enter X-Ray" / "Exit X-Ray ×" in the masthead and the footer alike.
- **Press:** every button scales to 0.97 on `:active` (120–140ms ease-out). Hover effects are gated behind `(hover: hover) and (pointer: fine)`, so touch screens never get stuck hover states.

### Chips
- **Segmented switcher:** a 2px-padded track (ink at 8%, or white at 6% on dark objects) holding mono 10px pills (11px on phones), at least 24px tall. The selected pill is solid (bench slate on light, chalk paper on dark) and uses `aria-pressed`. Used for Matches/Ranking, Past/Present/Future and dialog media thumbs.
- **Status dot:** a 5px `currentColor` circle before the project's state: Seed, Experiment, In progress, Shipped or Shelved. It sits at the right of the topline, after an optional version tag ("v0.4"), in the sheet's own ink. The version tag hides under 380px. The free-text status in Mirza's words ("Out in the world") stays in the Notes dialog and X-Ray.

### Cards / Containers
- **Project object:** one shared frame (`ProjectObject`): 3px radius, 1px ink border at 12%, the project's own sheet colour, 20px 24px 14px padding. Mono topline (`NN / tag`, then the state), the object's artifact, then a mono footer behind a hairline with the footnote (or an underlined external `↗` live link when `liveUrl` exists, or a view switcher) and the `Notes +` button. Under 540px footnotes wrap cleanly to 2 lines (`-webkit-line-clamp: 2`) instead of truncating mid-word. No full-card click target: the artifact inside stays interactive.
- **Artifacts:** Versus (live scorecard + court art that hides the clipped shuttlecock/trail under 540px), Salaread (tilted phone prototype whose active view syncs into the Notes dialog), KL Metro Typing (working typing toy + rail) and This website (live wireframe that stacks to 1 column under 800px) have hand-made artifacts. The photo print renders a real photograph from `photos[]` (`Annapurna massif`, GR IIIx · 50mm) rather than a placeholder SVG. Any other project gets the **default object**: title and label, then its first screen in a plain hairline frame, or, with no media, a dashed empty plan reading "No screens yet". Shelf objects show only the title and label.
- **Missing screen:** wherever a screen should be (the default object, the Salaread phone, the Notes dialog), a file that fails to load is replaced by the same dashed plan reading "Screen didn't load" over the screen's description, so the visitor still learns what it showed. On dark frames the plan takes the frame's own ground and a light ink.
- **Shelved:** a shelved object keeps its sheet at 40% over the paper and swaps its border for a 1px dashed ink line (dashes mean draft or plan).
- **Background:** a pastel sheet or the project's own surface (court brick).
- **Shadow strategy:** none on the object itself; see Elevation for the things placed on it.

### Inputs / Fields
- **Style:** white field, 1px border in the object's hue (#9eb3bf on rail blue), 3px radius, 36px tall (44px on phones), mono 11.5px; 16px on coarse pointers so iOS does not zoom. Placeholder in the sheet's ink (#66767f on white, 4.7:1).
- **Focus:** 2px vermilion outline at 1px offset, and the border turns vermilion. Feedback while typing is instant, with no animation lag.
- **Error:** the wrong character turns **Error Red** (#b8332a) on a 14% red wash with a 2px radius. The status reads in bold red mono.

### Navigation
- **Masthead nav:** DM Sans 13px/500, 44px tall targets. A 1.5px vermilion underline draws in from the left over 200ms on fine-pointer hover.
- **Status note:** a hairline-separated mono slot. On hover or focus-within, "Kuala Lumpur · workbench" crossfades to the quiet "Enter X-Ray" button. In X-Ray the slot becomes an outline "Exit X-Ray ×" button.
- **Footer controls:** Quiet borderless `"Replay entrance ↺"` paired with an outline `"Enter X-Ray"` button in Editorial (switching to `"Replay X-Ray teardown ↺"` + `"Exit X-Ray ×"` in X-Ray), separated from `"Back to the top ↑"` by a vertical hairline.
- **Mobile:** nav shrinks to 11px. In X-Ray under 640px it wraps onto its own row under a hairline.

### Notebook entry (signature)
A native `<details>` row on hairlines: mono index, a 140px mono column showing the uppercase kind stacked over its draft status and updated date (`Draft · Dec 2026`) before the row is opened, serif title, and a mono "+" indicator. Hovering draws a 1.5px vermilion underline under the title. Opening rotates the "+" 45° into a vermilion "×" and unfolds the pretty-wrapped preview (220ms, 4px rise). When an entry references table projects, an `"On the table:"` row of mono outline triggers (`{title} +`) opens each project's Notes dialog directly from the preview. In X-Ray the open row gets a faint 2.8% steel wash.

### Project dialog (signature)
A native `<dialog>` on chalk paper, up to 640px wide, with a 4px radius and the dialog shadow. It scales in from 0.96 (220ms ease-out) and out faster (160ms), and the backdrop fades to graphite at 48%. Clicking the backdrop closes the dialog alongside the Close button and Escape. On open, focus moves to the dialog heading (`tabIndex={-1}`), and returns to the trigger on close. Inside sit a mono topline with Close, a headline title with mono uppercase status and updated date (plus a solid live link `↗` when `liveUrl` exists, or `"Replay entrance ↺"` / `"Replay X-Ray teardown ↺"` on `"This website"`), summary copy, the **Making note** behind a hairline, and then the dark `#14171a` media stage below it. Portrait screenshots (`data-orientation="portrait"`) get a taller stage (`min(420px, 48dvh)`), switcher thumbs use short labels (`shortLabel`), and opening Salaread from the table syncs the dialog to whichever view (`Past` / `Present` / `Future`) is currently active.

### Specimen stage (signature, X-Ray)
One framed obsidian stage over `#0d0f12` with corner ticks, a faint 32px steel grid masked to an ellipse, and a Three.js particle specimen in the center. The making-of panel and the specimen tab list sit on 88% obsidian (`rgba(11, 12, 14, 0.88)`). Both the kicker and tabs use the table's exact numbers (`01`, `03`, `04`, `05`) rather than renumbering from 1. The panel shows the project's label, a short numbered "Making of" log (2–4 lines, mono `01` `02` indexes) that appears only in X-Ray (never repeating the Notes dialog's summary or making note), and a hairline-separated actions row with `Notes +` and, when `liveUrl` exists, an external `↗` live link. The selected tab gets the specimen's accent on its border and index, and a 1px accent bar shows the cycle's progress. On coarse-pointer (touch) devices the cycle starts paused so cards never rotate away mid-read; on desktop it holds while the panel is hovered or focused and stops on any press on the stage (an orbit, a tap, a tab), flipping the toggle to "Resume cycle". The 3D engine loads only when X-Ray is entered.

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
- **Entrance:** a GSAP stroke drawing of the table plan (0.52–0.62s strokes), which then dissolves into the page as objects settle from small offsets (power3.out, ~0.46–0.5s) and draws the red-pencil mark under "tinkering" in the hero headline. It plays once per session, can be skipped (Tab, Escape, any control), and can be replayed via `"Replay entrance ↺"` inside the `"This website"` Notes dialog. Reduced motion shows the finished page.
- **Headline verb hovers:** fine-pointer (`hover: hover` + `pointer: fine`) micro-illustrations on `build`, `shoot`, and `tinkering` (`180–240ms` ease-out container reveal after a `40ms` hover settle delay, faster `160ms` exit with zero delay; internal SVG keyframes draw code lines, click the GR camera shutter + vermilion flash, and click an isometric 2×2 vermilion LEGO brick onto a 2×3 slate base plate). Under `prefers-reduced-motion`, keyframes stop and each illustration fades in gently in its finished static pose.
- **Reduced motion:** transitions are removed, the train snaps to its stop, headline verb hovers crossfade as static poses, and the cycle bar stops.

## Do's and Don'ts

### Do:
- **Do** build every new surface on `--paper / --ink / --muted / --line / --accent` so it works in both Editorial and X-Ray.
- **Do** give each new table object its own artifact (a real screen, a working miniature, a real print, a plan), a mono topline and footer, and a separate "Notes +" trigger (plus an underlined external `↗` link in the footer when `liveUrl` exists).
- **Do** keep drafting vermilion to strokes, dots, underlines, focus outlines, and the hand-drawn pencil mark under one hero word rather than colouring headline text.
- **Do** use Newsreader (upright) exclusively for written reflection in the Notebook, and IBM Plex Mono italic for drafting annotations (table rules, entrance/teardown captions, teardown part names).
- **Do** gate hover effects behind `(hover: hover) and (pointer: fine)`, press at `scale(0.97)`, and use the ease-out curve.
- **Do** keep radii at 2–4px and lines at 1px; let a slight tilt (≤2°) and an object-tinted shadow say "physical thing".
- **Do** keep X-Ray restrained: obsidian, bone and steel hairlines, warmth only in the reveal window and selected states, with exact table numbering (`01`, `03`, `04`, `05`) and paused-by-default cycling on touch devices. Per the creative direction, no telemetry readouts, sensor HUDs or neon.

### Don't:
- **Don't** build a dev-portfolio card grid: uniform promo cards with a static illustration, a title and a full-card "Explore" button.
- **Don't** build a dark SaaS bento: glassy dark tiles filled with metrics, integrations or widgets that exist to fill space.
- **Don't** fall back on the generic editorial template, with serif headlines, intro kickers, section eyebrows/indices, an italic accent word and tiny uppercase labels on every surface. The table speaks grotesk and mono; the serif is earned.
- **Don't** let a project's colour leak into shared chrome, or fill large areas with vermilion.
- **Don't** use pill buttons, radii above 4px (except a depicted device), drop shadows on flat panels, or pure-black shadows.
- **Don't** nest interactive controls inside a clickable card, animate from `scale(0)`, use `transition: all`, or delay keyboard typing feedback.
- **Don't** let X-Ray become an automatic dark mode: Editorial always opens first, whatever the system theme.
