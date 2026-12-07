"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TEARDOWN_TIMING, originRect, type TeardownPhase, type ViewportRect } from "./teardown";

export type TeardownState = {
  phase: TeardownPhase;
  /** The canvas mounts only at a still moment, so its setup never freezes the drawing. */
  mountCanvas: boolean;
  /** Card rects measured at the press, in the order of `TEARDOWN_CARDS`. */
  cards: ReadonlyArray<ViewportRect | null>;
  /** `performance.now()` when the boxes started to separate. */
  openedAt: number | null;
  /** Where box 01 opens. */
  origin: ViewportRect | null;
};

type Handlers = {
  /** Switch the page underneath to X-Ray. */
  onSwap: () => void;
  loadCanvas: () => Promise<unknown>;
};

type Run = {
  state: TeardownState;
  swapped: boolean;
  chunkLoaded: boolean;
  canvasReady: boolean;
  beat: number | undefined;
  /** Gives up on a canvas that does not report. */
  guard: number | undefined;
};

type TimedPhase = "draw" | "separate" | "hold" | "close" | "arrive";

const DURATION_MS: Record<TimedPhase, number> = {
  draw: TEARDOWN_TIMING.drawMs,
  separate: TEARDOWN_TIMING.separateMs,
  hold: TEARDOWN_TIMING.holdMs,
  close: TEARDOWN_TIMING.closeMs,
  arrive: TEARDOWN_TIMING.arriveMs,
};

export function useTeardown(handlers: Handlers) {
  const [teardown, setTeardown] = useState<TeardownState | null>(null);
  // The run is the source of truth: timers and canvas reports read it between renders.
  const runRef = useRef<Run | null>(null);
  const handlersRef = useRef(handlers);

  useEffect(() => {
    handlersRef.current = handlers;
  });

  const stop = useCallback((): Run | null => {
    const run = runRef.current;
    if (!run) return null;
    window.clearTimeout(run.beat);
    window.clearTimeout(run.guard);
    runRef.current = null;
    setTeardown(null);
    return run;
  }, []);

  const finish = useCallback(() => {
    const run = stop();
    if (run && !run.swapped) handlersRef.current.onSwap();
  }, [stop]);

  const cancel = useCallback(() => {
    stop();
  }, [stop]);

  const update = useCallback((run: Run, patch: Partial<TeardownState>) => {
    run.state = { ...run.state, ...patch };
    setTeardown(run.state);
  }, []);

  const waitForCanvas = useCallback(
    (run: Run) => {
      run.guard = window.setTimeout(finish, TEARDOWN_TIMING.waitLimitMs);
    },
    [finish],
  );

  const playRef = useRef<(run: Run, phase: TimedPhase) => void>(() => {});
  const play = useCallback(
    (run: Run, phase: TimedPhase) => {
      window.clearTimeout(run.guard);
      if (phase === "separate") {
        const layer = document.querySelector(".xray-canvas-layer")?.getBoundingClientRect();
        update(run, { phase, openedAt: performance.now(), origin: layer ? originRect(layer) : null });
      } else {
        update(run, { phase });
      }

      const advance = () => {
        if (phase === "arrive") {
          finish();
        } else if (phase !== "draw") {
          playRef.current(run, phase === "separate" ? "hold" : phase === "hold" ? "close" : "arrive");
        } else if (run.canvasReady) {
          playRef.current(run, "separate");
        } else {
          update(run, { phase: "wait", mountCanvas: run.chunkLoaded });
          waitForCanvas(run);
        }
      };
      run.beat = window.setTimeout(advance, DURATION_MS[phase]);
    },
    [finish, update, waitForCanvas],
  );

  useEffect(() => {
    playRef.current = play;
  }, [play]);

  const start = useCallback(
    (cards: ReadonlyArray<ViewportRect | null>) => {
      if (runRef.current) return;
      const run: Run = {
        state: { phase: "cover", mountCanvas: false, cards, openedAt: null, origin: null },
        swapped: false,
        chunkLoaded: false,
        canvasReady: false,
        beat: undefined,
        guard: undefined,
      };
      runRef.current = run;
      setTeardown(run.state);

      handlersRef.current.loadCanvas().then(
        () => {
          run.chunkLoaded = true;
          if (runRef.current === run && run.state.phase === "wait") update(run, { mountCanvas: true });
        },
        () => {
          // The guard ends a teardown whose canvas cannot load.
        },
      );

      run.beat = window.setTimeout(() => {
        run.swapped = true;
        handlersRef.current.onSwap();
        if (run.chunkLoaded) {
          update(run, { mountCanvas: true });
          waitForCanvas(run);
        } else {
          play(run, "draw");
        }
      }, TEARDOWN_TIMING.coverMs);
    },
    [play, update, waitForCanvas],
  );

  const reportCanvas = useCallback(
    (kind: "canvas" | "fallback") => {
      const run = runRef.current;
      if (!run) return;
      if (kind === "fallback") {
        finish();
        return;
      }
      run.canvasReady = true;
      if (run.state.phase === "cover" && run.swapped) play(run, "draw");
      else if (run.state.phase === "wait") play(run, "separate");
    },
    [finish, play],
  );

  useEffect(() => cancel, [cancel]);

  return { teardown, start, finish, cancel, reportCanvas };
}
