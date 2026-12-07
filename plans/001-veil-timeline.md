# 001 — Rebuild the darkroom veil timeline so the reveal is visible

- **Status**: DONE — merged into `docs/xray-mode-spec` as `990d65e`
- **Commit**: 6520fdc
- **Severity**: HIGH
- **Category**: Interruptibility / Easing & duration (also folds in the veil-grid cleanup)
- **Estimated scope**: 3 source files + 1 spec doc line; ~60 lines changed

## Problem

Entering X-Ray runs a "darkroom veil": a full-screen dark sheet covers the page, the page swaps from Editorial to X-Ray behind it, then the sheet fades away. The fade-away (the "reveal") is never seen. It reads as a cut.

Measured in the browser on the dev server, with the 3D chunk already cached (opacity of the veil per frame):

| time after click | veil opacity | what happens |
|---|---|---|
| 0–100ms | 0 → 0.95 | cover |
| 100–226ms | ~1.00 | nothing moves |
| 226ms | 1.00 | mode swap commits; main thread blocked one 45ms frame |
| 272ms | 0.84 → 0.35 (2ms apart) | first visible reveal frame is already 65% faded |
| 302ms | 0.12 | reveal is effectively over |

There are three causes.

**1. The reveal starts in the same React commit as the heavy mode swap.** `src/components/xray/workshop-mode.tsx:120-126`, current:

```tsx
    const swapTimer = window.setTimeout(() => {
      modeRef.current = "xray";
      veilPhaseRef.current = "revealing";
      setMode("xray");
      setVeilPhase("revealing");
      window.scrollTo({ top: 0, behavior: "instant" });
    }, midpointMs);
```

`setMode("xray")` unmounts the Worktable and mounts the X-Ray Stage and WebGL canvas. That is a long task. `setVeilPhase("revealing")` in the same commit starts the opacity transition, so the frames of the fade that fall inside the long task are lost.

**2. The reveal uses a curve and duration that front-load the change.** `src/app/globals.css:411`, current:

```css
.xray-veil { position: fixed; inset: 0; z-index: 40; overflow: hidden; background: #0b0c0e; opacity: 0; pointer-events: none; transition: opacity var(--xray-veil-half, 225ms) var(--ease-out); }
```

Both halves use 225ms of `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`. On this curve, 73% of the change happens in the first 50ms. That is correct for the cover (instant response to the click). It is wrong for the reveal, which is the payoff of a rare, once-per-visit scene change. The veil colour `#0b0c0e` is the same as the X-Ray `--paper`, so the reveal is a pure brightness change across the whole screen. A brightness change should use `ease`.

**3. The veil grid animates where nobody can see it.** `src/app/globals.css:412-416`, current:

```css
.xray-veil-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(208, 218, 232, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(208, 218, 232, 0.045) 1px, transparent 1px); background-size: 32px 32px; transform: scale(1.02); transition: transform var(--xray-veil-half, 225ms) var(--ease-out); }
.xray-veil[data-active="true"][data-phase="covering"] { opacity: 1; pointer-events: auto; }
.xray-veil[data-active="true"][data-phase="covering"] .xray-veil-grid { transform: scale(1); }
.xray-veil[data-active="true"][data-phase="revealing"] { opacity: 0; pointer-events: none; }
.xray-veil[data-active="true"][data-phase="revealing"] .xray-veil-grid { transform: scale(1); }
```

The grid lines are 4.5% alpha. The `scale(1.02) → 1` runs while the veil is still fading in, so it cannot be seen. It also does not move during the reveal. It costs a full-viewport transformed layer for nothing. Keep the grid as a static texture.

## Target

New timeline (no reduced motion):

| phase | duration | curve | notes |
|---|---|---|---|
| `covering` | 200ms | `var(--ease-out)` = `cubic-bezier(0.23, 1, 0.32, 1)` | unchanged feel: instant response |
| swap | at 200ms | — | `setMode("xray")` + scroll to top. Veil stays `covering` (opaque). |
| wait for paint | 2 × `requestAnimationFrame` after the X-Ray commit (fallback: 250ms timer) | — | the heavy commit and its first paint happen under the opaque veil |
| `revealing` | 400ms | `ease` = `cubic-bezier(0.25, 0.1, 0.25, 1)` | first frame ~2%, half at ~120ms, 80% at 200ms |
| `idle` | — | — | 400ms after reveal start; focus moves to `#xray-stage-heading` (existing behaviour) |

Felt duration: about 200ms + 1–2 frames + 400ms ≈ 620ms. This replaces the spec's "~450ms". The extra time goes into the visible reveal, not into a black hold.

Target CSS (replaces lines 411–416 exactly):

