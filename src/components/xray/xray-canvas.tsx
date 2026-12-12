"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MOTION_PROFILE } from "./motion-profile";
import { PARTICLE_FRAGMENT_SHADER, PARTICLE_VERTEX_SHADER } from "./particle-shader";
import {
  evaluateMotionPoint,
  generateSpecimenBuffer,
  getSpecimenAccent,
  MOTION_CHANNEL,
  PARTICLE_COUNT,
  type MotionChannel,
  type SpecimenGeometryData,
} from "./specimens";
import {
  STAGE_FOV,
  STAGE_PITCH,
  STAGE_YAW,
  TEARDOWN_APART_CAMERA_SCALE,
  stageCamera,
  stageCameraPosition,
} from "./stage-camera";
import { teardownPose, type TeardownDrive, type TeardownLabel } from "./teardown";
import { XRayEmblem } from "./xray-emblem";

export type XRayCanvasProps = {
  activeProjectId: string;
  projectTitle?: string;
  shapeLabel?: string;
  reducedMotion: boolean;
  paused: boolean;
  holdCondense?: boolean;
  /** Set while the first entry's teardown plays. */
  teardown?: TeardownDrive | null;
  /** External z-index: 3 stage overlay for reveal notes so they are never buried under HUD panels. */
  notesContainerRef?: React.RefObject<HTMLUListElement | null>;
  /** Stage frame root used to measure HUD obstacles (`.xray-making-of`, `.xray-stage-controls`). */
  hudBoundsRootRef?: React.RefObject<HTMLElement | null>;
  onDragChange?: (dragging: boolean) => void;
  onInspectNoteChange?: (noteName: string | null) => void;
  onTeardownLabels?: (labels: TeardownLabel[]) => void;
  onReady?: (kind: "canvas" | "fallback") => void;
};

type UpdateRange = {
  start: number;
  count: number;
};

type CachedSpecimen = {
  data: SpecimenGeometryData;
  animatedRanges: UpdateRange[];
  hasMotion: boolean;
};

type SharedScatterBuffers = {
  scatterOffsets: Float32Array;
  phases: Float32Array;
};

type CanvasController = {
  setProject: (projectId: string) => void;
  setReducedMotion: (reduced: boolean) => void;
  setPaused: (paused: boolean) => void;
  setCondenseHeld: (held: boolean) => void;
  setTeardown: (drive: TeardownDrive | null) => void;
};

const BASE_COOL_COLOR = new THREE.Vector3(202 / 255, 211 / 255, 223 / 255);
const MIN_PITCH = -0.65;
const MAX_PITCH = 0.72;
const AMBIENT_SWEEP_FRACTION = 0.6;

type CornerSpec = {
  key: string;
  vEdge: "top" | "bottom";
  hEdge: "left" | "right";
};

const CURSOR_CORNERS: readonly CornerSpec[] = [
  { key: "tl", vEdge: "top", hEdge: "left" },
  { key: "tr", vEdge: "top", hEdge: "right" },
  { key: "bl", vEdge: "bottom", hEdge: "left" },
  { key: "br", vEdge: "bottom", hEdge: "right" },
];

const specimenCache = new Map<string, CachedSpecimen>();
let sharedScatter: SharedScatterBuffers | null = null;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function fract(value: number): number {
  return value - Math.floor(value);
}

function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  if (x < 0.5) return 4 * x * x * x;
  const k = -2 * x + 2;
  return 1 - 0.5 * k * k * k;
}

function computeAnimatedRanges(data: SpecimenGeometryData): UpdateRange[] {
  const motion = data.motion;
  if (!motion) return [];

  const ranges: UpdateRange[] = [];
  let runStart = -1;
  const len = motion.channel.length;

  for (let i = 0; i < len; i++) {
    const active = motion.channel[i] !== MOTION_CHANNEL.static;
    if (active && runStart === -1) {
      runStart = i;
    } else if (!active && runStart !== -1) {
      ranges.push({ start: runStart, count: i - runStart });
      runStart = -1;
    }
  }
  if (runStart !== -1) {
    ranges.push({ start: runStart, count: len - runStart });
  }
  return ranges;
}

function getCachedSpecimen(projectId: string): CachedSpecimen {
  const existing = specimenCache.get(projectId);
  if (existing) return existing;

  const data = generateSpecimenBuffer(projectId, PARTICLE_COUNT);
  const animatedRanges = computeAnimatedRanges(data);
  const cached: CachedSpecimen = {
    data,
    animatedRanges,
    hasMotion: animatedRanges.length > 0,
  };
  specimenCache.set(projectId, cached);
  return cached;
}

function getSharedScatterBuffers(): SharedScatterBuffers {
  if (sharedScatter) return sharedScatter;

  const scatterOffsets = new Float32Array(PARTICLE_COUNT * 3);
  const phases = new Float32Array(PARTICLE_COUNT);

  let state = 0x78726179;
  const nextRand = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const twoPi = Math.PI * 2;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const theta = nextRand() * twoPi;
    const cosPhi = nextRand() * 2 - 1;
    const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
    const radius = 0.42 + Math.pow(nextRand(), 0.72) * 1.18;

    const idx = i * 3;
    scatterOffsets[idx] = radius * sinPhi * Math.cos(theta) * 1.45;
    scatterOffsets[idx + 1] = radius * cosPhi * 0.6;
    scatterOffsets[idx + 2] = radius * sinPhi * Math.sin(theta);

    phases[i] = nextRand() * twoPi;
  }

  sharedScatter = { scatterOffsets, phases };
  return sharedScatter;
}

function computeWindowSizePx(width: number): number {
  return Math.round(clamp(width * 0.12, 96, 128));
}

function mapAmbientCycleToPhase(cycleMs: number): number {
  const activeMs = MOTION_PROFILE.ambientSweepPeriodMs * AMBIENT_SWEEP_FRACTION;
  if (activeMs <= 0) return 1;
  return clamp(cycleMs / activeMs, 0, 1);
}

/**
 * Interactive WebGL point-cloud canvas for X-Ray Mode.
 * Morphs deterministically between workshop specimens with mid-transition swirl,
 * supports drag-to-orbit inertia, touch yaw scrolling, and damped cursor X-Ray reveal.
 */
