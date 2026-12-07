# 004 — Make the reveal read as the table folding into one specimen

- **Status**: DONE (`33e40dd`); edge clipping target not met, see README
- **Commit**: 6520fdc
- **Severity**: MEDIUM
- **Category**: Missed opportunity (creative direction)
- **Estimated scope**: 2 files (`xray-canvas.tsx`, `xray-stage.tsx`); ~30 lines
- **Depends on**: **001** (needs `veilPhase` in the workshop-mode context). Run after **002**, because both add a prop to `XRayCanvas`.

## Problem

`docs/creative-direction.md` (section 5, "Two lenses") says: "X-Ray mode folds the table into a single focused specimen stage". The transition today does not say this. The page goes dark and the stage is simply there.

The project already has the right motion for a non-literal fold: the particle **condense**. Thousands of scattered points gather into one specimen (`01 Versus`), which is a many-into-one movement. The visitor does not see it, for two reasons.

1. **The condense starts when the canvas mounts, behind the opaque veil.** `src/components/xray/xray-canvas.tsx:482-487`, current:
   ```ts
         if (condenseActive) {
           condenseElapsedMs += dtMs;
           const p = clamp(condenseElapsedMs / MOTION_PROFILE.particleCondenseMs, 0, 1);
           uniforms.uCondense.value = 1 - Math.pow(1 - p, 3);
           if (p >= 1) condenseActive = false;
         }
   ```
   The clock runs from the first frame. On the warm path the canvas mounts at the swap, so a large part of the 700ms cubic ease-out (`1 - (1-p)^3`) is spent under the veil. The fastest, most visible part of the gather is hidden.

2. **The scattered cloud is a sphere.** `xray-canvas.tsx:143-147`, current:
   ```ts
       const radius = 0.42 + Math.pow(nextRand(), 0.72) * 1.18;

       const idx = i * 3;
       scatterOffsets[idx] = radius * sinPhi * Math.cos(theta);
       scatterOffsets[idx + 1] = radius * cosPhi * 0.78;
       scatterOffsets[idx + 2] = radius * sinPhi * Math.sin(theta);
   ```
   A round cloud reads as "particles appear" or "a puff". A wide, flat spread reads as "the table" (the editorial bento is a wide, low composition). Gathered into one form, it reads as "the table folds into one specimen".

## Target

- **Hold the condense until the reveal starts.** While the veil phase is `covering`, the cloud stays fully scattered (`uCondense = 0`) and the condense clock does not advance. When the phase leaves `covering`, the 700ms condense runs from zero. The visitor watches the whole gather as the veil dissolves (plan 001: 400ms `ease`) and the frame settles (plan 003).
- If the canvas mounts after the reveal has already started (cold chunk), the hold is already released, so it condenses at once. This is the same as today.
- **Widen and flatten the scatter**: x × 1.45, y factor `0.78 → 0.6`, z unchanged. These values are a starting point for a feel check, not fixed by any rule. Acceptable range: x multiplier 1.3–1.6, y factor 0.5–0.7. The cloud must not clip the stage frame edges at 1280×800 or at 375×812.
- `MOTION_PROFILE.particleCondenseMs` stays 700. The condense curve stays `1 - (1-p)^3`.
- Reduced motion is unchanged: `uCondense` starts at 1 and there is no condense.

## Repo conventions to follow

- The long-lived WebGL effect is controlled through `controllerRef.current` methods. Exemplar, `xray-canvas.tsx:910-916`:
  ```ts
  setPaused: (nextPaused: boolean) => {
    if (disposed || nextPaused === pausedState) return;
    pausedState = nextPaused;
    if (!reducedState) {
      ensureRunning();
    }
  },
  ```
  Each method has a matching ref and sync effect (`pausedRef`, and the effect at lines 966–969).
- The context hook is `useWorkshopMode()` from `@/components/xray/workshop-mode`. After plan 001 it returns `veilPhase`.

## Steps