```css
.xray-veil { position: fixed; inset: 0; z-index: 40; overflow: hidden; background: #0b0c0e; opacity: 0; pointer-events: none; transition: opacity var(--xray-veil-reveal, 400ms) ease; }
.xray-veil-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(208, 218, 232, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(208, 218, 232, 0.045) 1px, transparent 1px); background-size: 32px 32px; }
.xray-veil[data-phase="covering"] { opacity: 1; pointer-events: auto; transition: opacity var(--xray-veil-cover, 200ms) var(--ease-out); }
```

How this works: the `transition` that applies is the one on the destination state. Going into `covering` uses 200ms `--ease-out`. Leaving `covering` (to `revealing` or `idle`) uses the base rule's 400ms `ease`. Both are CSS transitions, so they retarget mid-flight when interrupted. Do not use keyframes.

## Repo conventions to follow

- Motion constants live in `src/components/xray/motion-profile.ts` (`MOTION_PROFILE`) and are passed to CSS as custom properties from `workshop-mode.tsx`. The exemplar is the existing `--xray-veil-half` inline style at `workshop-mode.tsx:353`.
- The strong ease-out token is `--ease-out` in `src/app/globals.css:8`. Do not add a new token for `ease`; it is a CSS keyword.
- Timers are tracked in `timersRef` and cancelled by `clearTimers()` (`workshop-mode.tsx:90-95`). Cancel new `requestAnimationFrame` ids the same way.

## Steps

1. **`src/components/xray/motion-profile.ts`**
   - In the type `MotionProfile`, replace `veilEnterMs: number;` with three fields:
     ```ts
     veilCoverMs: number;
     veilRevealMs: number;
     veilEnterMs: number;
     ```
   - In `MOTION_PROFILE`, replace `veilEnterMs: 450,` with:
     ```ts
     veilCoverMs: 200,
     veilRevealMs: 400,
     veilEnterMs: 600, // veilCoverMs + veilRevealMs; tests fast-forward by this
     ```
   - In the doc comment at line 12, replace `` `veilEnterMs` (450) `` with `` `veilCoverMs` (200), `veilRevealMs` (400), `veilEnterMs` (600 total) ``.

2. **`src/components/xray/workshop-mode.tsx`: export the phase type and add refs.**
   - Change line 40 to `export type VeilPhase = "idle" | "covering" | "revealing";`.
   - Add `veilPhase: VeilPhase;` to `WorkshopModeContextValue` (lines 32–37).
   - After `const timersRef = useRef<number[]>([]);` (line 82) add:
     ```ts
     const rafsRef = useRef<number[]>([]);
     const pendingRevealRef = useRef(false);
     ```
   - Replace `clearTimers` (lines 90–95) with:
     ```ts
     const clearTimers = useCallback(() => {
       for (const timer of timersRef.current) {
         window.clearTimeout(timer);
       }
       timersRef.current = [];
       for (const raf of rafsRef.current) {
         window.cancelAnimationFrame(raf);
       }
       rafsRef.current = [];
       pendingRevealRef.current = false;
     }, []);
     ```

3. **`enterXRay`: swap only, no reveal.** Replace lines 114–133 (from `const totalMs = …` to `timersRef.current = [swapTimer, settleTimer];`) with:
   ```ts
   veilPhaseRef.current = "covering";
   setVeilPhase("covering");

   const swapTimer = window.setTimeout(() => {
     modeRef.current = "xray";
     pendingRevealRef.current = true;
     setMode("xray");
     window.scrollTo({ top: 0, behavior: "instant" });
   }, MOTION_PROFILE.veilCoverMs);

   timersRef.current = [swapTimer];
   ```
   Leave the reduced-motion branch above it (lines 104–112) unchanged.

4. **Start the reveal after the X-Ray commit has painted.** Add this effect directly after the `useLayoutEffect` that ends at line 224 (`}, [mode, veilPhase]);`):
   ```ts
   useEffect(() => {
     if (mode !== "xray" || !pendingRevealRef.current) return;
     pendingRevealRef.current = false;

     let started = false;
     const startReveal = () => {
       if (started) return;
       started = true;
       veilPhaseRef.current = "revealing";
       setVeilPhase("revealing");
       const settleTimer = window.setTimeout(() => {
         veilPhaseRef.current = "idle";
         setVeilPhase("idle");
       }, MOTION_PROFILE.veilRevealMs);
       timersRef.current.push(settleTimer);
     };

     const outerRaf = window.requestAnimationFrame(() => {
       rafsRef.current.push(window.requestAnimationFrame(startReveal));
     });
     rafsRef.current.push(outerRaf);
     // Safety net: throttled or backgrounded tabs may delay rAF; never strand the veil.
     timersRef.current.push(window.setTimeout(startReveal, 250));
   }, [mode]);
   ```
   This must be `useEffect`, not `useLayoutEffect`. It must run after the commit, and the two frames must land after the first X-Ray paint.