export default function XRayCanvas({
  activeProjectId,
  projectTitle,
  shapeLabel,
  reducedMotion,
  paused,
  holdCondense = false,
  teardown = null,
  notesContainerRef,
  hudBoundsRootRef,
  onDragChange,
  onInspectNoteChange,
  onTeardownLabels,
  onReady,
}: XRayCanvasProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const cursorBoxRef = useRef<HTMLDivElement>(null);
  const internalNotesRef = useRef<HTMLUListElement>(null);
  const controllerRef = useRef<CanvasController | null>(null);

  const activeProjectIdRef = useRef(activeProjectId);
  const reducedMotionRef = useRef(reducedMotion);
  const pausedRef = useRef(paused);
  const holdCondenseRef = useRef(holdCondense);
  const teardownRef = useRef(teardown);
  const notesContainerPropRef = useRef(notesContainerRef);
  const hudBoundsRootPropRef = useRef(hudBoundsRootRef);
  const onDragChangeRef = useRef(onDragChange);
  const onInspectNoteChangeRef = useRef(onInspectNoteChange);
  const onTeardownLabelsRef = useRef(onTeardownLabels);
  const onReadyRef = useRef(onReady);

  const [webglFallback, setWebglFallback] = useState(false);

  const accent = getSpecimenAccent(activeProjectId);
  const accentHex = accent.hex;
  const accessibleStageLabel = `${projectTitle ?? activeProjectId} 3D specimen: ${shapeLabel ?? accent.shapeLabel}. Drag or use arrow keys to orbit, press I to inspect parts, press R to reset view.`;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "default",
      });
      const gl = renderer.getContext();
      if (!gl || gl.isContextLost()) {
        renderer.dispose();
        throw new Error("WebGL context unavailable");
      }
    } catch {
      const failTimer = window.setTimeout(() => {
        setWebglFallback(true);
        onReadyRef.current?.("fallback");
      }, 0);
      return () => window.clearTimeout(failTimer);
    }

    const canvas = renderer.domElement;
    canvas.className = "xray-canvas";
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "pan-y";
    canvas.style.cursor = "grab";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(STAGE_FOV, 1, 0.1, 50);

    let currentProjectId = activeProjectIdRef.current;
    let currentSpecimen = getCachedSpecimen(currentProjectId);
    let reducedState = reducedMotionRef.current;
    let pausedState = pausedRef.current;
    let drive = teardownRef.current;

    const scatter = getSharedScatterBuffers();
    const initialAccentRgb = currentSpecimen.data.accent.rgb;
    const currentAccent = new THREE.Vector3(
      initialAccentRgb[0],
      initialAccentRgb[1],
      initialAccentRgb[2],
    );
    const fromAccent = currentAccent.clone();
    const targetAccent = currentAccent.clone();

    const uniforms = {
      uTime: { value: 0 },
      uMorph: { value: 1 },
      uSwirl: { value: 0 },
      uCondense: { value: reducedState || drive ? 1 : 0 },
      uApart: { value: drive ? 1 : 0 },
      uTrail: { value: drive ? 0 : 1 },
      uGather: { value: drive ? 0 : 1 },
      uOriginCenter: { value: new THREE.Vector2(0, 0) },
      uOriginHalf: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: dpr },
      uAccentColor: { value: currentAccent },
      uBaseColor: { value: BASE_COOL_COLOR.clone() },
      uCursorNdc: { value: new THREE.Vector2(0, 0) },
      uWindowHalfSize: { value: new THREE.Vector2(0.1, 0.14) },
      uCursorMix: { value: 0 },
      uAmbientPhase: { value: reducedState ? 0.5 : 0.18 },
      uAmbientMix: { value: 1 },
    };

    let geometry: THREE.BufferGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let points: THREE.Points | null = null;
    let positionAttr: THREE.BufferAttribute | null = null;
    let fromPositionAttr: THREE.BufferAttribute | null = null;
    let weightAttr: THREE.BufferAttribute | null = null;
    let phaseAttr: THREE.BufferAttribute | null = null;

    const disposeSceneObjects = (): void => {
      if (points) {
        scene.remove(points);
        points = null;
      }
      if (geometry) {
        geometry.dispose();
        geometry = null;
      }
      if (material) {
        material.dispose();
        material = null;
      }
      positionAttr = null;
      fromPositionAttr = null;
      weightAttr = null;
      phaseAttr = null;
    };

    const buildSceneObjects = (): void => {
      disposeSceneObjects();

      const nextGeo = new THREE.BufferGeometry();
      const posCopy = new Float32Array(currentSpecimen.data.positions);
      const fromCopy = new Float32Array(currentSpecimen.data.positions);
      const weightCopy = new Float32Array(currentSpecimen.data.weights);

      const posAttr = new THREE.BufferAttribute(posCopy, 3);
      posAttr.setUsage(THREE.DynamicDrawUsage);
      const fromAttr = new THREE.BufferAttribute(fromCopy, 3);
      const scatterAttr = new THREE.BufferAttribute(scatter.scatterOffsets, 3);
      const wtAttr = new THREE.BufferAttribute(weightCopy, 1);
      const phAttr = new THREE.BufferAttribute(scatter.phases, 1);

      nextGeo.setAttribute("position", posAttr);
      nextGeo.setAttribute("aFromPosition", fromAttr);
      nextGeo.setAttribute("aScatterOffset", scatterAttr);
      // Only the teardown moves these, so a later morph can leave them as they are.
      const pieces = currentSpecimen.data.teardown;
      nextGeo.setAttribute(
        "aApartOffset",
        new THREE.BufferAttribute(pieces?.apartOffsets ?? new Float32Array(PARTICLE_COUNT * 3), 3),
      );
      nextGeo.setAttribute(
        "aTrail",
        new THREE.BufferAttribute(pieces?.trail ?? new Float32Array(PARTICLE_COUNT), 1),
      );
      nextGeo.setAttribute("aWeight", wtAttr);
      nextGeo.setAttribute("aPhase", phAttr);

      const nextMat = new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERTEX_SHADER,
        fragmentShader: PARTICLE_FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.NormalBlending,
      });

      const nextPoints = new THREE.Points(nextGeo, nextMat);
      nextPoints.frustumCulled = false;
      scene.add(nextPoints);

      geometry = nextGeo;
      material = nextMat;
      points = nextPoints;
      positionAttr = posAttr;
      fromPositionAttr = fromAttr;
      weightAttr = wtAttr;
      phaseAttr = phAttr;
    };

    buildSceneObjects();

    // Animation, orbit & cursor state
    let disposed = false;
    let contextLost = false;
    let inView = true;
    let rafId: number | null = null;
    let lastFrameMs = performance.now();

    let viewportWidth = 1;
    let viewportHeight = 1;
    let windowSizePx = 118;
    let cameraDistance = 4.92;
    let cameraTargetY = -0.28;
    let cameraOffsetX = 0;
    let currentOffsetX = 0;

    let yaw = STAGE_YAW;
    let pitch = STAGE_PITCH;
    let velYaw = reducedState ? 0 : MOTION_PROFILE.idleOrbitRadPerSec;
    let velPitch = 0;
    let resettingView = false;

    let activePointerId: number | null = null;
    let activePointerType = "";
    let lastPointerX = 0;
    let lastPointerY = 0;
    let lastPointerTimeMs = 0;
    let pointerTravel = 0;
    let dragVelYaw = 0;
    let dragVelPitch = 0;

    let simTimeSec = 0;
    let motionTimeSec = 0;
    let ambientCycleMs = MOTION_PROFILE.ambientSweepPeriodMs * 0.11;

    let condenseActive = !reducedState && !drive;
    let condenseElapsedMs = 0;
    let condenseHeld = holdCondenseRef.current;

    let morphActive = false;
    let morphProgress = 1;
    let morphElapsedMs = MOTION_PROFILE.morphDurationMs;

    let cursorInside = false;
    let cursorX = 0;
    let cursorY = 0;
    let targetCursorX = 0;
    let targetCursorY = 0;
    let cursorMix = 0;
    let targetCursorMix = 0;
    let pinnedNoteIndex = -1;

    const updateCameraTransform = (): void => {
      const morphBreath = morphActive ? 1 + 0.06 * Math.sin(Math.PI * morphProgress) : 1;
      // Further back while the specimen is apart, so every piece stays in frame.
      const apartScale = drive ? 1 + (TEARDOWN_APART_CAMERA_SCALE - 1) * uniforms.uApart.value : 1;
      const offsetPx = drive ? 0 : currentOffsetX * viewportWidth;
      if (Math.abs(offsetPx) > 0.25 && viewportWidth > 0 && viewportHeight > 0) {
        camera.setViewOffset(viewportWidth, viewportHeight, -offsetPx, 0, viewportWidth, viewportHeight);
      } else {
        camera.clearViewOffset();
      }
      camera.position.set(
        ...stageCameraPosition(cameraDistance * morphBreath * apartScale, cameraTargetY, yaw, pitch),
      );
      camera.lookAt(0, cameraTargetY, 0);
    };

    const syncCursorOverlayAndUniforms = (): void => {
      uniforms.uCursorMix.value = cursorMix;
      uniforms.uAmbientMix.value = 1 - cursorMix;
      uniforms.uCursorNdc.value.set(
        (cursorX / Math.max(1, viewportWidth)) * 2 - 1,
        1 - (cursorY / Math.max(1, viewportHeight)) * 2,
      );

      const box = cursorBoxRef.current;
      if (!box) return;

      if (cursorMix <= 0.002 || contextLost) {
        box.style.opacity = "0";
        return;
      }

      const half = windowSizePx * 0.5;
      box.style.opacity = cursorMix.toFixed(3);
      box.style.transform = `translate3d(${(cursorX - half).toFixed(2)}px, ${(cursorY - half).toFixed(2)}px, 0)`;
    };

    const updateTeardownOrigin = (): void => {
      const origin = drive?.origin;
      const rect = container.getBoundingClientRect();
      if (!origin || rect.width <= 0 || rect.height <= 0) return;
      uniforms.uOriginCenter.value.set(
        ((origin.x + origin.width / 2 - rect.left) / rect.width) * 2 - 1,
        1 - ((origin.y + origin.height / 2 - rect.top) / rect.height) * 2,
      );
      uniforms.uOriginHalf.value.set(origin.width / rect.width, origin.height / rect.height);
    };

    // No orbit, sweep, cursor window or moving parts: only the teardown's pose.
    const applyTeardownPose = (): void => {
      if (!drive) return;
      const pose =
        drive.openedAt === null
          ? { gather: 0, apart: 1, trail: 0 }
          : teardownPose(performance.now() - drive.openedAt);
      const hasPieces = currentSpecimen.data.teardown !== undefined;
      uniforms.uGather.value = pose.gather;
      uniforms.uApart.value = hasPieces ? pose.apart : 0;
      uniforms.uTrail.value = pose.trail;
      // A specimen without pieces gathers the ordinary way as box 01 opens.
      uniforms.uCondense.value = hasPieces ? 1 : pose.gather;
      uniforms.uAmbientMix.value = 0;
      uniforms.uCursorMix.value = 0;
    };

    const reportTeardownLabels = (): void => {
      const pieces = currentSpecimen.data.teardown;
      const rect = container.getBoundingClientRect();
      if (!pieces) return;
      const apartCamera = camera.clone();
      apartCamera.clearViewOffset();
      apartCamera.position.set(
        ...stageCameraPosition(
          cameraDistance * TEARDOWN_APART_CAMERA_SCALE,
          cameraTargetY,
          STAGE_YAW,
          STAGE_PITCH,
        ),
      );
      apartCamera.lookAt(0, cameraTargetY, 0);
      apartCamera.updateMatrixWorld();
      onTeardownLabelsRef.current?.(
        pieces.labels.map(({ id, name, side, anchor }) => {
          const point = new THREE.Vector3(...anchor).project(apartCamera);
          return {
            id,
            name,
            side,
            x: rect.left + ((point.x + 1) / 2) * rect.width,
            y: rect.top + ((1 - point.y) / 2) * rect.height,
          };
        }),
      );
    };

    // The parts a specimen names: at most one note shows at a time (timed moment > pinned
    // keyboard/touch inspect > closest anchor to cursor), oriented outward from the specimen's
    // projected center and flipped clear of HUD panels and frame edges.
    const noteAnchor = new THREE.Vector3();
    const originAnchor = new THREE.Vector3();
    let noteEls: HTMLLIElement[] = [];
    let noteLabelWidths: number[] = [];
    let noteShown: boolean[] = [];
    let hostOffsetX = 0;
    let hostOffsetY = 0;
    let hostWidth = 1;
    let hostHeight = 1;
    let hudObstacles: Array<{ left: number; top: number; right: number; bottom: number }> = [];

    const getNotesList = (): HTMLUListElement | null =>
      notesContainerPropRef.current?.current ?? internalNotesRef.current;

    const measureHudObstacles = (): void => {
      const list = getNotesList();
      const canvasRect = container.getBoundingClientRect();
      const hostRect = list ? list.getBoundingClientRect() : canvasRect;
      hostOffsetX = canvasRect.left - hostRect.left;
      hostOffsetY = canvasRect.top - hostRect.top;
      hostWidth = Math.max(1, hostRect.width || viewportWidth);
      hostHeight = Math.max(1, hostRect.height || viewportHeight);

      const nextObstacles: Array<{ left: number; top: number; right: number; bottom: number }> = [];
      const hudRoot = hudBoundsRootPropRef.current?.current;
      if (hudRoot) {
        for (const selector of [".xray-making-of", ".xray-stage-controls"]) {
          const el = hudRoot.querySelector<HTMLElement>(selector);
          if (!el) continue;
          const r = el.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) continue;
          nextObstacles.push({
            left: r.left - hostRect.left,
            top: r.top - hostRect.top,
            right: r.right - hostRect.left,
            bottom: r.bottom - hostRect.top,
          });
        }
      }
      hudObstacles = nextObstacles;

      for (let i = 0; i < noteEls.length; i++) {
        const span = noteEls[i].firstElementChild as HTMLElement | null;
        const measured = span?.offsetWidth ?? 0;
        if (measured > 0) noteLabelWidths[i] = measured;
      }
    };

    const buildNotes = (): void => {
      const list = getNotesList();
      if (!list) return;
      list.replaceChildren();
      noteEls = (currentSpecimen.data.notes ?? []).map((note) => {
        const item = document.createElement("li");
        item.className = "xray-reveal-note";
        item.dataset.side = note.side;
        item.dataset.note = note.id;
        const name = document.createElement("span");
        name.textContent = note.name;
        item.appendChild(name);
        list.appendChild(item);
        return item;
      });
      noteLabelWidths = (currentSpecimen.data.notes ?? []).map((note, i) => {
        const span = noteEls[i]?.firstElementChild as HTMLElement | null;
        return span?.offsetWidth || Math.round(note.name.length * 7.6 + 14);
      });
      noteShown = noteEls.map(() => false);
    };
    buildNotes();

    const noteX: number[] = [];
    const noteY: number[] = [];
    let hudMeasureRaf: number | null = null;

    const scheduleHudMeasure = (): void => {
      if (hudMeasureRaf !== null) window.cancelAnimationFrame(hudMeasureRaf);
      hudMeasureRaf = window.requestAnimationFrame(() => {
        hudMeasureRaf = null;
        if (!disposed) measureHudObstacles();
      });
    };

    const noteSideBlocked = (hx: number, hy: number, widthPx: number, side: "left" | "right"): boolean => {
      const total = 48 + widthPx;
      const left = side === "left" ? hx - total : hx;
      const right = side === "left" ? hx : hx + total;
      const top = hy - 12;
      const bottom = hy + 12;
      if (left < 12 || right > hostWidth - 12) return true;
      for (let i = 0; i < hudObstacles.length; i++) {
        const obs = hudObstacles[i];
        if (right > obs.left - 8 && left < obs.right + 8 && bottom > obs.top - 8 && top < obs.bottom + 8) {
          return true;
        }
      }
      return false;
    };

    const updateNotes = (): void => {
      const notes = currentSpecimen.data.notes;
      if (!notes || noteEls.length !== notes.length) return;
      const reach = windowSizePx * 0.55;
      const quiet = drive !== null || morphActive;

      originAnchor.set(0, 0, 0).project(camera);
      const specimenCenterX = ((originAnchor.x + 1) / 2) * viewportWidth + hostOffsetX;

      let timedWinner = -1;
      let cursorWinner = -1;
      let cursorBestDist = Infinity;

      for (let i = 0; i < notes.length; i++) {
        const note = notes[i];
        noteAnchor.set(note.anchor[0], note.anchor[1], note.anchor[2]).project(camera);
        noteX[i] = ((noteAnchor.x + 1) / 2) * viewportWidth;
        noteY[i] = ((1 - noteAnchor.y) / 2) * viewportHeight;

        if (quiet) continue;
        if (note.showsAt) {
          if (timedWinner === -1 && note.showsAt(motionTimeSec) > 0.5) {
            timedWinner = i;
          }
        } else if (cursorMix > 0.5 && pinnedNoteIndex === -1) {
          const dx = noteX[i] - cursorX;
          const dy = noteY[i] - cursorY;
          if (Math.abs(dx) <= reach && Math.abs(dy) <= reach) {
            const dist = Math.hypot(dx, dy);
            if (dist < cursorBestDist) {
              cursorBestDist = dist;
              cursorWinner = i;
            }
          }
        }
      }

      if (!quiet && pinnedNoteIndex >= 0 && pinnedNoteIndex < notes.length && !cursorInside) {
        targetCursorX = clamp(noteX[pinnedNoteIndex], 0, Math.max(1, viewportWidth));
        targetCursorY = clamp(noteY[pinnedNoteIndex], 0, Math.max(1, viewportHeight));
        targetCursorMix = 1;
      }

      const winner = quiet
        ? -1
        : timedWinner !== -1
          ? timedWinner
          : pinnedNoteIndex >= 0 && pinnedNoteIndex < notes.length
            ? pinnedNoteIndex
            : cursorWinner;

      for (let i = 0; i < notes.length; i++) {
        const show = i === winner;
        const item = noteEls[i];
        if (show) {
          const hx = noteX[i] + hostOffsetX;
          const hy = clamp(noteY[i] + hostOffsetY, 44, Math.max(44, hostHeight - 16));
          const outward: "left" | "right" =
            Math.abs(hx - specimenCenterX) < 6
              ? notes[i].side
              : hx >= specimenCenterX
                ? "right"
                : "left";
          const alt: "left" | "right" = outward === "left" ? "right" : "left";
          const widthPx = noteLabelWidths[i] || Math.round(notes[i].name.length * 7.6 + 14);
          const outwardBlocked = noteSideBlocked(hx, hy, widthPx, outward);
          const altBlocked = noteSideBlocked(hx, hy, widthPx, alt);
          if (outwardBlocked && altBlocked) {
            item.dataset.layout = "dock";
            item.style.transform = "";
          } else {
            delete item.dataset.layout;
            const resolvedSide = outwardBlocked ? alt : outward;
            if (item.dataset.side !== resolvedSide) {
              item.dataset.side = resolvedSide;
            }
            item.style.transform = `translate3d(${hx.toFixed(1)}px, ${hy.toFixed(1)}px, 0)`;
          }
        }
        if (show !== noteShown[i]) {
          item.dataset.visible = String(show);
          noteShown[i] = show;
        }
      }
    };

    const renderFrame = (): void => {
      if (disposed || contextLost) return;
      updateCameraTransform();
      renderer.render(scene, camera);
      updateNotes();
    };

    const stopLoop = (): void => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const shouldKeepRunning = (): boolean => {
      if (disposed || contextLost || document.hidden || !inView || reducedState) {
        return false;
      }
      // Pausing holds the cycle and the orbit, not the specimen's own moving part.
      if (drive || !pausedState || currentSpecimen.hasMotion) return true;

      const hasCursorMotion =
        Math.abs(cursorMix - targetCursorMix) > 0.002 ||
        (cursorMix > 0.002 &&
          (Math.abs(cursorX - targetCursorX) > 0.35 || Math.abs(cursorY - targetCursorY) > 0.35));
      const hasOffsetMotion = Math.abs(currentOffsetX - (drive ? 0 : cameraOffsetX)) > 0.0005;
      const hasInertia = Math.abs(velYaw) > 0.002 || Math.abs(velPitch) > 0.002;
      return (
        morphActive ||
        condenseActive ||
        activePointerId !== null ||
        hasInertia ||
        hasCursorMotion ||
        hasOffsetMotion ||
        resettingView
      );
    };

    const updateAnimatedSpecimenParts = (): void => {
      if (!positionAttr || !currentSpecimen.hasMotion || !currentSpecimen.data.motion) return;
      const motion = currentSpecimen.data.motion;
      const posArr = positionAttr.array as Float32Array;
      positionAttr.clearUpdateRanges();

      for (const range of currentSpecimen.animatedRanges) {
        const end = range.start + range.count;
        for (let i = range.start; i < end; i++) {
          evaluateMotionPoint(
            motion.channel[i] as MotionChannel,
            motion.offset[i],
            motionTimeSec,
            posArr,
            i * 3,
            motion.rest,
          );
        }
        positionAttr.addUpdateRange(range.start * 3, range.count * 3);
      }
      positionAttr.needsUpdate = true;
    };

    const resetAnimatedSpecimenToRest = (): void => {
      if (!positionAttr || !currentSpecimen.hasMotion) return;
      const posArr = positionAttr.array as Float32Array;
      const srcArr = currentSpecimen.data.positions;
      positionAttr.clearUpdateRanges();

      for (const range of currentSpecimen.animatedRanges) {
        const startF = range.start * 3;
        const endF = (range.start + range.count) * 3;
        posArr.set(srcArr.subarray(startF, endF), startF);
        positionAttr.addUpdateRange(startF, range.count * 3);
      }
      positionAttr.needsUpdate = true;
    };

    const tick = (nowMs: number): void => {
      rafId = null;
      if (disposed || contextLost || document.hidden || !inView || reducedState) return;

      const dtSec = Math.min(0.05, Math.max(0.0005, (nowMs - lastFrameMs) / 1000));
      const dtMs = dtSec * 1000;
      lastFrameMs = nowMs;

      if (drive) {
        applyTeardownPose();
        renderFrame();
        if (shouldKeepRunning()) rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (condenseActive && !condenseHeld) {
        condenseElapsedMs += dtMs;
        const p = clamp(condenseElapsedMs / MOTION_PROFILE.particleCondenseMs, 0, 1);
        uniforms.uCondense.value = 1 - Math.pow(1 - p, 3);
        if (p >= 1) condenseActive = false;
      }

      if (morphActive) {
        morphElapsedMs += dtMs;
        morphProgress = clamp(morphElapsedMs / MOTION_PROFILE.morphDurationMs, 0, 1);
        uniforms.uMorph.value = morphProgress;
        currentAccent.lerpVectors(fromAccent, targetAccent, easeInOutCubic(morphProgress));
        if (morphProgress >= 1) {
          morphActive = false;
          uniforms.uSwirl.value = 0;
          currentAccent.copy(targetAccent);
          motionTimeSec = 0;
        }
      }

      if (!pausedState) {
        simTimeSec += dtSec;
        uniforms.uTime.value = simTimeSec;

        ambientCycleMs = (ambientCycleMs + dtMs) % MOTION_PROFILE.ambientSweepPeriodMs;
        uniforms.uAmbientPhase.value = mapAmbientCycleToPhase(ambientCycleMs);
      }

      if (!morphActive && currentSpecimen.hasMotion) {
        motionTimeSec += dtSec;
        updateAnimatedSpecimenParts();
      }

      // Smoothly ease horizontal frustum offset when arriving out of teardown.
      const targetOffsetX = drive ? 0 : cameraOffsetX;
      if (Math.abs(currentOffsetX - targetOffsetX) > 0.0005) {
        currentOffsetX += (targetOffsetX - currentOffsetX) * (1 - Math.exp(-6.5 * dtSec));
      } else {
        currentOffsetX = targetOffsetX;
      }

      // Orbit inertia: coast gently back to idle rotation when active, or ease to reset pose.
      if (resettingView && activePointerId === null) {
        const resetDamp = 1 - Math.exp(-8 * dtSec);
        const yawDiff = Math.atan2(Math.sin(STAGE_YAW - yaw), Math.cos(STAGE_YAW - yaw));
        const pitchDiff = STAGE_PITCH - pitch;
        yaw += yawDiff * resetDamp;
        pitch += pitchDiff * resetDamp;
        velYaw = 0;
        velPitch = 0;
        if (Math.abs(yawDiff) < 0.002 && Math.abs(pitchDiff) < 0.002) {
          yaw = STAGE_YAW;
          pitch = STAGE_PITCH;
          resettingView = false;
        }
      } else if (activePointerId === null) {
        const targetIdleVel = pausedState ? 0 : MOTION_PROFILE.idleOrbitRadPerSec;
        const damp = 1 - Math.exp(-3.4 * dtSec);
        velYaw += (targetIdleVel - velYaw) * damp;
        velPitch += (0 - velPitch) * damp;
        yaw += velYaw * dtSec;
        pitch = clamp(pitch + velPitch * dtSec, MIN_PITCH, MAX_PITCH);
      }

      // Cursor X-Ray window damping
      const cursorAlpha = 1 - Math.pow(1 - MOTION_PROFILE.cursorLerp, dtSec * 60);
      cursorX += (targetCursorX - cursorX) * cursorAlpha;
      cursorY += (targetCursorY - cursorY) * cursorAlpha;
      cursorMix += (targetCursorMix - cursorMix) * cursorAlpha;
      if (Math.abs(cursorMix - targetCursorMix) < 0.001) {
        cursorMix = targetCursorMix;
      }
      syncCursorOverlayAndUniforms();

      renderFrame();

      if (shouldKeepRunning()) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureRunning = (): void => {
      if (rafId !== null || !shouldKeepRunning()) return;
      lastFrameMs = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const resize = (): void => {
      if (disposed) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width <= 0 || height <= 0) return;

      viewportWidth = width;
      viewportHeight = height;

      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(width, height, false);
      uniforms.uPixelRatio.value = nextDpr;

      const aspect = width / height;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      const framing = stageCamera(width, height, window.matchMedia("(max-width: 800px)").matches);
      cameraDistance = framing.distance;
      cameraTargetY = framing.targetY;
      cameraOffsetX = framing.offsetX;
      currentOffsetX = drive ? 0 : cameraOffsetX;

      windowSizePx = computeWindowSizePx(width);
      uniforms.uWindowHalfSize.value.set(windowSizePx / width, windowSizePx / height);
      const box = cursorBoxRef.current;
      if (box) {
        box.style.width = `${windowSizePx}px`;
        box.style.height = `${windowSizePx}px`;
      }

      measureHudObstacles();
      syncCursorOverlayAndUniforms();
      updateTeardownOrigin();
      applyTeardownPose();
      renderFrame();
    };

    resize();

    // Observers & visibility lifecycle
    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(container);
    const hudRootForObserver = hudBoundsRootPropRef.current?.current;
    const hudResizeObserver = hudRootForObserver ? new ResizeObserver(() => measureHudObstacles()) : null;
    if (hudRootForObserver && hudResizeObserver) {
      for (const selector of [".xray-making-of", ".xray-stage-controls"]) {
        const el = hudRootForObserver.querySelector(selector);
        if (el) hudResizeObserver.observe(el);
      }
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inView = entry.isIntersecting;
        if (!inView) {
          stopLoop();
        } else if (reducedState) {
          renderFrame();
        } else {
          ensureRunning();
        }
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = (): void => {
      if (document.hidden) {
        stopLoop();
      } else if (reducedState) {
        renderFrame();
      } else {
        ensureRunning();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Fine-pointer cursor X-Ray window & drag-to-orbit handlers
    const isFinePointer = (event: PointerEvent): boolean =>
      event.pointerType !== "touch" &&
      (event.pointerType === "mouse" || window.matchMedia("(hover: hover) and (pointer: fine)").matches);

    const clearPinnedNote = (): void => {
      if (pinnedNoteIndex === -1) return;
      pinnedNoteIndex = -1;
      onInspectNoteChangeRef.current?.(null);
      if (!cursorInside) {
        targetCursorMix = 0;
        if (reducedState) {
          cursorMix = 0;
          syncCursorOverlayAndUniforms();
          renderFrame();
        } else {
          ensureRunning();
        }
      }
    };

    const stepPinnedNote = (): void => {
      const notes = currentSpecimen.data.notes;
      if (!notes || notes.length === 0 || drive !== null) return;
      const inspectable: number[] = [];
      for (let i = 0; i < notes.length; i++) {
        if (!notes[i].showsAt) inspectable.push(i);
      }
      if (inspectable.length === 0) return;

      const currentPos = inspectable.indexOf(pinnedNoteIndex);
      if (currentPos === inspectable.length - 1) {
        clearPinnedNote();
        return;
      }

      const nextIdx = inspectable[currentPos + 1];
      pinnedNoteIndex = nextIdx;
      const chosen = notes[nextIdx];
      onInspectNoteChangeRef.current?.(chosen.name);

      updateCameraTransform();
      noteAnchor.set(chosen.anchor[0], chosen.anchor[1], chosen.anchor[2]).project(camera);
      const px = clamp(((noteAnchor.x + 1) / 2) * viewportWidth, 0, Math.max(1, viewportWidth));
      const py = clamp(((1 - noteAnchor.y) / 2) * viewportHeight, 0, Math.max(1, viewportHeight));

      if (cursorMix <= 0.01) {
        cursorX = px;
        cursorY = py;
      }
      targetCursorX = px;
      targetCursorY = py;
      targetCursorMix = 1;

      if (reducedState) {
        cursorX = px;
        cursorY = py;
        cursorMix = 1;
        syncCursorOverlayAndUniforms();
        renderFrame();
      } else {
        ensureRunning();
      }
    };

    const resetView = (): void => {
      clearPinnedNote();
      velYaw = 0;
      velPitch = 0;
      if (reducedState) {
        yaw = STAGE_YAW;
        pitch = STAGE_PITCH;
        renderFrame();
      } else {
        resettingView = true;
        ensureRunning();
      }
    };

    const updateCursorFromPointer = (event: PointerEvent): void => {
      if (!isFinePointer(event)) return;
      if (pinnedNoteIndex !== -1) {
        pinnedNoteIndex = -1;
        onInspectNoteChangeRef.current?.(null);
      }
      const rect = container.getBoundingClientRect();
      const px = clamp(event.clientX - rect.left, 0, Math.max(1, rect.width));
      const py = clamp(event.clientY - rect.top, 0, Math.max(1, rect.height));

      if (!cursorInside) {
        cursorX = px;
        cursorY = py;
        cursorInside = true;
      }
      targetCursorX = px;
      targetCursorY = py;
      targetCursorMix = 1;

      if (reducedState) {
        cursorX = px;
        cursorY = py;
        cursorMix = 1;
        syncCursorOverlayAndUniforms();
        renderFrame();
      } else {
        ensureRunning();
      }
    };

    const onPointerEnter = (event: PointerEvent): void => {
      updateCursorFromPointer(event);
    };

    const onPointerDown = (event: PointerEvent): void => {
      updateCursorFromPointer(event);
      if (activePointerId !== null) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      activePointerId = event.pointerId;
      activePointerType = event.pointerType;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      lastPointerTimeMs = performance.now();
      pointerTravel = 0;
      dragVelYaw = 0;
      dragVelPitch = 0;
      resettingView = false;
      canvas.style.cursor = "grabbing";
      onDragChangeRef.current?.(true);

      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic pointer events without an active browser pointer ID cannot be captured.
      }

      if (!reducedState) {
        ensureRunning();
      }
    };

    const onPointerMove = (event: PointerEvent): void => {
      updateCursorFromPointer(event);
      if (activePointerId !== event.pointerId) return;

      const now = performance.now();
      const dtSec = clamp((now - lastPointerTimeMs) / 1000, 0.004, 0.05);
      const dx = event.clientX - lastPointerX;
      const dy = event.clientY - lastPointerY;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      lastPointerTimeMs = now;
      pointerTravel += Math.hypot(dx, dy);

      if (pointerTravel > 8 && pinnedNoteIndex !== -1) {
        clearPinnedNote();
      }

      const yawDelta = -dx * 0.0065;
      yaw += yawDelta;
      const instVelYaw = clamp(yawDelta / dtSec, -3.5, 3.5);
      dragVelYaw = dragVelYaw * 0.4 + instVelYaw * 0.6;

      // Touch drags keep vertical movement free for page scrolling (touch-action: pan-y).
      if (activePointerType !== "touch") {
        const pitchDelta = dy * 0.0052;
        pitch = clamp(pitch + pitchDelta, MIN_PITCH, MAX_PITCH);
        const instVelPitch = clamp(pitchDelta / dtSec, -2.5, 2.5);
        dragVelPitch = dragVelPitch * 0.4 + instVelPitch * 0.6;
      }

      if (reducedState) {
        renderFrame();
      }
    };

    const releasePointer = (event: PointerEvent, isCancel: boolean): void => {
      if (activePointerId !== event.pointerId) return;
      const wasTouch = activePointerType === "touch";
      const wasTap = !isCancel && pointerTravel < 8;
      activePointerId = null;
      activePointerType = "";
      canvas.style.cursor = "grab";
      onDragChangeRef.current?.(false);

      try {
        if (canvas.hasPointerCapture(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore if capture was already released by the browser.
      }

      if (wasTouch && wasTap) {
        velYaw = 0;
        velPitch = 0;
        stepPinnedNote();
        return;
      }

      if (reducedState) {
        velYaw = 0;
        velPitch = 0;
        return;
      }

      const stale = performance.now() - lastPointerTimeMs > 80;
      const damp = stale ? 0.35 : 1;
      velYaw = dragVelYaw * damp;
      velPitch = isCancel ? 0 : dragVelPitch * damp;
      ensureRunning();
    };

    const onPointerUp = (event: PointerEvent): void => releasePointer(event, false);
    const onPointerCancel = (event: PointerEvent): void => releasePointer(event, true);

    const onPointerLeave = (event: PointerEvent): void => {
      if (event.pointerType === "touch") return;
      cursorInside = false;
      if (pinnedNoteIndex !== -1) return;
      targetCursorMix = 0;

      if (reducedState) {
        cursorMix = 0;
        syncCursorOverlayAndUniforms();
        renderFrame();
      } else {
        ensureRunning();
      }
    };

    const onDoubleClick = (): void => {
      if (drive === null) resetView();
    };

    const onKeyDown = (event: KeyboardEvent): void => {
      if (drive !== null) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        resettingView = false;
        yaw -= 0.22;
        velYaw = 0;
        if (reducedState) renderFrame();
        else ensureRunning();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        resettingView = false;
        yaw += 0.22;
        velYaw = 0;
        if (reducedState) renderFrame();
        else ensureRunning();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        resettingView = false;
        pitch = clamp(pitch - 0.16, MIN_PITCH, MAX_PITCH);
        velPitch = 0;
        if (reducedState) renderFrame();
        else ensureRunning();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        resettingView = false;
        pitch = clamp(pitch + 0.16, MIN_PITCH, MAX_PITCH);
        velPitch = 0;
        if (reducedState) renderFrame();
        else ensureRunning();
      } else if (event.key === "r" || event.key === "R") {
        event.preventDefault();
        resetView();
      } else if (event.key === "i" || event.key === "I" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        stepPinnedNote();
      } else if (event.key === "Escape" && pinnedNoteIndex !== -1) {
        event.preventDefault();
        clearPinnedNote();
      }
    };

    canvas.addEventListener("pointerenter", onPointerEnter);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerCancel);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("dblclick", onDoubleClick);
    container.addEventListener("keydown", onKeyDown);

    // WebGL context loss & restore handling
    const onContextLost = (event: Event): void => {
      event.preventDefault();
      contextLost = true;
      activePointerId = null;
      activePointerType = "";
      canvas.style.cursor = "grab";
      stopLoop();
      // Dispose pre-loss GL handles before a restore swaps the underlying context.
      disposeSceneObjects();
      canvas.style.display = "none";
      const box = cursorBoxRef.current;
      if (box) box.style.opacity = "0";
      setWebglFallback(true);
      onReadyRef.current?.("fallback");
    };

    const onContextRestored = (): void => {
      if (disposed) return;
      contextLost = false;
      renderer.setClearColor(0x000000, 0);
      buildSceneObjects();
      morphActive = false;
      morphProgress = 1;
      condenseActive = false;
      uniforms.uMorph.value = 1;
      uniforms.uSwirl.value = 0;
      uniforms.uCondense.value = 1;
      const rgb = currentSpecimen.data.accent.rgb;
      currentAccent.set(rgb[0], rgb[1], rgb[2]);
      fromAccent.copy(currentAccent);
      targetAccent.copy(currentAccent);

      canvas.style.display = "block";
      setWebglFallback(false);
      resize();
      renderFrame();
      ensureRunning();
    };

    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    // Expose live controller for prop updates without recreating WebGLRenderer
    controllerRef.current = {
      setProject: (nextProjectId: string) => {
        if (disposed || nextProjectId === currentProjectId) return;

        const nextSpecimen = getCachedSpecimen(nextProjectId);
        currentProjectId = nextProjectId;
        currentSpecimen = nextSpecimen;
        motionTimeSec = 0;
        clearPinnedNote();
        buildNotes();
        scheduleHudMeasure();

        const rgb = nextSpecimen.data.accent.rgb;
        fromAccent.copy(currentAccent);
        targetAccent.set(rgb[0], rgb[1], rgb[2]);

        if (contextLost || !positionAttr || !fromPositionAttr || !weightAttr || !phaseAttr) {
          currentAccent.copy(targetAccent);
          return;
        }

        const fromArr = fromPositionAttr.array as Float32Array;
        const posArr = positionAttr.array as Float32Array;
        const phaseArr = phaseAttr.array as Float32Array;

        if (morphActive && morphProgress < 1) {
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            const delay = fract(phaseArr[i] * 0.6180339887) * 0.16;
            const staggered = clamp((morphProgress - delay) / 0.84, 0, 1);
            const eased = easeInOutCubic(staggered);
            const idx = i * 3;
            fromArr[idx] = fromArr[idx] + (posArr[idx] - fromArr[idx]) * eased;
            fromArr[idx + 1] = fromArr[idx + 1] + (posArr[idx + 1] - fromArr[idx + 1]) * eased;
            fromArr[idx + 2] = fromArr[idx + 2] + (posArr[idx + 2] - fromArr[idx + 2]) * eased;
          }
        } else {
          fromArr.set(posArr);
        }
        fromPositionAttr.clearUpdateRanges();
        fromPositionAttr.needsUpdate = true;

        posArr.set(nextSpecimen.data.positions);
        positionAttr.clearUpdateRanges();
        positionAttr.needsUpdate = true;

        const wtArr = weightAttr.array as Float32Array;
        wtArr.set(nextSpecimen.data.weights);
        weightAttr.clearUpdateRanges();
        weightAttr.needsUpdate = true;

        if (reducedState) {
          morphActive = false;
          morphProgress = 1;
          morphElapsedMs = MOTION_PROFILE.morphDurationMs;
          uniforms.uMorph.value = 1;
          uniforms.uSwirl.value = 0;
          uniforms.uCondense.value = 1;
          currentAccent.copy(targetAccent);
          renderFrame();
        } else {
          morphActive = true;
          morphProgress = 0;
          morphElapsedMs = 0;
          uniforms.uMorph.value = 0;
          uniforms.uSwirl.value = MOTION_PROFILE.swirlStrength;
          ensureRunning();
        }
      },

      setReducedMotion: (nextReduced: boolean) => {
        if (disposed || nextReduced === reducedState) return;
        reducedState = nextReduced;

        if (nextReduced) {
          stopLoop();
          condenseActive = false;
          morphActive = false;
          morphProgress = 1;
          velYaw = 0;
          velPitch = 0;
          simTimeSec = 0;
          motionTimeSec = 0;
          uniforms.uTime.value = 0;
          uniforms.uMorph.value = 1;
          uniforms.uSwirl.value = 0;
          uniforms.uCondense.value = 1;
          uniforms.uAmbientPhase.value = 0.5;
          currentAccent.copy(targetAccent);
          resetAnimatedSpecimenToRest();
          if (cursorInside) {
            cursorX = targetCursorX;
            cursorY = targetCursorY;
            cursorMix = 1;
          } else {
            cursorMix = 0;
          }
          syncCursorOverlayAndUniforms();
          renderFrame();
        } else {
          velYaw = MOTION_PROFILE.idleOrbitRadPerSec;
          ensureRunning();
        }
      },

      setPaused: (nextPaused: boolean) => {
        if (disposed || nextPaused === pausedState) return;
        pausedState = nextPaused;
        if (!reducedState) {
          ensureRunning();
        }
      },

      setTeardown: (next: TeardownDrive | null) => {
        if (disposed) return;
        const wasDriven = drive !== null;
        const opened = next !== null && next.openedAt !== null && next.openedAt !== drive?.openedAt;
        drive = next;

        if (next) {
          condenseActive = false;
          if (!wasDriven) {
            // The pieces are measured from the opening pose, so moving parts start there.
            motionTimeSec = 0;
            resetAnimatedSpecimenToRest();
          }
          updateTeardownOrigin();
          applyTeardownPose();
          if (opened) reportTeardownLabels();
        } else if (wasDriven) {
          // Finished or skipped: closed, gathered, and starting to orbit from rest.
          uniforms.uGather.value = 1;
          uniforms.uApart.value = 0;
          uniforms.uTrail.value = 1;
          uniforms.uCondense.value = 1;
          velYaw = 0;
          velPitch = 0;
          syncCursorOverlayAndUniforms();
        } else {
          return;
        }
        renderFrame();
        ensureRunning();
      },

      setCondenseHeld: (held: boolean) => {
        if (disposed || held === condenseHeld) return;
        condenseHeld = held;
        if (!held) {
          lastFrameMs = performance.now();
          ensureRunning();
        }
      },
    };

    // Initial render / RAF kickoff
    renderFrame();
    if (!reducedState) {
      ensureRunning();
    }
    // One frame later, so the first render has been presented.
    const readyRaf = window.requestAnimationFrame(() => {
      if (!disposed) onReadyRef.current?.("canvas");
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(readyRaf);
      if (hudMeasureRaf !== null) window.cancelAnimationFrame(hudMeasureRaf);
      controllerRef.current = null;
      stopLoop();
      onDragChangeRef.current?.(false);
      getNotesList()?.replaceChildren();

      resizeObserver.disconnect();
      hudResizeObserver?.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);

      canvas.removeEventListener("pointerenter", onPointerEnter);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerCancel);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("dblclick", onDoubleClick);
      container.removeEventListener("keydown", onKeyDown);

      // Remove context-loss listeners first so forceContextLoss() releases immediately without triggering fallback state.
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);

      disposeSceneObjects();
      renderer.dispose();
      try {
        renderer.forceContextLoss();
      } catch {
        // Context may already be lost on constrained devices.
      }
      canvas.remove();
    };
  }, []);

  useEffect(() => {
    activeProjectIdRef.current = activeProjectId;
    controllerRef.current?.setProject(activeProjectId);
  }, [activeProjectId]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    controllerRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    pausedRef.current = paused;
    controllerRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    holdCondenseRef.current = holdCondense;
    controllerRef.current?.setCondenseHeld(holdCondense);
  }, [holdCondense]);

  useEffect(() => {
    notesContainerPropRef.current = notesContainerRef;
  }, [notesContainerRef]);

  useEffect(() => {
    hudBoundsRootPropRef.current = hudBoundsRootRef;
  }, [hudBoundsRootRef]);

  useEffect(() => {
    onDragChangeRef.current = onDragChange;
  }, [onDragChange]);

  useEffect(() => {
    onInspectNoteChangeRef.current = onInspectNoteChange;
  }, [onInspectNoteChange]);

  useEffect(() => {
    onTeardownLabelsRef.current = onTeardownLabels;
  }, [onTeardownLabels]);

  useEffect(() => {
    teardownRef.current = teardown;
    controllerRef.current?.setTeardown(teardown);
  }, [teardown]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  return (
    <div
      ref={containerRef}
      className="xray-canvas-shell"
      role={!webglFallback ? "region" : undefined}
      tabIndex={!webglFallback ? 0 : undefined}
      aria-label={!webglFallback ? accessibleStageLabel : undefined}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {webglFallback && (
        <div
          className="xray-webgl-fallback"
          data-testid="xray-webgl-fallback"
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            padding: "24px",
          }}
        >
          <XRayEmblem projectId={activeProjectId} />
        </div>
      )}
      {!notesContainerRef && <ul ref={internalNotesRef} className="xray-reveal-notes" aria-hidden="true" />}
      <div
        ref={cursorBoxRef}
        className="xray-cursor-window"
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "118px",
          height: "118px",
          pointerEvents: "none",
          opacity: 0,
          border: "1px solid rgba(236, 236, 230, 0.28)",
          boxShadow: "inset 0 0 0 1px rgba(11, 12, 14, 0.35)",
          borderRadius: "2px",
          transform: "translate3d(-9999px, -9999px, 0)",
          willChange: "transform, opacity",
        }}
      >
        {CURSOR_CORNERS.map((corner) => (
          <span
            key={corner.key}
            style={{
              position: "absolute",
              [corner.vEdge]: -1,
              [corner.hEdge]: -1,
              width: 8,
              height: 8,
              borderTop: corner.vEdge === "top" ? `1.5px solid ${accentHex}` : undefined,
              borderBottom: corner.vEdge === "bottom" ? `1.5px solid ${accentHex}` : undefined,
              borderLeft: corner.hEdge === "left" ? `1.5px solid ${accentHex}` : undefined,
              borderRight: corner.hEdge === "right" ? `1.5px solid ${accentHex}` : undefined,
            }}
          />
        ))}
      </div>
    </div>
  );
}