1. **`src/components/xray/xray-canvas.tsx`: add a `holdCondense` prop.**
   - In `XRayCanvasProps` add `holdCondense?: boolean;`. Destructure it with a default: `holdCondense = false`.
   - In `type CanvasController` (lines 40–44) add `setCondenseHeld: (held: boolean) => void;`.
   - Next to `const pausedRef = useRef(paused);` add `const holdCondenseRef = useRef(holdCondense);`.
   - Next to `let condenseElapsedMs = 0;` (line 360) add `let condenseHeld = holdCondenseRef.current;`.
   - Change `if (condenseActive) {` (line 482) to `if (condenseActive && !condenseHeld) {`. Keep the body unchanged.
   - In the `controllerRef.current = { … }` object, after `setPaused`, add:
     ```ts
     setCondenseHeld: (held: boolean) => {
       if (disposed || held === condenseHeld) return;
       condenseHeld = held;
       if (!held) {
         lastFrameMs = performance.now();
         ensureRunning();
       }
     },
     ```
     Resetting `lastFrameMs` means the first condense frame does not absorb the hold time. `dtSec` is already clamped to 0.05s, but the reset keeps the first step clean.
   - Next to the other sync effects (after the `paused` effect, ~line 969) add:
     ```tsx
     useEffect(() => {
       holdCondenseRef.current = holdCondense;
       controllerRef.current?.setCondenseHeld(holdCondense);
     }, [holdCondense]);
     ```
   - `shouldKeepRunning` already returns `true` while `condenseActive` is true, so the loop keeps rendering the scattered cloud during the hold. No change is needed there.

2. **Widen the scatter.** Replace lines 146–147 (quoted above) with:
   ```ts
       scatterOffsets[idx] = radius * sinPhi * Math.cos(theta) * 1.45;
       scatterOffsets[idx + 1] = radius * cosPhi * 0.6;
   ```
   Leave the `z` line and the radius formula unchanged.

3. **`src/components/xray/xray-stage.tsx`: wire the phase.**
   - Import `useWorkshopMode` from `@/components/xray/workshop-mode` (or `./workshop-mode`, matching the file's existing relative imports such as `./motion-profile`).
     - **Circular import check**: `workshop-mode.tsx` imports `XRayStage` from this file. A type-only cycle is fine, and a runtime hook import in a cycle also works here because neither module uses the other at module-evaluation time. Run `npm run build` (see Verification) to confirm. If the build or dev server reports a cycle error, STOP and report.
   - Inside `XRayStage`, add `const { veilPhase } = useWorkshopMode();`.
   - Pass `holdCondense={veilPhase === "covering"}` to `<DynamicXRayCanvas … />`.

## Boundaries

- Do NOT change the shader (`particle-shader.ts`), `MOTION_PROFILE.particleCondenseMs`, the condense easing, the morph, or the orbit.
- Do NOT add any animation to the Editorial table (bento cards) before the veil. That is a separate decision, not part of this plan.
- Do NOT touch `workshop-mode.tsx` or `globals.css`.
- If plan 001 is not done (`useWorkshopMode()` has no `veilPhase`), STOP and report.
- If the quoted current code does not match (drift since 6520fdc), STOP and report.

## Verification

- **Mechanical**: `npm run typecheck`, `npm run lint`, `npx playwright test tests/xray.spec.ts` all pass. `npm run build` completes without circular-import warnings that mention `xray-stage` or `workshop-mode`. Running `next build` rewrites `AGENTS.md`; do not commit that change unless it already was part of the tree.
- **Feel check**:
  - Warm the chunk (hover the masthead), then enter X-Ray at 10% playback in DevTools > Animations. As the veil starts to dissolve, the particles are a wide, flat haze across the stage. They then gather into the Versus shuttle while the frame settles. The gather must be visible from its first, fastest part.
  - At normal speed the move should feel like "the table gathered into one thing". If it feels like a puff or an explosion in reverse, try the low end of the range (x 1.3, y 0.7) and report which values you settled on.
  - At 1280×800 and 375×812, no scattered particle is cut off by the stage frame edge at the start of the reveal. Use the Animations panel at 10% to pause on the first reveal frames.
  - Enter X-Ray, then quickly exit and re-enter. The condense runs fully each time and never starts already completed.
  - With reduced motion emulated, the specimen is formed at once, with no cloud.
- **Done when**: on the warm path, `uCondense` stays 0 until the veil phase becomes `revealing` and reaches 1 about 700ms later. Check by logging `uniforms.uCondense.value` temporarily and removing the log afterwards.
