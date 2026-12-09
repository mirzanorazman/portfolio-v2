"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { metroStations, type Project } from "@/content/workshop";

type MetroToyProps = {
  project: Project;
  onOpen: (project: Project) => void;
};

const TRAIN_Y = 16;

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

export function MetroToy({ project, onOpen }: MetroToyProps) {
  const trainRef = useRef<SVGGElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const currentXRef = useRef<number>(metroStations[0].x);
  const targetStopRef = useRef<number>(0);

  const [stopIndex, setStopIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [statusText, setStatusText] = useState("Ready");
  const [arrived, setArrived] = useState(false);

  const activeStation = metroStations[stopIndex];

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
      const toX = metroStations[nextIndex].x;
      targetStopRef.current = nextIndex;
      setStopIndex(nextIndex);
      setTyped("");
      setStatusText(reason);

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

  function handleTyping(raw: string) {
    const normalized = raw.trimStart().toUpperCase();
    const target = activeStation.name;

    if (normalized === target) {
      const nextIndex = (stopIndex + 1) % metroStations.length;
      moveToStop(nextIndex, "Arrived");
      return;
    }

    setTyped(raw);
    if (normalized.length === 0) {
      setStatusText("Ready");
    } else if (target.startsWith(normalized)) {
      setStatusText("On track");
    } else {
      setStatusText("Check spelling");
    }
  }

  function handleNextStop() {
    const nextIndex = (stopIndex + 1) % metroStations.length;
    moveToStop(nextIndex, "Departed");
  }

  const upperTyped = typed.trimStart().toUpperCase();
  const targetChars = activeStation.name.split("");

  return (
    <article className="project-object metro-object" data-assemble="metro">
      <div className="object-topline">
        <span>04 / Weekend toy</span>
        <span className="metro-line-badge">
          <span className="metro-kj-pill">KJ</span> Kelana Jaya
        </span>
      </div>

      <div className="metro-head">
        <h3>{project.title}</h3>
        <p>Type the active station name to dispatch the train.</p>
      </div>

      <div className="typing-stage">
        <div className="typing-prompt-row">
          <span>
            {activeStation.code} · Stop {stopIndex + 1}/{metroStations.length}
          </span>
          <span className={statusText === "Check spelling" ? "typing-status-err" : "typing-status"}>
            {statusText}
          </span>
        </div>

        <div className="station-word" aria-live="polite" aria-label={`Target station: ${activeStation.name}`}>
          {targetChars.map((char, index) => {
            const typedChar = upperTyped[index];
            let cls = "char-todo";
            if (index < upperTyped.length) {
              cls = typedChar === char ? "char-done" : "char-wrong";
            } else if (index === upperTyped.length) {
              cls = "char-next";
            }
            return (
              <span key={`${activeStation.code}-${index}`} className={cls}>
                {char === " " ? "\u00A0" : char}
              </span>
            );
          })}
        </div>

        <div className="typing-input-row">
          <input
            type="text"
            className="metro-input"
            aria-label="Type the next Klang Valley station name"
            placeholder={`Type "${activeStation.name}"...`}
            value={typed}
            onChange={(event) => handleTyping(event.target.value)}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
          <button
            type="button"
            className="metro-send-btn"
            aria-label="Next stop"
            onClick={handleNextStop}
          >
            Next stop <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <div className="metro-rail-wrap" aria-hidden="true">
        <svg className="metro-rail-svg" viewBox="0 0 420 52" fill="none">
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
            <g key={station.code}>
              <circle
                cx={station.x}
                cy={30}
                r={index === stopIndex ? 5.5 : 4.5}
                fill={index === stopIndex ? "#d93855" : "#dce6ed"}
                stroke="#355160"
                strokeWidth="2"
              />
              <text
                x={station.x}
                y={47}
                textAnchor="middle"
                className={index === stopIndex ? "rail-label rail-label-active" : "rail-label"}
              >
                {station.name}
              </text>
            </g>
          ))}
          <g
            ref={trainRef}
            className="metro-train"
            data-testid="train"
            data-stop-index={stopIndex}
            data-arrived={arrived}
            style={{ transform: trainTransform(metroStations[0].x) }}
          >
            <rect x="-13" y="-7.5" width="26" height="14" rx="4" fill="#2c4b5c" stroke="#f3f0e7" strokeWidth="1.5" />
            <path d="M-7 -2 H-2 M3 -2 H8" stroke="#e4eef2" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      <div className="tile-footer metro-footer">
        <span className="tile-footer-note">Live at kl-metro-typing.vercel.app</span>
        <button
          type="button"
          className="tile-notes-trigger"
          aria-label={`Explore ${project.title}`}
          onClick={() => onOpen(project)}
        >
          Notes <span aria-hidden="true">↗</span>
        </button>
      </div>
    </article>
  );
}
