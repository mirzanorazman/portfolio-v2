# 003 — Settle the stage frame and Making-Of panel in as the veil lifts

- **Status**: DONE
- **Commit**: 6520fdc
- **Severity**: LOW
- **Category**: Missed opportunity (spec gap)
- **Estimated scope**: 1 file (`src/app/globals.css`); ~15 lines
- **Depends on**: **001** (needs `data-veil-phase` on `<html>` and the reveal phase starting after the stage has painted)

## Problem

The X-Ray design spec (`docs/superpowers/specs/2026-12-06-xray-mode-design.md:66`) says the veil "lifts directly onto the centered 3D stage as the particles condense … and the hairline frame and Making-Of caption settle in". In the code, nothing on the stage moves when the veil lifts. The only entrance animation is the Making-Of prose keyframe at `globals.css:271`:

```css
.xray-making-body { animation: xrayProseEnter 180ms var(--ease-out) both; }
```

It starts when the stage mounts. That is behind the opaque veil, so it is mostly finished before anyone can see it. The reveal therefore has no direction: everything is simply there.

The creative direction (`docs/creative-direction.md`, section 7) names "Assemble — objects entering, arranging themselves and settling into a composition" and "Reveal — stepping through the darkroom veil into X-Ray". A small settle of the frame and panels gives the reveal that sense of arrival.

## Target

While `<html data-veil-phase="covering">` is set, the stage mounts in a slightly offset state. When the phase leaves `covering` (the reveal starts), it transitions to rest. Transform and opacity only.

| element | start state (during `covering`) | transition to rest |
|---|---|---|
| `.xray-stage-frame` | `transform: translateY(12px) scale(0.985)` | `transform 600ms var(--ease-out)` |
| `.xray-making-of` | `opacity: 0; transform: translateY(8px)` | `opacity 300ms var(--ease-out) 80ms, transform 500ms var(--ease-out) 80ms` |
| `.xray-stage-controls` | `opacity: 0; transform: translateY(8px)` | `opacity 300ms var(--ease-out) 140ms, transform 500ms var(--ease-out) 140ms` |

`--ease-out` is `cubic-bezier(0.23, 1, 0.32, 1)` (`globals.css:8`). The 60ms gap between the two panels is a stagger, so the HUD arrives after the frame instead of all at once. These durations are above the usual 300ms UI budget on purpose. This is a rare scene change on a portfolio page, and the reveal itself is 400ms.

The transitions must sit on the **base** rules, not on a `[data-veil-phase="revealing"]` selector. Phase goes `revealing → idle` after 400ms. If the transition were declared only under `revealing`, the 500–600ms settle would be cut off at that moment.

## Repo conventions to follow

- Mode/phase-scoped CSS hangs off attributes on `<html>`, e.g. `html[data-mode="xray"] .notebook-entry { … }` at `globals.css:385`.
- `.xray-making-of` already has a transition (`globals.css:269`): `transition: border-color 200ms var(--ease-out), background-color 200ms var(--ease-out);`. Extend that list. Do not replace it.

## Steps

1. In `src/app/globals.css`, add a transition to `.xray-stage-frame` (rule starting at line 188). Add this declaration inside the existing rule:
   ```css
   transition: transform 600ms var(--ease-out);
   ```
2. In `.xray-making-of` (line 262), change
   ```css
   transition: border-color 200ms var(--ease-out), background-color 200ms var(--ease-out);
   ```
   to
   ```css
   transition: border-color 200ms var(--ease-out), background-color 200ms var(--ease-out), opacity 300ms var(--ease-out) 80ms, transform 500ms var(--ease-out) 80ms;
   ```
3. In `.xray-stage-controls` (line 297), add inside the existing rule:
   ```css
   transition: opacity 300ms var(--ease-out) 140ms, transform 500ms var(--ease-out) 140ms;
   ```
4. Directly after the `.xray-stage-controls { … }` rule, add the start states:
   ```css
   html[data-veil-phase="covering"] .xray-stage-frame { transform: translateY(12px) scale(0.985); }
   html[data-veil-phase="covering"] .xray-making-of,
   html[data-veil-phase="covering"] .xray-stage-controls { opacity: 0; transform: translateY(8px); }
   ```
5. Do not add a reduced-motion override. The global rule at `globals.css:622-625` already sets `transition: none !important` under `prefers-reduced-motion: reduce`, and the reduced-motion entry path never sets `covering`.

## Boundaries

- Do NOT edit any `.tsx` file.
- Do NOT animate `top`, `margin`, `height`, or anything other than `transform` and `opacity`.
- Do NOT touch `.xray-making-body` / `xrayProseEnter`. That keyframe runs on tab switches and stays as is.
- Do NOT touch the mobile overrides at `globals.css:507-513` and `594-600`. The selectors above apply at all widths, which is intended.
- If `data-veil-phase` does not exist on `<html>` (plan 001 not done), STOP and report.

## Verification

- **Mechanical**: `npm run lint` passes. `npx playwright test tests/xray.spec.ts` passes. Tests that click tabs or the cycle toggle right after the veil settles must not be blocked: the panels are interactive during the settle because opacity does not block pointer events.
- **Feel check**:
  - At 10% playback in DevTools > Animations, enter X-Ray. As the veil dissolves, the frame rises ~12px and grows to full size. The Making-Of panel follows, then the specimen controls, each rising 8px and fading in. The motion reads as one settle, not three separate events.
  - At normal speed, the settle should be felt rather than noticed. If it reads as "bouncy" or "floaty", report it. Do not change the values.
  - At 375px width (DevTools device mode), the controls sit above the Making-Of panel (`order: -1`) but still arrive 60ms after it. Confirm this does not look wrong; if it does, report it.
  - With `prefers-reduced-motion: reduce` emulated, entering shows the stage at rest at once.
- **Done when**: the three elements visibly settle during the reveal and rest at `transform: none` / `opacity: 1` after it.