5. **`exitXRayFrom`**: no change is needed. It already calls `clearTimers()`, which now also cancels the rAFs and clears `pendingRevealRef`. Confirm that `clearTimers()` is still its first statement.

6. **Expose the phase on `<html>` and in context.**
   - In the `useLayoutEffect` at lines 178–224, add this as its first line, before `veilPhaseRef.current = veilPhase;`:
     ```ts
     document.documentElement.dataset.veilPhase = veilPhase;
     ```
     Plans 003 and 004 use this attribute and the context field.
   - In the unmount cleanup effect (lines 226–231), add `delete document.documentElement.dataset.veilPhase;` next to the `dataset.mode` reset.
   - In `contextValue` (lines 233–241), add `veilPhase,` to the object. `veilPhase` is already in the dependency array.

7. **Pass the new durations to CSS.** Replace line 243 (`const veilHalfMs = …`) with nothing (delete it). Replace the veil's `style` prop at line 353 with:
   ```tsx
   style={{
     "--xray-veil-cover": `${MOTION_PROFILE.veilCoverMs}ms`,
     "--xray-veil-reveal": `${MOTION_PROFILE.veilRevealMs}ms`,
   } as React.CSSProperties}
   ```
   Keep `data-active` and `data-phase` on the veil element exactly as they are. Tests read `data-active`.

8. **`src/app/globals.css`**: replace lines 411–416 (the six `.xray-veil…` rules quoted in Problem) with the three rules in **Target**.

9. **Spec doc**: in `docs/superpowers/specs/2026-12-06-xray-mode-design.md` line 66, replace `~450ms darkroom transition` with `~600ms darkroom transition (200ms cover, swap behind the opaque veil once the stage has painted, 400ms reveal)`. Change no other text.

## Boundaries

- Do NOT touch the exit path's timing (`exitFadeMs`, the `--xray-exit-fade` rules at `globals.css:22-29`).
- Do NOT touch `xray-stage.tsx`, `xray-canvas.tsx`, or `entrance.tsx`. `entrance.tsx` reads `isTransitioning`, which keeps the same meaning.
- Do NOT change the reduced-motion branch of `enterXRay`, or the global reduced-motion rule at `globals.css:622-625`.
- Do NOT add dependencies. Do NOT use `@keyframes` for the veil.
- If any quoted "current" code does not match what you find (the code drifted since commit 6520fdc), STOP and report. Do not improvise.

## Verification

- **Mechanical**: `npm run typecheck` and `npm run lint` pass. `npx playwright test tests/xray.spec.ts` passes. In particular, check `rapid double-toggling mid-veil never strands a blocking overlay` and `auto-cycle pauses while the Making-Of panel is hovered or focused`, which fast-forwards the clock by `MOTION_PROFILE.veilEnterMs + 100`. If that clock test fails only because the veil has not settled, change its fast-forward to `MOTION_PROFILE.veilEnterMs + 300` and report that change.
- **Frame trace**: with the dev server running, open the page. Skip the entrance. Hover the masthead note to warm the chunk. Run this in the console, then click "Enter X-Ray" within 1s:
  ```js
  const v=document.querySelector('[data-testid=xray-veil]');const s=[];const t0=performance.now();(function f(){s.push([Math.round(performance.now()-t0),(+getComputedStyle(v).opacity).toFixed(2),v.dataset.phase]);if(performance.now()-t0<2500)requestAnimationFrame(f)})();setTimeout(()=>console.table(s.filter(r=>r[2]!=="idle")),2600);
  ```
  Expected: opacity is 1.00 when the phase becomes `revealing`. No two consecutive `revealing` samples differ by more than 0.15. At least 15 `revealing` samples fall between 0.95 and 0.05.
- **Feel check**:
  - In Chrome DevTools > Animations, set playback to 10% and enter X-Ray. The page goes dark quickly. The X-Ray Stage then comes up out of the dark as a smooth dissolve, with no single-frame jump.
  - Enter from the footer button. The scroll jump to the top is never visible.
  - Spam: click Enter X-Ray, then Exit X-Ray within 150ms. The veil never sticks opaque and the final mode is Editorial. Repeat with the exit at ~300ms, after the swap and before the reveal.
  - In DevTools > Rendering, emulate `prefers-reduced-motion: reduce`. Entering is instant, with no veil.
- **Done when**: the frame trace meets the expectations above, all `tests/xray.spec.ts` tests pass, and `.xray-veil-grid` has no `transform` or `transition`.
