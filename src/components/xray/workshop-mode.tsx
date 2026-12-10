"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { fragments, photos, tableUpdated, type Project, type TableItem } from "@/content/workshop";
import { projectTableNumbers } from "@/components/worktable/table-plan";
import { MOTION_PROFILE } from "@/components/xray/motion-profile";
import {
  TEARDOWN_CARDS,
  hasSeenTeardown,
  rememberTeardown,
  supportsWebGL,
  type TeardownLabel,
  type ViewportRect,
} from "@/components/xray/teardown";
import { TeardownOverlay } from "@/components/xray/teardown-overlay";
import { useTeardown, type TeardownState } from "@/components/xray/use-teardown";
import { XRayStage } from "@/components/xray/xray-stage";
import { ProjectDialog } from "@/components/worktable/project-dialog";
import { Worktable } from "@/components/worktable/worktable";
import { Entrance } from "@/components/entrance";

let stageChunk: Promise<unknown> | null = null;

function loadXRayStageChunk(): Promise<unknown> {
  stageChunk ??= import("./xray-canvas").catch((error: unknown) => {
    stageChunk = null;
    throw error;
  });
  return stageChunk;
}

function warmXRayStageChunk(): void {
  void loadXRayStageChunk().catch(() => {});
}

function measureTableCards(): Array<ViewportRect | null> {
  return TEARDOWN_CARDS.map((id) => {
    const card = document.querySelector(`#table [data-assemble="${id}"]`);
    if (!card) return null;
    const { x, y, width, height } = card.getBoundingClientRect();
    return { x, y, width, height };
  });
}

export type WorkshopMode = "editorial" | "xray";

export type WorkshopModeContextValue = {
  mode: WorkshopMode;
  isTransitioning: boolean;
  enterXRay: () => void;
  exitXRay: () => void;
  veilPhase: VeilPhase;
  teardown: TeardownState | null;
  reportStageCanvas: (kind: "canvas" | "fallback") => void;
  reportStageLabels: (labels: TeardownLabel[]) => void;
  openProject: (project: Project, initialMediaIndex?: number) => void;
  replayEntrance: () => void;
  replayTeardown: () => void;
  registerReplayEntrance: (fn: () => void) => void;
};

type ControlOrigin = "masthead" | "footer";
export type VeilPhase = "idle" | "covering" | "revealing";
type PendingScroll =
  | { kind: "top" }
  | { kind: "anchor"; notebookTopBefore: number };

const WorkshopModeContext = createContext<WorkshopModeContextValue | null>(null);

export function useOptionalWorkshopMode(): WorkshopModeContextValue | null {
  return useContext(WorkshopModeContext);
}

export function useWorkshopMode(): WorkshopModeContextValue {
  const value = useContext(WorkshopModeContext);
  if (!value) {
    throw new Error("useWorkshopMode must be used within WorkshopShell");
  }
  return value;
}

const emptySubscribe = () => () => {};

