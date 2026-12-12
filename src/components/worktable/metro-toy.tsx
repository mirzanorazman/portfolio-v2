"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useWorkshopSession } from "@/components/workshop-session";
import { metroStations } from "@/content/workshop";
import { ProjectObject, type TileProps } from "./project-object";

const TRAIN_Y = 16;
const RAIL_WIDTH = 420;

function trainTransform(x: number) {
  return `translate(${x}px, ${TRAIN_Y}px)`;
}

function sampleLiveX(train: SVGGElement, fallback: number): number {
  const computed = getComputedStyle(train).transform;
  if (!computed || computed === "none") return fallback;
  try {
    const matrix = new DOMMatrix(computed);
    return Number.isFinite(matrix.m41) ? matrix.m41 : fallback;
  } catch {
    return fallback;
  }
}

export function MetroToy(props: TileProps) {
  const { project } = props;
  const { home, patchHome } = useWorkshopSession();
  const initialStop = Math.min(metroStations.length - 1, Math.max(0, home.metro.stopIndex));
  const [initialX] = useState(() => metroStations[initialStop].x);
  const trainRef = useRef<SVGGElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const currentXRef = useRef<number>(initialX);
  const targetStopRef = useRef<number>(initialStop);

  const [stopIndex, setStopIndex] = useState(initialStop);
  const [typed, setTyped] = useState(home.metro.typed);
  const [statusText, setStatusText] = useState(home.metro.statusText);
  const [statusDetail, setStatusDetail] = useState(home.metro.statusDetail);
  const [complete, setComplete] = useState(home.metro.complete);
  const [arrived, setArrived] = useState(false);
  const wasCompleteRef = useRef(home.metro.complete);

  const activeStation = metroStations[stopIndex];

  useEffect(() => {
    patchHome({ metro: { stopIndex, typed, statusText, statusDetail, complete } });
  }, [stopIndex, typed, statusText, statusDetail, complete, patchHome]);

  useEffect(() => {
    if (complete && !wasCompleteRef.current) {
      actionRef.current?.focus({ preventScroll: true });
    }
    wasCompleteRef.current = complete;
  }, [complete]);

  const arriveAt = useCallback((index: number) => {
    animationRef.current?.cancel();
    animationRef.current = null;
    const x = metroStations[index].x;
    currentXRef.current = x;
    if (trainRef.current) trainRef.current.style.transform = trainTransform(x);
    setArrived(true);
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function handlePreferenceChange() {
      if (preference.matches && animationRef.current) {
        arriveAt(targetStopRef.current);
      }
    }
    preference.addEventListener("change", handlePreferenceChange);
    return () => {
      preference.removeEventListener("change", handlePreferenceChange);
      animationRef.current?.cancel();
    };
  }, [arriveAt]);

  const moveToStop = useCallback(
    (nextIndex: number, reason: string) => {
      const train = trainRef.current;
      const nextStation = metroStations[nextIndex];
      const toX = nextStation.x;
      targetStopRef.current = nextIndex;
      setStopIndex(nextIndex);
      setTyped("");
      setStatusText(reason);
      setStatusDetail(` — next station: ${nextStation.name}`);

      if (!train) return;
      const fromX = sampleLiveX(train, currentXRef.current);
      currentXRef.current = fromX;
      animationRef.current?.cancel();
      animationRef.current = null;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        arriveAt(nextIndex);
        return;
      }

      setArrived(false);
      train.style.transform = trainTransform(fromX);
      const animation = train.animate(
        [{ transform: trainTransform(fromX) }, { transform: trainTransform(toX) }],
        { duration: 520, easing: "cubic-bezier(0.77, 0, 0.175, 1)" },
      );
      animationRef.current = animation;
      animation.onfinish = () => {
        if (animationRef.current === animation) arriveAt(nextIndex);
      };
    },
    [arriveAt],
  );

  function advance(reason: string) {
    if (complete) return;
    if (stopIndex === metroStations.length - 1) {
      arriveAt(stopIndex);
      setTyped("");
      setStatusText("Route complete");
      setStatusDetail("");
      setComplete(true);
    } else {
      moveToStop(stopIndex + 1, reason);
    }
  }

  function handleTyping(raw: string) {
    const normalized = raw.trimStart().toUpperCase();
    const target = activeStation.name;

    if (normalized === target) {
      advance("Arrived");
      return;
    }

    setTyped(raw);
    setStatusDetail("");
    if (normalized.length === 0) {
      setStatusText("Ready");
    } else if (target.startsWith(normalized)) {
      setStatusText("On track");
    } else {
      setStatusText("Check spelling");
    }
  }

  const handleSkipStop = () => advance("Skipped");

  function handleRestart() {
    setComplete(false);
    moveToStop(0, "Ready");
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }

  const upperTyped = typed.trimStart().toUpperCase();
  const targetChars = activeStation.name.split("");

  return (
    <ProjectObject
      {...props}
      className="metro-object"
      actions={
        <div className="metro-actions">
          {project.liveUrl && (
            <a className="artifact-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
              Play full game <span aria-hidden="true">↗</span>
            </a>
          )}
          <button type="button" className="artifact-link" onClick={() => props.onOpen(project)}>
            About KL Metro Typing
          </button>
        </div>
      }
    >
      <div className="metro-head">
        <div className="metro-head-title">
          <h3>{project.title}</h3>
          <span className="metro-line-badge">
            <span className="metro-kj-pill">KJ</span> Kelana Jaya
          </span>
        </div>
        <p>Type the active station name to dispatch the train.</p>
      </div>

      <div className="typing-stage metro-stage">
        <div className="typing-prompt-row">
          <span>
            {activeStation.code} · Stop {stopIndex + 1}/{metroStations.length}
          </span>
          <span
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className={statusText === "Check spelling" ? "typing-status-err" : "typing-status"}
          >
            {statusText}
            {statusDetail && <span className="visually-hidden">{statusDetail}</span>}
          </span>
        </div>

        <div className="station-word">
          <span className="visually-hidden">Target station: {activeStation.name}</span>
          {targetChars.map((char, index) => {
            const typedChar = upperTyped[index];
            let cls = "char-todo";
            if (index < upperTyped.length) {
              cls = typedChar === char ? "char-done" : "char-wrong";
            } else if (index === upperTyped.length) {
              cls = "char-next";
            }
            return (
              <span key={`${activeStation.code}-${index}`} className={cls} aria-hidden="true">
                {char === " " ? "\u00A0" : char}
              </span>
            );
          })}
        </div>

        <div className="typing-input-row">
          <input
            ref={inputRef}
            type="text"
            className="metro-input"
            aria-label={`Type the station name shown: ${activeStation.name}`}
            placeholder={`Type "${activeStation.name}"...`}
            value={typed}
            disabled={complete}
            onChange={(event) => handleTyping(event.target.value)}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
          <button
            ref={actionRef}
            type="button"
            className="metro-send-btn"
            onClick={complete ? handleRestart : handleSkipStop}
          >
            {complete ? "Start again" : "Skip stop"} <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <div className="metro-rail-wrap" aria-hidden="true">
        <svg className="metro-rail-svg" viewBox={`0 6 ${RAIL_WIDTH} 32`} fill="none">
          <path d="M18 30 H402" stroke="#9eb5c2" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
          <path
            data-metro-rail=""
            pathLength="1"
            strokeDasharray="1"
            d="M34 30 H386"
            stroke="#d93855"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {metroStations.map((station, index) => (
            <circle
              key={station.code}
              cx={station.x}
              cy={30}
              r={index === stopIndex ? 5.5 : 4.5}
              fill={index === stopIndex ? "#d93855" : "#dce6ed"}
              stroke="#355160"
              strokeWidth="2"
            />
          ))}
          <g
            ref={trainRef}
            className="metro-train"
            data-testid="train"
            data-stop-index={stopIndex}
            data-arrived={arrived}
            style={{ transform: trainTransform(initialX) }}
          >
            <rect x="-13" y="-7.5" width="26" height="14" rx="4" fill="#2c4b5c" stroke="#f3f0e7" strokeWidth="1.5" />
            <path d="M-7 -2 H-2 M3 -2 H8" stroke="#e4eef2" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </svg>
        {/* Labels sit outside the SVG so they keep a readable size when the rail scales down. */}
        <div className="metro-rail-labels">
          {metroStations.map((station, index) => (
            <span
              key={station.code}
              className={index === stopIndex ? "rail-label rail-label-active" : "rail-label"}
              style={{ left: `${(station.x / RAIL_WIDTH) * 100}%` }}
            >
              <span className="rail-label-name">{station.name}</span>
              <span className="rail-label-code">{station.code}</span>
            </span>
          ))}
        </div>
      </div>
    </ProjectObject>
  );
}
