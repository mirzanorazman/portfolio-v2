"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  TEARDOWN_TIMING,
  interruptsOnResize,
  originRect,
  type TeardownLabel,
  type TeardownPhase,
  type ViewportRect,
} from "./teardown";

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
  /** The specimen's piece names, reported by the canvas as it opens. */
  labels: readonly TeardownLabel[];
};

type Handlers = {
  /** Switch the page underneath to X-Ray. */
  onSwap: () => void;
  loadCanvas: () => Promise<unknown>;
};

type Run = {
  state: TeardownState;
  startedAt: number;
  swapped: boolean;
  chunkLoaded: boolean;
  canvasReady: boolean;
  beat: number | undefined;
  /** Gives up on a canvas that does not report. */
  guard: number | undefined;
};

type TimedPhase = "draw" | "separate" | "hold" | "close" | "arrive";

const { drawMs, separateMs, holdMs, closeMs, arriveMs } = TEARDOWN_TIMING;

// When each beat ends, counted from `openedAt`: the clock the canvas poses by,
// so a late timer never pushes the following beats further behind it.
const ENDS_AFTER_OPEN_MS: Record<Exclude<TimedPhase, "draw">, number> = {
  separate: separateMs,
  hold: separateMs + holdMs,
  close: separateMs + holdMs + closeMs,
  arrive: separateMs + holdMs + closeMs + arriveMs,
};

// Keys that ask to move on, including the ones that would scroll the page.
const SKIP_KEYS = new Set([
  "Tab", "Escape", "Enter", " ",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End",
]);

// A click this soon after the press, and counted as a repeat, is the entry double-click.
const DOUBLE_CLICK_MS = 500;

// The skip removes the overlay, so the rest of a double-click would land on
// whatever it uncovers. Outlives the teardown; the next fresh click removes it.
function swallowRestOfClickChain(): void {
  const swallow = (event: MouseEvent) => {
    if (event.detail > 1) {
      event.preventDefault(); // on mousedown this also keeps focus on the stage heading
      event.stopPropagation();
    } else {
      window.removeEventListener("mousedown", swallow, true);
      window.removeEventListener("click", swallow, true);
    }
  };
  window.addEventListener("mousedown", swallow, true);
  window.addEventListener("click", swallow, true);
}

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
      const wait =
        phase === "draw"
          ? drawMs
          : run.state.openedAt! + ENDS_AFTER_OPEN_MS[phase] - performance.now();
      run.beat = window.setTimeout(advance, wait);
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
        state: { phase: "cover", mountCanvas: false, cards, openedAt: null, origin: null, labels: [] },
        startedAt: performance.now(),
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

  const reportLabels = useCallback(
    (labels: TeardownLabel[]) => {
      if (runRef.current) update(runRef.current, { labels });
    },
    [update],
  );

  useEffect(() => cancel, [cancel]);

  const playing = teardown !== null;

  // Every way out of the teardown. Each lands on the finished stage.
  useEffect(() => {
    if (!playing) return;
    const startSize = { width: window.innerWidth, height: window.innerHeight };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Skip on click, not pointerdown: removing the overlay on the press would
    // let the release reach the page underneath.
    const onClick = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      // The rest of a double-click on the entry button is not a skip.
      const sinceStart = performance.now() - (runRef.current?.startedAt ?? 0);
      if (event.detail > 1 && sinceStart < DOUBLE_CLICK_MS) return;
      if (event.detail > 0) swallowRestOfClickChain();
      finish();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!SKIP_KEYS.has(event.key) || event.metaKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      event.stopPropagation();
      // A held Enter would otherwise click the Skip button it has just focused.
      if (!event.repeat) finish();
    };
    const onScroll = () => {
      // The jump to the top at the swap is ours; only a scroll away from it counts.
      if (runRef.current?.swapped && window.scrollY > 2) finish();
    };
    const onResize = () => {
      const size = { width: window.innerWidth, height: window.innerHeight };
      if (interruptsOnResize(startSize, size)) finish();
    };
    const onVisibility = () => {
      if (document.hidden) finish();
    };
    const onPreference = () => {
      if (reducedMotion.matches) finish();
    };

    window.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("wheel", finish, { capture: true, passive: true });
    window.addEventListener("touchmove", finish, { capture: true, passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onPreference);

    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("wheel", finish, true);
      window.removeEventListener("touchmove", finish, true);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onPreference);
    };
  }, [playing, finish]);

  return { teardown, start, finish, cancel, reportCanvas, reportLabels };
}