function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function WorkshopShell({
  projects,
  table,
  notebookSlot,
  aboutSlot,
}: {
  projects: Project[];
  table: TableItem[];
  notebookSlot: React.ReactNode;
  aboutSlot: React.ReactNode;
}): React.JSX.Element {
  const hydrated = useHydrated();
  const [mode, setMode] = useState<WorkshopMode>("editorial");
  const [xrayStageKey, setXrayStageKey] = useState(0);
  const [veilPhase, setVeilPhase] = useState<VeilPhase>("idle");
  const [selectedProject, setSelectedProject] = useState<{
    project: Project;
    initialMediaIndex?: number;
  } | null>(null);

  const modeRef = useRef<WorkshopMode>("editorial");
  const veilPhaseRef = useRef<VeilPhase>("idle");
  const timersRef = useRef<number[]>([]);
  const rafsRef = useRef<number[]>([]);
  const pendingRevealRef = useRef(false);
  const pendingEntryFocusRef = useRef(false);
  const pendingExitFocusRef = useRef<ControlOrigin | null>(null);
  const pendingScrollRef = useRef<PendingScroll | null>(null);
  const replayFnRef = useRef<() => void>(() => {});

  const mastheadEnterRef = useRef<HTMLButtonElement>(null);
  const footerEnterRef = useRef<HTMLButtonElement>(null);

  const openProject = useCallback((project: Project, initialMediaIndex?: number) => {
    setSelectedProject({ project, initialMediaIndex });
  }, []);

  const closeProject = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const registerReplayEntrance = useCallback((fn: () => void) => {
    replayFnRef.current = fn;
  }, []);

  const replayEntrance = useCallback(() => {
    replayFnRef.current();
  }, []);

  const handleReplayFromDialog = useCallback(() => {
    setSelectedProject(null);
    window.requestAnimationFrame(() => replayFnRef.current());
  }, []);

  const handleReplayEntranceFromFooter = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    window.requestAnimationFrame(() => replayFnRef.current());
  }, []);

  const tableNumbers = useMemo(
    () =>
      projectTableNumbers(projects, table, {
        photos: new Set(photos.map((p) => p.id)),
        fragments: new Set(fragments.map((f) => f.id)),
      }),
    [projects, table],
  );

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

  const swapToXRay = useCallback(() => {
    const alreadyXRay = modeRef.current === "xray";
    modeRef.current = "xray";
    setMode("xray");
    if (alreadyXRay) {
      setXrayStageKey((prev) => prev + 1);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const {
    teardown,
    start: startTeardown,
    cancel: cancelTeardown,
    reportCanvas,
    reportLabels,
  } = useTeardown({ onSwap: swapToXRay, loadCanvas: loadXRayStageChunk });
  const teardownPhase = teardown?.phase ?? null;
  const teardownPlaying = teardown !== null;

  const enterXRay = useCallback(() => {
    if (modeRef.current === "xray" || veilPhaseRef.current !== "idle" || teardownPlaying) return;
    clearTimers();
    pendingExitFocusRef.current = null;
    pendingScrollRef.current = null;
    pendingEntryFocusRef.current = true;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      veilPhaseRef.current = "idle";
      setVeilPhase("idle");
      swapToXRay();
      return;
    }

    if (!hasSeenTeardown() && supportsWebGL()) {
      rememberTeardown();
      startTeardown(measureTableCards());
      return;
    }

    veilPhaseRef.current = "covering";
    setVeilPhase("covering");

    const swapTimer = window.setTimeout(() => {
      pendingRevealRef.current = true;
      swapToXRay();
    }, MOTION_PROFILE.veilCoverMs);

    timersRef.current = [swapTimer];
  }, [clearTimers, startTeardown, swapToXRay, teardownPlaying]);

  const replayTeardown = useCallback(() => {
    if (veilPhaseRef.current !== "idle" || teardownPlaying) return;
    clearTimers();
    pendingExitFocusRef.current = null;
    pendingScrollRef.current = null;
    pendingEntryFocusRef.current = true;

    const alreadyXRay = modeRef.current === "xray";
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      veilPhaseRef.current = "idle";
      setVeilPhase("idle");
      swapToXRay();
      if (alreadyXRay) {
        pendingEntryFocusRef.current = false;
        window.requestAnimationFrame(() => {
          document.getElementById("xray-stage-heading")?.focus({ preventScroll: true });
        });
      }
      return;
    }

    if (supportsWebGL()) {
      rememberTeardown();
      const cards = alreadyXRay ? TEARDOWN_CARDS.map(() => null) : measureTableCards();
      startTeardown(cards);
      return;
    }

    veilPhaseRef.current = "covering";
    setVeilPhase("covering");

    const swapTimer = window.setTimeout(() => {
      pendingRevealRef.current = true;
      swapToXRay();
    }, MOTION_PROFILE.veilCoverMs);

    timersRef.current = [swapTimer];
  }, [clearTimers, startTeardown, swapToXRay, teardownPlaying]);

  const handleReplayTeardownFromDialog = useCallback(() => {
    setSelectedProject(null);
    window.requestAnimationFrame(() => replayTeardown());
  }, [replayTeardown]);

  const handleReplayTeardownFromFooter = useCallback(() => {
    window.requestAnimationFrame(() => replayTeardown());
  }, [replayTeardown]);

  const exitXRayFrom = useCallback((origin?: ControlOrigin) => {
    clearTimers();
    cancelTeardown();
    pendingEntryFocusRef.current = false;
    veilPhaseRef.current = "idle";
    setVeilPhase("idle");

    if (modeRef.current === "editorial") {
      return;
    }

    const tableEl = document.getElementById("table");
    const notebookEl = document.getElementById("notebook");
    const tableBottom = tableEl?.getBoundingClientRect().bottom ?? 0;
    const pastStage = tableBottom <= 0 || (origin === "footer" && window.scrollY > 0);

    if (pastStage && notebookEl) {
      pendingScrollRef.current = {
        kind: "anchor",
        notebookTopBefore: notebookEl.getBoundingClientRect().top,
      };
    } else {
      pendingScrollRef.current = { kind: "top" };
    }

    pendingExitFocusRef.current = origin ?? null;
    modeRef.current = "editorial";
    setMode("editorial");
  }, [cancelTeardown, clearTimers]);

  const exitXRay = useCallback(() => {
    exitXRayFrom();
  }, [exitXRayFrom]);

  useLayoutEffect(() => {
    document.documentElement.dataset.mode = mode;
    document.documentElement.style.setProperty(
      "--xray-exit-fade",
      `${MOTION_PROFILE.exitFadeMs}ms`,
    );
    modeRef.current = mode;
  }, [mode]);

  useLayoutEffect(() => {
    if (teardownPhase) document.documentElement.dataset.teardown = teardownPhase;
    else delete document.documentElement.dataset.teardown;
  }, [teardownPhase]);

  useLayoutEffect(() => {
    document.documentElement.dataset.veilPhase = veilPhase;
    veilPhaseRef.current = veilPhase;

    if (mode === "xray" && veilPhase === "idle" && !teardownPlaying && pendingEntryFocusRef.current) {
      pendingEntryFocusRef.current = false;
      document.getElementById("xray-stage-heading")?.focus({ preventScroll: true });
      return;
    }

    if (mode === "editorial") {
      const scrollAction = pendingScrollRef.current;
      if (scrollAction) {
        pendingScrollRef.current = null;
        if (scrollAction.kind === "anchor") {
          const notebookEl = document.getElementById("notebook");
          if (notebookEl) {
            const notebookTopAfter = notebookEl.getBoundingClientRect().top;
            const delta = notebookTopAfter - scrollAction.notebookTopBefore;
            if (Math.abs(delta) > 0.5) {
              window.scrollBy({ top: delta, left: 0, behavior: "instant" });
            }
          }
        } else {
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      }

      const exitOrigin = pendingExitFocusRef.current;
      if (exitOrigin) {
        pendingExitFocusRef.current = null;
        if (exitOrigin === "footer") {
          footerEnterRef.current?.focus({ preventScroll: true });
        } else {
          const mastheadBtn = mastheadEnterRef.current;
          if (
            mastheadBtn &&
            mastheadBtn.getClientRects().length > 0 &&
            getComputedStyle(mastheadBtn).display !== "none"
          ) {
            mastheadBtn.focus({ preventScroll: true });
          } else {
            document.getElementById("main-content")?.focus({ preventScroll: true });
          }
        }
      }
    }
  }, [mode, veilPhase, teardownPlaying]);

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

  useEffect(() => {
    return () => {
      clearTimers();
      document.documentElement.dataset.mode = "editorial";
      delete document.documentElement.dataset.veilPhase;
      delete document.documentElement.dataset.teardown;
    };
  }, [clearTimers]);

  const contextValue = useMemo<WorkshopModeContextValue>(
    () => ({
      mode,
      isTransitioning: veilPhase !== "idle" || teardownPlaying,
      enterXRay,
      exitXRay,
      veilPhase,
      teardown,
      reportStageCanvas: reportCanvas,
      reportStageLabels: reportLabels,
      openProject,
      replayEntrance,
      replayTeardown,
      registerReplayEntrance,
    }),
    [
      mode,
      veilPhase,
      teardownPlaying,
      enterXRay,
      exitXRay,
      teardown,
      reportCanvas,
      reportLabels,
      openProject,
      replayEntrance,
      replayTeardown,
      registerReplayEntrance,
    ],
  );

  return (
    <WorkshopModeContext.Provider value={contextValue}>
      <div className="workshop-shell" inert={teardownPlaying}>
        <a className="skip-link" href="#main-content">Skip to content</a>

        <header className="masthead">
          <a className="wordmark" href="#" aria-label="Mirza home">Mirza<span>.</span></a>
          <nav aria-label="Main"><a href="#table">Table</a><a href="#notebook">Notebook</a><a href="#about">About</a></nav>
          {mode === "editorial" ? (
            <div className="masthead-note" onPointerEnter={warmXRayStageChunk}>
              <span className="masthead-note-status">
                <span className="masthead-note-dot" aria-hidden="true" />
                Kuala Lumpur · workbench
              </span>
              {hydrated && (
                <button
                  ref={mastheadEnterRef}
                  type="button"
                  className="masthead-xray-enter"
                  onFocus={warmXRayStageChunk}
                  onClick={enterXRay}
                >
                  Enter X-Ray
                </button>
              )}
            </div>
          ) : (
            hydrated && (
              <button
                type="button"
                className="masthead-xray-exit"
                onClick={() => exitXRayFrom("masthead")}
              >
                Exit X-Ray <span aria-hidden="true">×</span>
              </button>
            )
          )}
        </header>

        <main id="main-content" tabIndex={-1}>
          {mode === "editorial" ? (
            <>
              <section className="introduction" aria-labelledby="intro-heading">
                <div>
                  <h1 id="intro-heading">
                    Things I build, shoot, and keep<br className="mobile-break" />{" "}
                    <span className="intro-pencil-word">
                      tinkering
                      <svg className="intro-pencil-mark" viewBox="0 0 184 18" fill="none" aria-hidden="true" preserveAspectRatio="none">
                        <path
                          data-pencil-mark=""
                          pathLength="1"
                          strokeDasharray="1"
                          strokeDashoffset="0"
                          d="M2 12.5C38 7.5 112 5.5 182 10.5M14 15.5C64 11.8 128 11.2 174 13.8"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>{" "}
                    with.
                  </h1>
                </div>
                <p className="intro-description">Apps for friends, weekend rail toys,<br className="desktop-break" /> photographs from the road, and notes I haven&apos;t finished yet.</p>
              </section>

              <section id="table" className="table-section" aria-labelledby="table-heading">
                <div className="section-heading">
                  <h2 id="table-heading">On the table.</h2>
                  <span className="heading-rule" />
                </div>
                <Worktable projects={projects} table={table} onOpenProject={openProject} />
              </section>
            </>
          ) : (
            <XRayStage key={xrayStageKey} projects={projects} tableNumbers={tableNumbers} />
          )}

          {notebookSlot}
          {aboutSlot}
        </main>

        <footer className="site-footer">
          <div className="footer-meta">
            <span className="footer-wordmark">Mirza<span>.</span></span>
            <p>Still rearranging · Last rearranged {tableUpdated}.</p>
          </div>
          <div className="footer-end">
            {hydrated && (
              mode === "editorial" ? (
                <div className="footer-actions" onPointerEnter={warmXRayStageChunk}>
                  <button
                    type="button"
                    className="footer-replay-button"
                    data-entrance-control=""
                    onClick={handleReplayEntranceFromFooter}
                  >
                    Replay entrance <span className="footer-replay-glyph" aria-hidden="true">↺</span>
                  </button>
                  <button
                    ref={footerEnterRef}
                    type="button"
                    className="footer-xray-button"
                    onFocus={warmXRayStageChunk}
                    onClick={enterXRay}
                  >
                    Enter X-Ray
                  </button>
                </div>
              ) : (
                <div className="footer-actions">
                  <button
                    type="button"
                    className="footer-replay-button"
                    onClick={handleReplayTeardownFromFooter}
                  >
                    Replay X-Ray teardown <span className="footer-replay-glyph" aria-hidden="true">↺</span>
                  </button>
                  <button
                    type="button"
                    className="footer-xray-button"
                    onClick={() => exitXRayFrom("footer")}
                  >
                    Exit X-Ray <span aria-hidden="true">×</span>
                  </button>
                </div>
              )
            )}
            <a className="footer-top-link" href="#main-content">Back to the top <span aria-hidden="true">↑</span></a>
          </div>
        </footer>
      </div>

      <Entrance />

      <ProjectDialog
        project={selectedProject?.project ?? null}
        initialMediaIndex={selectedProject?.initialMediaIndex}
        onClose={closeProject}
        onReplayEntrance={mode === "editorial" ? handleReplayFromDialog : undefined}
        onReplayTeardown={handleReplayTeardownFromDialog}
      />

      <div
        className="xray-veil"
        data-testid="xray-veil"
        data-active={veilPhase === "idle" ? "false" : "true"}
        data-phase={veilPhase}
        aria-hidden="true"
        style={{
          "--xray-veil-cover": `${MOTION_PROFILE.veilCoverMs}ms`,
          "--xray-veil-reveal": `${MOTION_PROFILE.veilRevealMs}ms`,
        } as React.CSSProperties}
      >
        <div className="xray-veil-grid" />
      </div>

      {teardown && <TeardownOverlay teardown={teardown} />}
    </WorkshopModeContext.Provider>
  );
}
