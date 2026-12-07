# Animation plans — X-Ray darkroom veil

Written by `improve-animations` at commit `6520fdc`, from a frame-by-frame trace of the veil on the dev server (2026-12-08).

**The problem in one line:** the veil swaps Editorial for X-Ray and starts its reveal in the same React commit. The heavy stage mount freezes that frame, and the strong ease-out curve finishes most of the fade inside the freeze. The reveal reads as a cut, and the "fold" in the creative direction is never seen.

| # | Plan | Severity | Status | Depends on |
|---|---|---|---|---|
| 001 | [Rebuild the darkroom veil timeline](001-veil-timeline.md) | HIGH | DONE (`990d65e`) | — |
| 002 | [Fade from the placeholder emblem to the canvas](002-emblem-to-canvas-handoff.md) | MEDIUM | DONE (`953ce74`) | — |
| 003 | [Settle the stage frame and Making-Of panel in](003-stage-settle-on-reveal.md) | LOW | DONE | 001 |
| 004 | [Make the reveal read as the table folding in](004-reveal-reads-as-fold.md) | MEDIUM | DONE (`33e40dd`) | 001 (run after 002) |

## Execution order

1. **001**: everything else depends on its `veilPhase` (context + `<html data-veil-phase>`) and on the reveal starting after the stage paints.
2. **002**: independent, but it adds a prop to `XRayCanvas`. Do it before 004 so the two edits don't collide.
3. **004**: holds the particle condense until the reveal, which is the fold.
4. **003**: CSS-only settle. Do it last, so you can judge it with the fold already in place; drop it if the fold alone is enough.

Run the plans one at a time. 002 and 004 both edit `xray-canvas.tsx` and `xray-stage.tsx`.

## Notes

- 004 shipped the starting scatter values (x 1.45, y 0.6). Its "no clipping" target is not met: with the cloud fully scattered, about 1.7% of particles fall above the canvas at 1280×800 and 3.8% past the sides at 375×812. No value in the allowed range reaches zero (the old scatter clipped too).
- 001 changes a value pinned in the spec: the enter transition goes from ~450ms to ~600ms (200ms cover + 400ms reveal). The plan updates the spec line too.
- The original finding about the veil grid's invisible `scale(1.02)` is folded into 001 (same CSS rule block).
- Not planned: the exit (X-Ray → Editorial) swaps content instantly and only crossfades colours. It wasn't audited here.
- Not planned: a literal "gather" of the Editorial bento cards before the veil. 004 expresses the fold on the X-Ray side only.
