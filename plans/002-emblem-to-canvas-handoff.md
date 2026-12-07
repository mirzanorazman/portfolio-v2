# 002 — Fade from the placeholder emblem to the particle canvas instead of cutting

- **Status**: DONE (`953ce74`)
- **Commit**: 6520fdc
- **Severity**: MEDIUM
- **Category**: Missed opportunity / Cohesion
- **Estimated scope**: 3 files (`xray-stage.tsx`, `xray-canvas.tsx`, `globals.css`); ~40 lines
- **Depends on**: none (can run before or after 001; run before 004)

## Problem

When the 3D chunk is not loaded yet (the first X-Ray entry on touch devices, where hover warm-up does not help, or any entry without hover/focus warm-up), the X-Ray Stage shows a static SVG wireframe emblem as the `next/dynamic` loading component. When the chunk arrives, Next unmounts the emblem and mounts the canvas in the same commit. That is a hard cut.

Measured on the dev server (cold chunk): the emblem was visible from 239ms to 595ms after the click. The veil had fully lifted by about 450ms. At about 595ms the emblem disappeared in one frame and the particle cloud appeared. The visitor watches the placeholder, then sees it snap to something else.

`src/components/xray/xray-stage.tsx:42-52`, current:

```tsx
const ActiveProjectContext = createContext<string>("versus");

function XRayCanvasLoading(): React.JSX.Element {
  const projectId = useContext(ActiveProjectContext);
  return <XRayEmblem projectId={projectId} />;
}

const DynamicXRayCanvas = dynamic(() => import("./xray-canvas"), {
  ssr: false,
  loading: XRayCanvasLoading,
});
```

`src/components/xray/xray-stage.tsx:307-315`, current:

```tsx
        <div className="xray-canvas-layer">
          <ActiveProjectContext.Provider value={activeProject.id}>
            <DynamicXRayCanvas
              activeProjectId={activeProject.id}
              reducedMotion={reducedMotion}
              paused={paused}
            />
          </ActiveProjectContext.Provider>
        </div>
```

The design spec is explicit that the veil must not wait for the chunk. That decision stays. Only the handoff changes.

## Target

- The emblem is rendered as an underlay inside `.xray-canvas-layer`, beneath the canvas. It does not depend on `next/dynamic`'s loading slot.
- When the canvas has drawn and presented its first frame, the underlay fades out: `opacity` 1 → 0 over **250ms `var(--ease-out)`** (`cubic-bezier(0.23, 1, 0.32, 1)`), then `visibility: hidden`. The canvas clears to transparent (`setClearColor(0x000000, 0)`), so the particle cloud condenses over the fading wireframe.
- If WebGL fails, `XRayCanvas` already renders its own fallback emblem (`data-testid="xray-webgl-fallback"`). In that case the underlay is removed at once, so two emblems are never shown.
- If the chunk is warm, the handoff happens under the opaque veil and nobody sees it. That is fine.

Target CSS (new rules):

```css
.xray-emblem-underlay { position: absolute; inset: 0; pointer-events: none; opacity: 1; transition: opacity 250ms var(--ease-out), visibility 0s linear 250ms; }
.xray-emblem-underlay[data-hidden="true"] { opacity: 0; visibility: hidden; }
```

## Repo conventions to follow

- Props reach the long-lived WebGL effect through refs synced in small effects. Exemplar, `xray-canvas.tsx:956-959`:
  ```tsx
  useEffect(() => {
    activeProjectIdRef.current = activeProjectId;
    controllerRef.current?.setProject(activeProjectId);
  }, [activeProjectId]);
  ```
- The existing emblem placement rule `@media (min-width: 801px) { .xray-canvas-layer .xray-emblem { padding-bottom: 130px; } }` (`globals.css:403-405`) is a descendant selector. It still matches inside the new wrapper. Keep it.
- Easing token: `--ease-out` in `globals.css:8`.

## Steps

