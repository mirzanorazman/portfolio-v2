# X-Ray teardown entrance

_Design, 2026-12-08. Extends `2026-12-06-xray-mode-design.md`._

## Why

Editorial mode has a made opening: it draws a plan of the table, says "Setting the table", and the objects assemble. Entering X-Ray only passes through an empty dark veil. X-Ray should have its own equivalent: **a teardown of the site and then of the specimen**, ending on the stage with the first specimen, the shuttlecock.

It should read as one story: the table becomes its plan, the plan comes apart, box 01 opens, and what was inside closes up into the shuttle.

## Goals

- The first entry into X-Ray in a session plays the teardown.
- It mirrors the Editorial opening: drawn lines, an italic annotation, a gesture that can be skipped.
- The particles seen in pieces are the same particles the visitor then orbits.
- The drawing time also covers loading the 3D code.

## Non-goals

- Teardowns for the other specimens.
- Any change to leaving X-Ray, or to the Editorial opening.
- A "Replay teardown" button.

## Anti-goals

- A cold CAD or telemetry look. Annotations are italic serif, like the Editorial opening.
- Holding a visitor with no way out.
- Adding any 3D code to the Editorial page load.
- Making a new project require hand-made teardown art.

## Choreography

| Time | What the visitor sees |
|---|---|
| 0 – 0.4s | The page goes dark, with the drafting grid |
| 0.4 – 1.3s | The five table boxes are drawn. "Taking it apart." appears below |
| 1.3 – 2.8s | The boxes separate. Boxes 02–05 drift out and fade. Box 01 moves to the centre and opens into particles |
| 2.8 – 4.2s | The shuttle holds in pieces, each piece named |
| 4.2 – 5.2s | The pieces close into the shuttle. The names fade |
| 5.2 – 5.7s | The stage frame, Making-Of panel, specimen switcher and header arrive around it |

The times are the approved pacing ("slow where there is something to see"). Easing is the builder's, within these beats. Movement should feel gentle: nothing snaps and nothing bounces.

### The plan

- Five boxes, numbered 01–05 in the table's own numbering (01 Versus, 02 photograph, 03 Salaread, 04 KL Metro Typing, 05 This website), arranged as in the Editorial opening's drawing. X-Ray's own 01–04 project numbering is unchanged on the stage.
- Box 01 uses the accent colour. The others are bone.
- **Where a box comes from:** a card that is on screen when the visitor presses the button is traced where it sits, then moves to its place in the plan. A card that is not on screen is drawn straight into its place. This one rule covers the header (about two cards visible), the footer (none) and phones (a single column).

### The shuttle in pieces

| Piece | Name shown | Position when apart |
|---|---|---|
| Cork | the cork | Lowest, along the shuttle's axis |
| Collar | a band of tape | Between cork and feathers |
| Feathers | sixteen feathers | In place |
| Hoops and weave | two rows of stitching | Pushed outward from the axis |
| Crown | the crown | Highest, along the axis |

The dashed flight trail appears only as the pieces close. The camera sits slightly further back while the shuttle is apart, so every piece stays inside the canvas. The shuttle does not orbit until the stage has arrived.

On screens 800px wide and narrower there is no room for leader lines: the names appear as a short list under the shuttle.

## Behaviour

- **How often:** once per browser session, remembered like the Editorial opening (with an in-memory fallback when storage is unavailable). It counts as seen as soon as it starts. Later entries use today's veil (200ms cover, 400ms reveal, particle gather, stage settle), unchanged.
- **Skipping:** a visible Skip button, placed like Editorial's. A click or tap anywhere, a scroll by the visitor, or Tab, Escape, Enter or Space also jumps to the finished stage. The press only skips: it never activates a control still hidden underneath. A skip lands in the same state as watching it through, with the wireframe emblem if the 3D has not arrived yet.
- **Focus:** the Skip button takes focus when the teardown starts. When it ends, focus moves to the stage heading, as today.
- **While it plays:** the specimen auto-cycle, idle orbit, ambient sweep and cursor window are off. The 9-second cycle starts counting when the stage arrives.
- **Slow connection:** if the 3D code has not arrived when the boxes are drawn, the drawn plan stays on screen and the teardown continues when it does. After 4 more seconds, give up: show the stage with the wireframe emblem, which fades to the particles when they arrive.
- **No WebGL:** no teardown. The visitor gets today's veil and the fallback emblem. If the failure only shows after the teardown has started, go straight to the stage with the emblem.
- **Reduced motion:** no teardown. Straight to the stage, as today. Turning reduced motion on mid-way ends it.
- **Interruptions:** hiding the tab or resizing the window ends it on the finished stage. No interruption may leave an overlay that blocks the page.
- **Screen readers:** the drawing, caption and names are decorative and hidden. Only Skip is announced, then the stage heading.
- **A different first specimen:** if the first specimen has no named pieces, the plan beats still play and box 01 opens into the ordinary particle gather.

## Approaches

| Approach | Trade-off |
|---|---|
| **A. The real 3D stage does the teardown** (chosen) | No visible handover, and the drawing covers loading. Changes the particle code, and may wait on a slow download |
| B. A separate overlay with its own flat particles, fading into the stage | Leaves the 3D code alone and never waits. Two shuttles must match exactly or the fade shows it |
| Pre-made video | Cannot hand over to a live shuttle, and must be re-recorded after design changes |

Chosen: A, because the continuity is the point of a teardown.

## How A divides

- **A light overlay** (in the first page load, no `three` import) draws the dark sheet, the boxes, the caption and the Skip button.
- **The stage** is mounted under it with its frame, panel, switcher and header held invisible until the last beat.
- **The particle canvas** learns which particles belong to which piece (the shuttle generator already writes them piece by piece), can show them apart or closed, and brings them out of the area where box 01 sits.
- **The names** follow their pieces' positions on screen.

## Constraints

- Setting up the 3D scene must not visibly freeze the drawing. (A frozen frame is what broke the first veil.)
- The Editorial load stays free of `three` and the canvas module.
- Works from 320px width with no horizontal overflow.

## Changes to the earlier X-Ray spec

- §4.2: entry is no longer always the ~600ms veil, and the two entry points differ in their first half second.
- §4.3: "the veil does not wait" still holds for the quick veil, not for the teardown, which waits as described above.

## Checks

- First entry plays the teardown. The second uses the quick veil.
- Each way of skipping lands on the finished stage with focus on its heading.
- Reduced motion, no WebGL, a delayed 3D chunk, and a hidden or resized window behave as described.
- Header, footer and phone entries each draw all five boxes.
- Existing X-Ray tests expect the quick veil and time out against a 5.7s teardown: they need to start with it marked as seen.
- By eye, at full speed: the teardown reads as one story, and the names are readable.

## Left to the builder

Component and state names, the drawing technique, easing curves, and how particles carry their piece.

## Reference

The approved moving sketch is local only: `.superpowers/brainstorm/*/content/pace.html`, second sketch. Its flat dots and timings are illustrative; this document wins where they differ.
