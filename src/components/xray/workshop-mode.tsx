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
import type { NoteSummary } from "@/content/note-types";
import { fragments, photos, type Project, type TableItem } from "@/content/workshop";
import { SiteFooter, SiteHeader } from "@/components/site-frame";
import { useWorkshopSession } from "@/components/workshop-session";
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
import { TableStrip, editorialStripItems } from "@/components/worktable/table-strip";
import { Entrance } from "@/components/entrance";
import { IntroHeadline } from "@/components/intro-headline";

let stageChunk: Promise<unknown> | null = null;

/** Fixed for the page, so the strip's scroll effect is not rebuilt on every render. */
const stripItems = editorialStripItems();
const stripVisibleWhen = { after: "#table-heading", until: "#table" };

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

/** The website tile's map, as the rectangle the X-Ray veil opens out of. */
function measureWebsiteMap(): ViewportRect | null {
  const map = document.getElementById("website-map");
  if (!map) return null;
  const { x, y, width, height } = map.getBoundingClientRect();
  if (width === 0 || height === 0) return null;
  return { x, y, width, height };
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
  enterXRay: (origin?: ControlOrigin) => void;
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

type ControlOrigin = "masthead" | "footer" | "website";
export type VeilPhase = "idle" | "covering" | "revealing";
type PendingScroll =
  | { kind: "top" }
  | { kind: "anchor"; notebookTopBefore: number }
  | { kind: "website"; scrollY: number };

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

type WorkshopShellProps = {
  projects: Project[];
  table: TableItem[];
  story?: NoteSummary;
  notebookSlot: React.ReactNode;
  aboutSlot: React.ReactNode;
};

export function WorkshopShell(props: WorkshopShellProps): React.JSX.Element {
  const { visitNumber } = useWorkshopSession();
  return <WorkshopShellContent key={visitNumber} {...props} />;
}

function WorkshopShellContent({
  projects,
  table,
  story,
  notebookSlot,
  aboutSlot,
}: WorkshopShellProps): React.JSX.Element {
  const hydrated = useHydrated();
  const { home, origin, patchHome } = useWorkshopSession();
  const returnOriginRef = useRef(origin);
  const [mode, setMode] = useState<WorkshopMode>(home.mode);
  const [xrayStageKey, setXrayStageKey] = useState(0);
  const [veilPhase, setVeilPhase] = useState<VeilPhase>("idle");
  /** Where the veil grows from when X-Ray is entered from the website tile's map. */
  const [veilFrom, setVeilFrom] = useState<ViewportRect | null>(null);
  const [selectedProject, setSelectedProject] = useState<{
    project: Project;
    initialMediaIndex?: number;
  } | null>(null);

  const modeRef = useRef<WorkshopMode>(mode);
  const veilPhaseRef = useRef<VeilPhase>("idle");
  const timersRef = useRef<number[]>([]);
  const rafsRef = useRef<number[]>([]);
  const pendingRevealRef = useRef(false);
  const revealMsRef = useRef<number>(MOTION_PROFILE.veilRevealMs);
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
    patchHome({ xrayProjectId: "versus" });
    modeRef.current = "xray";
    setMode("xray");
    if (alreadyXRay) {
      setXrayStageKey((prev) => prev + 1);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [patchHome]);

  const {
    teardown,
    start: startTeardown,
    cancel: cancelTeardown,
    reportCanvas,
    reportLabels,
  } = useTeardown({ onSwap: swapToXRay, loadCanvas: loadXRayStageChunk });
  const teardownPhase = teardown?.phase ?? null;
  const teardownPlaying = teardown !== null;
  const isTransitioning = veilPhase !== "idle" || teardownPlaying;

  const enterXRay = useCallback((origin?: ControlOrigin) => {
    if (modeRef.current === "xray" || veilPhaseRef.current !== "idle" || teardownPlaying) return;
    patchHome({ websiteEntryY: origin === "website" ? window.scrollY : null, xrayProjectId: "versus" });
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

    const mapRect = origin === "website" ? measureWebsiteMap() : null;
    setVeilFrom(mapRect);
    revealMsRef.current = mapRect ? MOTION_PROFILE.veilMapRevealMs : MOTION_PROFILE.veilRevealMs;
    veilPhaseRef.current = "covering";
    setVeilPhase("covering");

    const swapTimer = window.setTimeout(() => {
      pendingRevealRef.current = true;
      swapToXRay();
    }, mapRect ? MOTION_PROFILE.veilMapCoverMs + MOTION_PROFILE.veilMapSwapMarginMs : MOTION_PROFILE.veilCoverMs);

    timersRef.current = [swapTimer];
  }, [clearTimers, patchHome, startTeardown, swapToXRay, teardownPlaying]);

  const replayTeardown = useCallback(() => {
    if (veilPhaseRef.current !== "idle" || teardownPlaying) return;
    patchHome({ xrayProjectId: "versus" });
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

    setVeilFrom(null);
    veilPhaseRef.current = "covering";
    setVeilPhase("covering");

    const swapTimer = window.setTimeout(() => {
      pendingRevealRef.current = true;
      swapToXRay();
    }, MOTION_PROFILE.veilCoverMs);

    timersRef.current = [swapTimer];
  }, [clearTimers, patchHome, startTeardown, swapToXRay, teardownPlaying]);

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
    setVeilFrom(null);

    if (modeRef.current === "editorial") {
      return;
    }

    if (home.websiteEntryY !== null) {
      pendingScrollRef.current = { kind: "website", scrollY: home.websiteEntryY };
      pendingExitFocusRef.current = "website";
      patchHome({ websiteEntryY: null });
      modeRef.current = "editorial";
      setMode("editorial");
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
  }, [cancelTeardown, clearTimers, home.websiteEntryY, patchHome]);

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
    const saved = returnOriginRef.current;
    if (!hydrated || !saved) return;

    let innerFrame = 0;
    const outerFrame = window.requestAnimationFrame(() => {
      innerFrame = window.requestAnimationFrame(() => {
        document.getElementById(saved.focusId)?.focus({ preventScroll: true });
        window.scrollTo({ top: saved.scrollY, behavior: "instant" });
      });
    });

    return () => {
      window.cancelAnimationFrame(outerFrame);
      window.cancelAnimationFrame(innerFrame);
    };
  }, [hydrated]);

  useLayoutEffect(() => () => {
    document.documentElement.dataset.mode = "editorial";
    delete document.documentElement.dataset.veilPhase;
    delete document.documentElement.dataset.teardown;
  }, []);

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
        if (scrollAction.kind === "website") {
          window.scrollTo({ top: scrollAction.scrollY, behavior: "instant" });
        } else if (scrollAction.kind === "anchor") {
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
        if (exitOrigin === "website") {
          document.getElementById("website-xray-button")?.focus({ preventScroll: true });
        } else if (exitOrigin === "footer") {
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
    patchHome({ mode });
  }, [mode, patchHome]);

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
        setVeilFrom(null);
      }, revealMsRef.current);
      timersRef.current.push(settleTimer);
    };

    const outerRaf = window.requestAnimationFrame(() => {
      rafsRef.current.push(window.requestAnimationFrame(startReveal));
    });
    rafsRef.current.push(outerRaf);
    // Safety net: throttled or backgrounded tabs may delay rAF; never strand the veil.
    timersRef.current.push(window.setTimeout(startReveal, 250));
  }, [mode]);

  useEffect(() => clearTimers, [clearTimers]);

  const contextValue = useMemo<WorkshopModeContextValue>(
    () => ({
      mode,
      isTransitioning,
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
      isTransitioning,
      veilPhase,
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

        <SiteHeader
          home
          controls={mode === "editorial" ? (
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
                  onClick={() => enterXRay()}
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
        />

        <main id="main-content" tabIndex={-1}>
          {mode === "editorial" ? (
            <>
              <section className="introduction" aria-labelledby="intro-heading">
                <div>
                  <IntroHeadline />
                </div>
                <p className="intro-description">Apps for friends, weekend rail toys,<br className="desktop-break" /> photographs from the road, and notes I haven&apos;t finished yet.</p>
              </section>

              <section id="table" className="table-section" aria-labelledby="table-heading">
                <div className="section-heading">
                  <h2 id="table-heading">On the table.</h2>
                  <span className="heading-rule" />
                </div>
                <Worktable projects={projects} table={table} story={story} onOpenProject={openProject} />
              </section>
              <TableStrip
                items={stripItems}
                label="Where you are on the table"
                variant="paper"
                publish
                visibleWhen={stripVisibleWhen}
              />
            </>
          ) : (
            <XRayStage key={xrayStageKey} projects={projects} tableNumbers={tableNumbers} />
          )}

          {notebookSlot}
          {aboutSlot}
        </main>

        <SiteFooter
          home
          controls={hydrated && (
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
                  onClick={() => enterXRay()}
                >
                  Enter X-Ray
                </button>
              </div>
            ) : (
              <div className="footer-actions">
                <button
                  type="button"
                  className="footer-replay-button"
                  disabled={isTransitioning}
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
        />
      </div>

      <Entrance />

      <ProjectDialog
        project={selectedProject?.project ?? null}
        initialMediaIndex={selectedProject?.initialMediaIndex}
        onClose={closeProject}
        onReplayEntrance={mode === "editorial" ? handleReplayFromDialog : undefined}
        onReplayTeardown={handleReplayTeardownFromDialog}
        teardownReplayDisabled={isTransitioning}
      />

      <div
        className="xray-veil"
        data-testid="xray-veil"
        data-active={veilPhase === "idle" ? "false" : "true"}
        data-phase={veilPhase}
        data-origin={veilFrom ? "map" : undefined}
        aria-hidden="true"
        style={{
          "--xray-veil-cover": `${veilFrom ? MOTION_PROFILE.veilMapCoverMs : MOTION_PROFILE.veilCoverMs}ms`,
          "--xray-veil-reveal": `${veilFrom ? MOTION_PROFILE.veilMapRevealMs : MOTION_PROFILE.veilRevealMs}ms`,
          ...(veilFrom && {
            "--veil-from-top": `${veilFrom.y}px`,
            "--veil-from-right": `calc(100vw - ${veilFrom.x + veilFrom.width}px)`,
            "--veil-from-bottom": `calc(100vh - ${veilFrom.y + veilFrom.height}px)`,
            "--veil-from-left": `${veilFrom.x}px`,
          }),
        } as React.CSSProperties}
      >
        <div className="xray-veil-grid" />
      </div>

      {teardown && <TeardownOverlay teardown={teardown} />}
    </WorkshopModeContext.Provider>
  );
}