1. **`src/components/xray/xray-canvas.tsx`: add an `onReady` prop.**
   - In `XRayCanvasProps` (lines 18–22) add:
     ```ts
     onReady?: (kind: "canvas" | "fallback") => void;
     ```
   - Destructure `onReady` in the component signature next to `paused`.
   - After `const pausedRef = useRef(paused);` (line 182) add `const onReadyRef = useRef(onReady);`, and next to the other sync effects (around lines 956–969) add:
     ```tsx
     useEffect(() => {
       onReadyRef.current = onReady;
     }, [onReady]);
     ```
   - In the WebGL-failure branch of the main effect, current:
     ```tsx
       const failTimer = window.setTimeout(() => setWebglFallback(true), 0);
     ```
     change it to:
     ```tsx
       const failTimer = window.setTimeout(() => {
         setWebglFallback(true);
         onReadyRef.current?.("fallback");
       }, 0);
     ```
   - At the "Initial render / RAF kickoff" block (current code below), add a ready signal one frame after the first render, so the first frame has been presented:
     ```tsx
     // Initial render / RAF kickoff
     renderFrame();
     if (!reducedState) {
       ensureRunning();
     }
     ```
     becomes:
     ```tsx
     // Initial render / RAF kickoff
     renderFrame();
     if (!reducedState) {
       ensureRunning();
     }
     const readyRaf = window.requestAnimationFrame(() => {
       if (!disposed) onReadyRef.current?.("canvas");
     });
     ```
     In that effect's cleanup (it starts with `disposed = true;`), add `window.cancelAnimationFrame(readyRaf);` right after `disposed = true;`.

2. **`src/components/xray/xray-stage.tsx`: render the underlay and drop the loading slot.**
   - Replace lines 42–52 (quoted above) with:
     ```tsx
     const DynamicXRayCanvas = dynamic(() => import("./xray-canvas"), {
       ssr: false,
       loading: () => null,
     });
     ```
   - Remove `createContext` and `useContext` from the React import if nothing else in the file uses them. Check with a search before removing.
   - Inside the `XRayStage` component, next to its other `useState` calls, add:
     ```tsx
     const [canvasReady, setCanvasReady] = useState<"pending" | "canvas" | "fallback">("pending");
     ```
     If `useState` is not yet imported, add it to the existing React import.
   - Replace the `.xray-canvas-layer` block (lines 307–315, quoted above) with:
     ```tsx
     <div className="xray-canvas-layer">
       {canvasReady !== "fallback" && (
         <div
           className="xray-emblem-underlay"
           data-hidden={canvasReady === "canvas" ? "true" : "false"}
           aria-hidden="true"
         >
           <XRayEmblem projectId={activeProject.id} />
         </div>
       )}
       <DynamicXRayCanvas
         activeProjectId={activeProject.id}
         reducedMotion={reducedMotion}
         paused={paused}
         onReady={setCanvasReady}
       />
     </div>
     ```
     The underlay comes first in the DOM, so the canvas shell paints above it.

3. **`src/app/globals.css`**: add the two **Target** rules directly after the `.xray-canvas-layer { … }` rule (line 249).

## Boundaries

- Do NOT make the veil wait for the chunk.
- Do NOT change `XRayEmblem` itself, the WebGL fallback markup in `xray-canvas.tsx`, or the condense animation.
- Do NOT touch `workshop-mode.tsx`.
- Do NOT add dependencies.
- If the quoted current code does not match (drift since 6520fdc), STOP and report.

## Verification

- **Mechanical**: `npm run typecheck`, `npm run lint`, `npx playwright test tests/xray.spec.ts` all pass. The WebGL-fallback test checks `getByTestId("xray-webgl-fallback").getByTestId("xray-emblem")`; it must still pass. Confirm that only one `[data-testid="xray-emblem"]` is in the DOM in the fallback case.
- **Feel check (cold path)**:
  - In DevTools > Network, enable "Disable cache" and set throttling to "Fast 4G". Reload. Do NOT hover the masthead (no warm-up). Scroll to the footer and click "Switch on X-Ray".
  - The veil lifts onto the wireframe emblem. When the chunk arrives, the emblem dissolves over ~250ms while the particle cloud condenses on top of it. There is no single-frame swap.
  - At 10% playback in the Animations panel, the emblem's opacity drops smoothly. It never flashes off and on.
  - If the double exposure of wireframe and particles reads as muddy, report it rather than retuning. The optional mask for this is `filter: blur(2px)` on the underlay while it fades, which is a decision for the reviewer.
- **Feel check (warm path)**: hover the masthead first, then enter. Nothing visible changes compared with before this plan.
- **Done when**: on the cold path no frame swaps the emblem for the canvas abruptly, and all tests pass.
