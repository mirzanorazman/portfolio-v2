"use client";

import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useWorkshopSession } from "@/components/workshop-session";
import type { Project } from "@/content/workshop";
import { MOTION_PROFILE } from "./motion-profile";
import { getSpecimenAccent } from "./specimens";
import { useWorkshopMode } from "./workshop-mode";
import { XRayEmblem } from "./xray-emblem";

export type XRayStageProps = {
  projects: Project[];
  tableNumbers?: ReadonlyMap<string, string>;
};

const SCRAMBLE_GLYPHS = "0123456789abcdef.:-+";

function scrambleKickerText(target: string, progress: number): string {
  if (progress >= 1) return target;
  const slashIndex = target.indexOf("/");
  const minLocked = slashIndex >= 0 ? slashIndex + 2 : 0;
  const lockedCount = Math.max(minLocked, Math.floor(progress * target.length));
  let nextText = "";
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (i < lockedCount || ch === " " || ch === "/") {
      nextText += ch;
    } else {
      const glyphIndex = (i * 7 + Math.floor(progress * 18)) % SCRAMBLE_GLYPHS.length;
      nextText += SCRAMBLE_GLYPHS[glyphIndex];
    }
  }
  return nextText;
}

const DynamicXRayCanvas = dynamic(() => import("./xray-canvas"), {
  ssr: false,
  loading: () => null,
});

function subscribeReducedMotion(onChange: () => void): () => void {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

function subscribeVisibility(onChange: () => void): () => void {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

function getHiddenSnapshot(): boolean {
  return document.hidden;
}

function getHiddenServerSnapshot(): boolean {
  return false;
}

function subscribeCoarsePointer(onChange: () => void): () => void {
  const media = window.matchMedia("(pointer: coarse)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getCoarsePointerSnapshot(): boolean {
  return window.matchMedia("(pointer: coarse)").matches;
}

function getCoarsePointerServerSnapshot(): boolean {
  return false;
}

/**
 * Unified X-Ray Stage replacing the Editorial intro and bento worktable inside `#table`.
 * Pairs the lazy-loaded Three.js particle canvas with the on-stage Making-Of lens
 * and accessible specimen switcher.
 */
export function XRayStage({ projects, tableNumbers }: XRayStageProps): React.JSX.Element {
  const { veilPhase, teardown, reportStageCanvas, reportStageLabels, openProject } = useWorkshopMode();
  const { home, patchHome } = useWorkshopSession();
  const stageRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const cycleElapsedMsRef = useRef(0);
  const cycleStartedAtRef = useRef<number | null>(null);
  const pointerFocusRef = useRef(false);
  const pointerResetTimerRef = useRef<number | null>(null);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const docHidden = useSyncExternalStore(
    subscribeVisibility,
    getHiddenSnapshot,
    getHiddenServerSnapshot,
  );
  const coarsePointer = useSyncExternalStore(
    subscribeCoarsePointer,
    getCoarsePointerSnapshot,
    getCoarsePointerServerSnapshot,
  );

  const [activeIndex, setActiveIndex] = useState(() => {
    const index = projects.findIndex((project) => project.id === home.xrayProjectId);
    return index >= 0 ? index : 0;
  });
  const [pausedOverride, setPausedOverride] = useState<boolean | null>(null);
  const paused = pausedOverride ?? coarsePointer;
  const [panelHovered, setPanelHovered] = useState(false);
  const [controlsFocused, setControlsFocused] = useState(false);
  const [inView, setInView] = useState(true);
  const [cycleEpoch, setCycleEpoch] = useState(0);
  const [canvasReady, setCanvasReady] = useState<"pending" | "canvas" | "fallback">("pending");

  const safeIndex = projects.length > 0 ? activeIndex % projects.length : 0;
  const activeProject = projects[safeIndex];
  const activeProjectId = activeProject?.id;
  useEffect(() => {
    if (activeProjectId) patchHome({ xrayProjectId: activeProjectId });
  }, [activeProjectId, patchHome]);

  const indexLabel =
    (activeProject ? tableNumbers?.get(activeProject.id) : undefined) ??
    String(safeIndex + 1).padStart(2, "0");
  const targetKicker = activeProject ? `${indexLabel} / ${activeProject.status}` : "";

  const [kickerState, setKickerState] = useState(() => ({
    target: targetKicker,
    text: targetKicker,
  }));
  const lastTargetRef = useRef(targetKicker);

  const readingHold = panelHovered || controlsFocused;
  // The cycle starts counting when the stage arrives, not under the teardown.
  const underTeardown = teardown !== null && teardown.phase !== "arrive";
  const cycleRunning =
    projects.length > 1 &&
    !paused &&
    !reducedMotion &&
    !docHidden &&
    inView &&
    !readingHold &&
    !underTeardown;
  // The canvas holds the teardown's pose, so no orbit, until the stage has arrived.
  const teardownPlaying = teardown !== null;
  const openedAt = teardown?.openedAt ?? null;
  const origin = teardown?.origin ?? null;
  const teardownDrive = useMemo(
    () => (teardownPlaying ? { openedAt, origin } : null),
    [teardownPlaying, openedAt, origin],
  );

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.01 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!cycleRunning || projects.length <= 1) {
      cycleStartedAtRef.current = null;
      return;
    }

    const remainingMs = Math.max(16, MOTION_PROFILE.cycleDurationMs - cycleElapsedMsRef.current);
    const startedAt = Date.now();
    cycleStartedAtRef.current = startedAt;

    const timerId = window.setTimeout(() => {
      cycleElapsedMsRef.current = 0;
      cycleStartedAtRef.current = null;
      setActiveIndex((prev) => (prev + 1) % projects.length);
      setCycleEpoch((prev) => prev + 1);
    }, remainingMs);

    return () => {
      window.clearTimeout(timerId);
      if (cycleStartedAtRef.current !== null) {
        const elapsed = Math.max(0, Date.now() - cycleStartedAtRef.current);
        cycleElapsedMsRef.current = Math.min(
          MOTION_PROFILE.cycleDurationMs,
          cycleElapsedMsRef.current + elapsed,
        );
        cycleStartedAtRef.current = null;
      }
    };
  }, [cycleRunning, projects.length, safeIndex, cycleEpoch]);

  useEffect(() => {
    if (lastTargetRef.current === targetKicker) return;
    lastTargetRef.current = targetKicker;

    if (reducedMotion) {
      const rafSync = window.requestAnimationFrame(() => {
        setKickerState({ target: targetKicker, text: targetKicker });
      });
      return () => window.cancelAnimationFrame(rafSync);
    }

    let rafId: number | null = null;
    const startMs = performance.now();
    const durationMs = MOTION_PROFILE.scrambleDurationMs;

    const tick = (nowMs: number) => {
      const progress = Math.max(0, Math.min(1, (nowMs - startMs) / durationMs));
      if (progress >= 1) {
        setKickerState({ target: targetKicker, text: targetKicker });
        return;
      }

      setKickerState({
        target: targetKicker,
        text: scrambleKickerText(targetKicker, progress),
      });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [targetKicker, reducedMotion]);

  useEffect(() => {
    return () => {
      if (pointerResetTimerRef.current !== null) {
        window.clearTimeout(pointerResetTimerRef.current);
      }
    };
  }, []);

  const handleCanvasReady = useCallback(
    (kind: "canvas" | "fallback") => {
      setCanvasReady(kind);
      reportStageCanvas(kind);
    },
    [reportStageCanvas],
  );

  const selectIndex = useCallback((nextIndex: number) => {
    cycleElapsedMsRef.current = 0;
    cycleStartedAtRef.current = null;
    // Choosing a specimen means reading it: the cycle stops until Resume.
    setPausedOverride(true);
    setActiveIndex(nextIndex);
    setCycleEpoch((prev) => prev + 1);
  }, []);

  const handleTabKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (projects.length === 0) return;
      let nextIndex: number | null = null;
      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % projects.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + projects.length) % projects.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = projects.length - 1;
      }

      if (nextIndex === null) return;
      event.preventDefault();
      selectIndex(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    },
    [projects.length, selectIndex],
  );

  if (!activeProject) {
    return (
      <section id="table" ref={stageRef} className="xray-stage-section" aria-labelledby="xray-stage-heading">
        <h1 id="xray-stage-heading" className="visually-hidden" tabIndex={-1}>
          Mirza, underneath.
        </h1>
      </section>
    );
  }

  const accent = getSpecimenAccent(activeProject.id);
  // The Notes dialog already shows summary and making note; X-Ray shows the log instead.
  const makingOf = activeProject.makingOf ?? [];
  const kickerText = reducedMotion
    ? targetKicker
    : kickerState.target === targetKicker
      ? kickerState.text
      : scrambleKickerText(targetKicker, 0);

  // Any hand on the stage (orbiting, a tap to read, a tab) stops the cycle, so the
  // note never rotates away mid-read. Mouse and touch starts rather than pointerdown:
  // the teardown swallows the rest of a skipping double-click at mousedown, and the
  // press that skips it changes nothing. The cycle toggle keeps its own say.
  const holdCycleOnPress = (event: React.SyntheticEvent) => {
    if (teardownPlaying) return;
    if ((event.target as Element).closest(".xray-cycle-toggle")) return;
    setPausedOverride(true);
  };

  const schedulePointerReset = () => {
    if (pointerResetTimerRef.current !== null) {
      window.clearTimeout(pointerResetTimerRef.current);
    }
    pointerResetTimerRef.current = window.setTimeout(() => {
      pointerFocusRef.current = false;
      pointerResetTimerRef.current = null;
    }, 150);
  };

  return (
    <section
      id="table"
      ref={stageRef}
      className="xray-stage-section"
      aria-labelledby="xray-stage-heading"
      data-reduced-motion={reducedMotion ? "true" : "false"}
      style={{ "--stage-accent": accent.hex } as React.CSSProperties}
    >
      <h1 id="xray-stage-heading" className="visually-hidden" tabIndex={-1}>
        Mirza, underneath.
      </h1>

      <div className="xray-stage-frame" onMouseDownCapture={holdCycleOnPress} onTouchStartCapture={holdCycleOnPress}>
        <div className="xray-stage-backdrop" aria-hidden="true">
          <div className="xray-stage-grid" />
          <span className="xray-corner xray-corner-tl" />
          <span className="xray-corner xray-corner-tr" />
          <span className="xray-corner xray-corner-bl" />
          <span className="xray-corner xray-corner-br" />
        </div>

        <div className="xray-stage-topline" aria-hidden="true">
          <span className="xray-stage-specimen-tag">
            <span className="xray-stage-dot" />
            {accent.shapeLabel}
          </span>
          <span className="xray-stage-hint xray-stage-hint-desktop">
            Drag to orbit · Cursor reveals warm ink
          </span>
          <span className="xray-stage-hint xray-stage-hint-touch">
            Drag horizontally to orbit
          </span>
        </div>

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
          {(teardown === null || teardown.mountCanvas || teardown.phase === "cover") && (
            <DynamicXRayCanvas
              activeProjectId={activeProject.id}
              reducedMotion={reducedMotion}
              paused={paused}
              holdCondense={veilPhase === "covering"}
              teardown={teardownDrive}
              onTeardownLabels={reportStageLabels}
              onReady={handleCanvasReady}
            />
          )}
        </div>

        <div
          className="xray-stage-hud"
          onPointerDownCapture={() => {
            pointerFocusRef.current = true;
            setControlsFocused(false);
            schedulePointerReset();
          }}
          onPointerUpCapture={schedulePointerReset}
          onPointerCancelCapture={() => {
            pointerFocusRef.current = false;
          }}
          onKeyDownCapture={() => {
            pointerFocusRef.current = false;
          }}
          onFocus={() => {
            if (!pointerFocusRef.current) {
              setControlsFocused(true);
            }
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setControlsFocused(false);
            }
          }}
        >
          <div
            id={`xray-panel-${activeProject.id}`}
            role="tabpanel"
            aria-labelledby={`xray-tab-${activeProject.id}`}
            className="xray-making-of"
            data-testid="xray-making-of"
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") setPanelHovered(true);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType !== "touch") setPanelHovered(false);
            }}
          >
            <div key={activeProject.id} className="xray-making-body">
              <p className="xray-making-kicker">
                <span className="xray-stage-dot" aria-hidden="true" />
                <span>{kickerText}</span>
              </p>
              <h2 className="xray-making-title">{activeProject.title}</h2>
              <p className="xray-making-summary">{activeProject.label}</p>
              <div className="xray-making-note">
                <p className="xray-making-note-label">Making of</p>
                {makingOf.length > 0 ? (
                  <ol data-testid="xray-making-log">
                    {makingOf.map((line) => (
                      <li key={line} className="xray-making-summary">
                        {line}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p>{activeProject.makingNote}</p>
                )}
              </div>
              <div className="xray-making-actions">
                <button
                  type="button"
                  className="xray-notes-trigger"
                  aria-label={`Notes on ${activeProject.title}`}
                  onClick={() => openProject(activeProject)}
                >
                  Notes <span aria-hidden="true">+</span>
                </button>
                {activeProject.liveUrl && (
                  <a
                    className="xray-live-link"
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {activeProject.liveLabel ?? activeProject.liveUrl} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="xray-stage-controls">
            <div className="xray-controls-header">
              <span className="xray-controls-label">Specimens</span>
              <button
                type="button"
                className="xray-cycle-toggle"
                aria-pressed={paused}
                onClick={() => setPausedOverride((prev) => !(prev ?? coarsePointer))}
              >
                {paused ? (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                    <path
                      d="M2.5 1.75L8.25 5L2.5 8.25V1.75Z"
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                    <path
                      d="M3 2V8M7 2V8"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                <span>{paused ? "Resume cycle" : "Pause cycle"}</span>
              </button>
            </div>

            <div className="xray-cycle-track" aria-hidden="true">
              <div
                key={cycleEpoch}
                className="xray-cycle-bar"
                style={{
                  animationDuration: `${MOTION_PROFILE.cycleDurationMs}ms`,
                  animationPlayState: cycleRunning ? "running" : "paused",
                }}
              />
            </div>

            <div className="xray-tablist" role="tablist" aria-label="Workshop specimens">
              {projects.map((project, index) => {
                const isSelected = index === safeIndex;
                const tabNumber = tableNumbers?.get(project.id) ?? String(index + 1).padStart(2, "0");
                return (
                  <button
                    key={project.id}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    id={`xray-tab-${project.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={`xray-panel-${project.id}`}
                    tabIndex={isSelected ? 0 : -1}
                    className="xray-tab"
                    onClick={() => selectIndex(index)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                  >
                    <span className="xray-tab-index">{tabNumber}</span>{" "}
                    <span className="xray-tab-title">{project.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
