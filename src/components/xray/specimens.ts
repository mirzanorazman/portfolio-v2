/** Projects with a hand-tuned specimen; every other project gets the procedural default. */
type SpecimenId = "versus" | "salaread" | "metro" | "website";

import { tablePlacement } from "@/components/worktable/table-layout";
import { TABLE_COLUMNS, type PlacedItem } from "@/components/worktable/table-plan";
import { fragmentById, photoById, projectById } from "@/content/workshop";

export const PARTICLE_COUNT = 3200;

export type SpecimenAccent = {
  hex: string;
  rgb: [number, number, number];
  shapeLabel: string;
};

// Moving parts share one contract, so the canvas has a single morph path.
export const MOTION_CHANNEL = {
  static: 0,
  train: 1,
  sand: 2,
  /** Rigid parts that turn with the hourglass; `rest` holds their local position. */
  glass: 3,
  /** Hourglass sand starting in the top bulb, and in the bottom; `rest` holds sand coordinates. */
  grainsA: 4,
  grainsB: 5,
  /** The Versus shuttle in flight; `rest` holds its shape around the cork. */
  shuttle: 6,
  /** The short wake behind the shuttle; `offset` is how far behind, `rest` a small spread. */
  wake: 7,
  /** Things on the website's table, lifting in table order; `rest` holds their place on the top. */
  lift: 8,
} as const;
export type MotionChannel = (typeof MOTION_CHANNEL)[keyof typeof MOTION_CHANNEL];

export type MotionMeta = {
  channel: Uint8Array;
  offset: Float32Array;
  /** Three per particle, for channels that move from a stored pose rather than an offset alone. */
  rest?: Float32Array;
};

/** A part named beside the specimen when the reveal window passes over its anchor. */
export type SpecimenNote = {
  id: string;
  name: string;
  /** World position of the named point at rest. */
  anchor: readonly [number, number, number];
  side: "left" | "right";
  /** Shows the note without the cursor, 0–1, at a given motion time: for a moment worth naming. */
  showsAt?: (motionTimeSec: number) => number;
};

export type SpecimenPieceId = "cork" | "collar" | "feathers" | "stitching" | "crown";

export type SpecimenPieceLabel = {
  id: SpecimenPieceId;
  name: string;
  /** World position of the labelled point while the specimen is apart. */
  anchor: readonly [number, number, number];
  side: "left" | "right";
};

export type SpecimenTeardown = {
  /** Three per particle, added to its position while apart. */
  apartOffsets: Float32Array;
  /** One per particle: 1 for the flight trail, which appears only as the pieces close. */
  trail: Float32Array;
  labels: readonly SpecimenPieceLabel[];
};

export type SpecimenGeometryData = {
  positions: Float32Array;
  weights: Float32Array;
  accent: SpecimenAccent;
  motion?: MotionMeta;
  teardown?: SpecimenTeardown;
  notes?: readonly SpecimenNote[];
};

const PROJECT_ACCENTS: Record<SpecimenId, SpecimenAccent> = {
  versus: {
    hex: "#ff6b4a",
    rgb: [255 / 255, 107 / 255, 74 / 255],
    shapeLabel: "Mid-rally · Doubles",
  },
  salaread: {
    hex: "#a9c48d",
    rgb: [169 / 255, 196 / 255, 141 / 255],
    shapeLabel: "Payday Hourglass",
  },
  metro: {
    hex: "#86b6f0",
    rgb: [134 / 255, 182 / 255, 240 / 255],
    shapeLabel: "KLCC · Kelana Jaya Line",
  },
  website: {
    hex: "#cbb7e0",
    rgb: [203 / 255, 183 / 255, 224 / 255],
    shapeLabel: "The Workbench Table",
  },
};

const FALLBACK_ACCENT: SpecimenAccent = {
  hex: "#e2d9c8",
  rgb: [226 / 255, 217 / 255, 200 / 255],
  shapeLabel: "Workshop Specimen",
};

const SPECIMEN_SEEDS: Record<SpecimenId, number> = {
  versus: 0x56455253,
  salaread: 0x53414c41,
  metro: 0x4d455452,
  website: 0x57454253,
};

const TWO_PI = Math.PI * 2;

function isKnownProjectId(projectId: string): projectId is SpecimenId {
  return Object.prototype.hasOwnProperty.call(PROJECT_ACCENTS, projectId);
}

function cloneAccent(accent: SpecimenAccent): SpecimenAccent {
  return {
    hex: accent.hex,
    rgb: [accent.rgb[0], accent.rgb[1], accent.rgb[2]],
    shapeLabel: accent.shapeLabel,
  };
}

/**
 * Returns the warm X-Ray reveal accent and silhouette label for a project ID,
 * falling back to warm ivory for unknown future entries.
 */
export function getSpecimenAccent(projectId: string): SpecimenAccent {
  return cloneAccent(isKnownProjectId(projectId) ? PROJECT_ACCENTS[projectId] : FALLBACK_ACCENT);
}

function hashSeed(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) || 0x9e3779b9;
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Largest-remainder apportionment keeps part budgets summing strictly to `total`.
function allocatePartCounts(total: number, shares: readonly number[]): number[] {
  const result = new Array<number>(shares.length).fill(0);
  if (total <= 0 || shares.length === 0) return result;

  let shareSum = 0;
  for (let i = 0; i < shares.length; i++) shareSum += shares[i];
  if (shareSum <= 0) {
    result[0] = total;
    return result;
  }

  const remainders = new Array<number>(shares.length);
  let assigned = 0;
  for (let i = 0; i < shares.length; i++) {
    const exact = (total * shares[i]) / shareSum;
    const base = Math.floor(exact);
    result[i] = base;
    remainders[i] = exact - base;
    assigned += base;
  }

  let left = total - assigned;
  while (left > 0) {
    let bestIdx = 0;
    let bestRem = -1;
    for (let i = 0; i < remainders.length; i++) {
      if (remainders[i] > bestRem) {
        bestRem = remainders[i];
        bestIdx = i;
      }
    }
    result[bestIdx]++;
    remainders[bestIdx] = -1;
    left--;
  }
  return result;
}

type TransformFn = (lx: number, ly: number, lz: number, out: Float32Array, outIndex: number) => void;

type PointWriter = {
  readonly positions: Float32Array;
  readonly weights: Float32Array;
  readonly count: number;
  remaining: () => number;
  push: (x: number, y: number, z: number, weight: number, jitter?: number) => void;
  pushAnimated: (
    channel: MotionChannel,
    offset: number,
    weight: number,
    rest0?: number,
    rest1?: number,
    rest2?: number,
  ) => void;
  /** While set, `push` and everything built on it store points as rest poses on this channel. */
  setRigid: (channel: MotionChannel | null) => void;
  line: (
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    steps: number,
    weight: number,
    jitter?: number,
  ) => void;
  rectXY: (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    z: number,
    budget: number,
    weight: number,
    jitter?: number,
  ) => void;
  boxWireframe: (
    cx: number,
    cy: number,
    cz: number,
    sx: number,
    sy: number,
    sz: number,
    budget: number,
    weight: number,
    jitter?: number,
  ) => void;
  fillRemainingCircleXZ: (y: number, radius: number, weight: number) => void;
};

function createWriter(
  count: number,
  rng: () => number,
  transform?: TransformFn,
  motion?: MotionMeta,
): PointWriter {
  const positions = new Float32Array(count * 3);
  const weights = new Float32Array(count);
  let idx = 0;
  let rigidChannel: MotionChannel | null = null;

  const pushAnimated = (
    channel: MotionChannel,
    offset: number,
    weight: number,
    rest0 = 0,
    rest1 = 0,
    rest2 = 0,
  ): void => {
    if (idx >= count || !motion) return;
    motion.channel[idx] = channel;
    motion.offset[idx] = offset;
    if (motion.rest) {
      motion.rest[idx * 3] = rest0;
      motion.rest[idx * 3 + 1] = rest1;
      motion.rest[idx * 3 + 2] = rest2;
    }
    // Read back Float32-quantized values so t = 0 matches evaluateMotionPoint bit-for-bit.
    evaluateMotionPoint(channel, motion.offset[idx], 0, positions, idx * 3, motion.rest);
    weights[idx] = Math.max(0, Math.min(1, weight));
    idx++;
  };

  const push = (x: number, y: number, z: number, weight: number, jitter = 0): void => {
    if (idx >= count) return;
    const jx = jitter > 0 ? (rng() - 0.5) * 2 * jitter : 0;
    const jy = jitter > 0 ? (rng() - 0.5) * 2 * jitter : 0;
    const jz = jitter > 0 ? (rng() - 0.5) * 2 * jitter : 0;
    if (rigidChannel !== null) {
      pushAnimated(rigidChannel, 0, weight, x + jx, y + jy, z + jz);
      return;
    }
    const outIdx = idx * 3;
    if (transform) {
      transform(x + jx, y + jy, z + jz, positions, outIdx);
    } else {
      positions[outIdx] = x + jx;
      positions[outIdx + 1] = y + jy;
      positions[outIdx + 2] = z + jz;
    }
    weights[idx] = Math.max(0, Math.min(1, weight));
    idx++;
  };

  const line = (
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    steps: number,
    weight: number,
    jitter = 0,
  ): void => {
    const n = Math.min(steps, count - idx);
    if (n <= 0) return;
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      push(
        x0 + (x1 - x0) * t,
        y0 + (y1 - y0) * t,
        z0 + (z1 - z0) * t,
        weight,
        jitter,
      );
    }
  };

  const emitEdges = (
    edges: readonly [number, number, number, number, number, number][],
    budget: number,
    weight: number,
    jitter = 0,
  ): void => {
    const usable = Math.min(budget, count - idx);
    if (usable <= 0) return;
    const lengths = edges.map(([x0, y0, z0, x1, y1, z1]) => Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const counts = allocatePartCounts(usable, lengths);
    for (let e = 0; e < edges.length; e++) {
      const [x0, y0, z0, x1, y1, z1] = edges[e];
      line(x0, y0, z0, x1, y1, z1, counts[e], weight, jitter);
    }
  };

  return {
    positions,
    weights,
    count,
    remaining: () => Math.max(0, count - idx),
    push,
    pushAnimated,
    setRigid: (channel) => {
      rigidChannel = channel;
    },
    line,
    rectXY: (x0, y0, x1, y1, z, budget, weight, jitter = 0) => {
      emitEdges(
        [
          [x0, y0, z, x1, y0, z],
          [x1, y0, z, x1, y1, z],
          [x1, y1, z, x0, y1, z],
          [x0, y1, z, x0, y0, z],
        ],
        budget,
        weight,
        jitter,
      );
    },
    boxWireframe: (cx, cy, cz, sx, sy, sz, budget, weight, jitter = 0) => {
      const hx = sx * 0.5;
      const hy = sy * 0.5;
      const hz = sz * 0.5;
      emitEdges(
        [
          [cx - hx, cy - hy, cz - hz, cx + hx, cy - hy, cz - hz],
          [cx - hx, cy + hy, cz - hz, cx + hx, cy + hy, cz - hz],
          [cx - hx, cy - hy, cz + hz, cx + hx, cy - hy, cz + hz],
          [cx - hx, cy + hy, cz + hz, cx + hx, cy + hy, cz + hz],
          [cx - hx, cy - hy, cz - hz, cx - hx, cy + hy, cz - hz],
          [cx + hx, cy - hy, cz - hz, cx + hx, cy + hy, cz - hz],
          [cx - hx, cy - hy, cz + hz, cx - hx, cy + hy, cz + hz],
          [cx + hx, cy - hy, cz + hz, cx + hx, cy + hy, cz + hz],
          [cx - hx, cy - hy, cz - hz, cx - hx, cy - hy, cz + hz],
          [cx + hx, cy - hy, cz - hz, cx + hx, cy - hy, cz + hz],
          [cx - hx, cy + hy, cz - hz, cx - hx, cy + hy, cz + hz],
          [cx + hx, cy + hy, cz - hz, cx + hx, cy + hy, cz + hz],
        ],
        budget,
        weight,
        jitter,
      );
    },
    fillRemainingCircleXZ: (y, radius, weight) => {
      const rem = count - idx;
      for (let i = 0; i < rem; i++) {
        const a = (i / Math.max(1, rem)) * TWO_PI;
        push(radius * Math.cos(a), y, radius * Math.sin(a), weight, 0.003);
      }
    },
  };
}

// --- Shared Parametric Motion Evaluators -------------------------------------

// Salaread hourglass, in local units before HOURGLASS_SCALE. One bulb profile is
// shared by the glass, both sand bodies and the falling stream.
const HOURGLASS_SCALE = 1.08;
const HOURGLASS_NECK_Y = 0.05;
const HOURGLASS_BULB_H = 0.7;
const HOURGLASS_NECK_R = 0.035;
const HOURGLASS_BULB_R = 0.36;
const HOURGLASS_SAND_INSET = 0.94;
/** The top sand's level (bulb fraction from the neck) when full, and the cash floor it drains to. */
const HOURGLASS_FULL_LEVEL = 0.46;
const HOURGLASS_CASH_FLOOR_U = 0.24;
const HOURGLASS_DIMPLE = 0.08;
/** Where the bottom pile peaks at the start of a month (the floor carried over) and at payday. */
const HOURGLASS_PILE_START_U = 0.78;
const HOURGLASS_PILE_PEAK_U = 0.42;
/** Stream cycles per second: one grain takes about 2.4s from neck to pile. */
const SAND_RATE = 0.42;

// One month: the sand drains to the cash floor, payday turns the glass over, the sand settles.
const HOURGLASS_DRAIN_SEC = 5.2;
const HOURGLASS_FLIP_SEC = 1.1;
const HOURGLASS_SETTLE_SEC = 0.7;
const HOURGLASS_CYCLE_SEC = HOURGLASS_DRAIN_SEC + HOURGLASS_FLIP_SEC + HOURGLASS_SETTLE_SEC;
/**
 * The specimen opens partway into its month, so the first payday lands about halfway
 * through its turn on stage (after the 1.7s morph, inside the 9s cycle).
 */
const HOURGLASS_START_SEC = 2.6;

/** Glass radius at `u`: 0 at the neck, 1 where the bulb meets its plate. */
function hourglassRadius(u: number): number {
  if (u <= 0.72) {
    return HOURGLASS_NECK_R + ((HOURGLASS_BULB_R - HOURGLASS_NECK_R) * (1 - Math.cos((Math.PI * u) / 0.72))) / 2;
  }
  const d = (u - 0.72) / 0.28;
  return HOURGLASS_BULB_R * Math.sqrt(1 - 0.8 * d * d);
}

/** Local y of bulb fraction `u`; side 1 is the top (Future), -1 the bottom (Past). */
function hourglassY(u: number, side: 1 | -1): number {
  return HOURGLASS_NECK_Y + side * u * HOURGLASS_BULB_H;
}

function hourglassToWorld(lx: number, ly: number, lz: number, out: Float32Array, outIndex: number): void {
  out[outIndex] = lx * HOURGLASS_SCALE;
  out[outIndex + 1] = ly * HOURGLASS_SCALE;
  out[outIndex + 2] = lz * HOURGLASS_SCALE;
}

/** Turns a local point about the neck (the z axis through it), then scales it to world units. */
function hourglassTurnToWorld(
  lx: number,
  ly: number,
  lz: number,
  angle: number,
  out: Float32Array,
  outIndex: number,
): void {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const dy = ly - HOURGLASS_NECK_Y;
  hourglassToWorld(lx * c - dy * s, HOURGLASS_NECK_Y + lx * s + dy * c, lz, out, outIndex);
}

function smoothstep01(x: number): number {
  const t = x < 0 ? 0 : x > 1 ? 1 : x;
  return t * t * (3 - 2 * t);
}

function easeInOut(x: number): number {
  const t = x < 0 ? 0 : x > 1 ? 1 : x;
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

type HourglassClock = { month: number; t: number };
const clockScratch: HourglassClock = { month: 0, t: 0 };

function hourglassClock(timeSec: number): HourglassClock {
  const local = Math.max(0, timeSec) + HOURGLASS_START_SEC;
  const month = Math.floor(local / HOURGLASS_CYCLE_SEC);
  clockScratch.month = month;
  clockScratch.t = local - month * HOURGLASS_CYCLE_SEC;
  return clockScratch;
}

/** How far the glass has turned this month, 0 → π. */
function hourglassFlipAngle(t: number): number {
  return Math.PI * easeInOut((t - HOURGLASS_DRAIN_SEC) / HOURGLASS_FLIP_SEC);
}

/** 1 while payday turns the glass over, easing in and out around it. */
export function hourglassPaydayAt(timeSec: number): number {
  const { t } = hourglassClock(timeSec);
  const from = HOURGLASS_DRAIN_SEC - 0.2;
  const to = HOURGLASS_DRAIN_SEC + HOURGLASS_FLIP_SEC + HOURGLASS_SETTLE_SEC;
  return smoothstep01((t - from) / 0.25) * (1 - smoothstep01((t - (to - 0.3)) / 0.3));
}

/**
 * A grain's upright local position. `rest` holds its sand coordinates: height through
 * the body (1 on the surface), radius fraction and angle. The upper role is Future sand
 * at the given drain progress; the lower role is the Past pile.
 */
function hourglassGrain(
  upper: boolean,
  progress: number,
  h: number,
  rn: number,
  theta: number,
  out: Float32Array,
): void {
  let u: number;
  if (upper) {
    const level = HOURGLASS_FULL_LEVEL + (HOURGLASS_CASH_FLOOR_U - HOURGLASS_FULL_LEVEL) * progress;
    const dimple = HOURGLASS_DIMPLE * (level / HOURGLASS_FULL_LEVEL);
    u = Math.max(0.01, h * (level - dimple * (1 - rn * rn)));
  } else {
    const peak = HOURGLASS_PILE_START_U + (HOURGLASS_PILE_PEAK_U - HOURGLASS_PILE_START_U) * progress;
    const top = Math.min(0.98, peak + 0.2 * rn);
    u = 0.985 - h * (0.985 - top);
  }
  const r = rn * HOURGLASS_SAND_INSET * hourglassRadius(u);
  out[0] = r * Math.cos(theta);
  out[1] = hourglassY(u, upper ? 1 : -1);
  out[2] = r * Math.sin(theta);
}

const grainFrom = new Float32Array(3);
const grainTo = new Float32Array(3);

function evaluateHourglassGrain(
  startsOnTop: boolean,
  timeSec: number,
  rest: Float32Array | undefined,
  out: Float32Array,
  outIndex: number,
): void {
  const h = rest ? rest[outIndex] : 1;
  const rn = rest ? rest[outIndex + 1] : 0;
  const theta = rest ? rest[outIndex + 2] : 0;
  const { month, t } = hourglassClock(timeSec);
  // Each payday the two bodies of sand trade places, so a grain's role alternates by month.
  const upper = (month % 2 === 0) === startsOnTop;

  if (t < HOURGLASS_DRAIN_SEC) {
    hourglassGrain(upper, t / HOURGLASS_DRAIN_SEC, h, rn, theta, grainFrom);
    hourglassToWorld(grainFrom[0], grainFrom[1], grainFrom[2], out, outIndex);
    return;
  }
  hourglassGrain(upper, 1, h, rn, theta, grainFrom);
  if (t < HOURGLASS_DRAIN_SEC + HOURGLASS_FLIP_SEC) {
    hourglassTurnToWorld(grainFrom[0], grainFrom[1], grainFrom[2], hourglassFlipAngle(t), out, outIndex);
    return;
  }
  // Turned over, the sand falls to the new bottom of each bulb and the next month begins.
  hourglassTurnToWorld(grainFrom[0], grainFrom[1], grainFrom[2], Math.PI, grainTo, 0);
  const fx = grainTo[0];
  const fy = grainTo[1];
  const fz = grainTo[2];
  hourglassGrain(!upper, 0, h, rn, theta, grainFrom);
  hourglassToWorld(grainFrom[0], grainFrom[1], grainFrom[2], grainTo, 0);
  const s = smoothstep01((t - HOURGLASS_DRAIN_SEC - HOURGLASS_FLIP_SEC) / HOURGLASS_SETTLE_SEC);
  out[outIndex] = fx + (grainTo[0] - fx) * s;
  out[outIndex + 1] = fy + (grainTo[1] - fy) * s;
  out[outIndex + 2] = fz + (grainTo[2] - fz) * s;
}

function evaluateHourglassGlass(
  timeSec: number,
  rest: Float32Array | undefined,
  out: Float32Array,
  outIndex: number,
): void {
  const { month, t } = hourglassClock(timeSec);
  const angle = month * Math.PI + hourglassFlipAngle(t);
  hourglassTurnToWorld(
    rest ? rest[outIndex] : 0,
    rest ? rest[outIndex + 1] : 0,
    rest ? rest[outIndex + 2] : 0,
    angle,
    out,
    outIndex,
  );
}

function evaluateSandStream(offset: number, timeSec: number, out: Float32Array, outIndex: number): void {
  const { t } = hourglassClock(timeSec);
  // The stream runs only while the month drains; through payday it waits in the neck.
  const flow = smoothstep01(t / 0.3) * (1 - smoothstep01((t - (HOURGLASS_DRAIN_SEC - 0.3)) / 0.3));
  const cycle = offset + timeSec * SAND_RATE;
  const phase = cycle - Math.floor(cycle);
  // Grains accelerate as they fall, so the stream is densest just under the neck.
  const fall = phase * phase * (HOURGLASS_PILE_PEAK_U * HOURGLASS_BULB_H) * flow;
  const angle = offset * 977.3;
  const spread = HOURGLASS_NECK_R * 0.32 * (0.35 + 0.65 * phase * flow);
  hourglassToWorld(
    spread * Math.cos(angle),
    HOURGLASS_NECK_Y - fall,
    spread * Math.sin(angle),
    out,
    outIndex,
  );
}

// KL Metro: the Kelana Jaya line loops around the towers. It runs underground on
// the near side, where KLCC station really is, and on a viaduct behind.
const KLCC_BASE_Y = -0.66;
const KLCC_LOOP_X = 0.8;
const KLCC_LOOP_Z = 0.62;
const KLCC_TRACK_RISE = 0.13;
const KLCC_PORTAL_SOFTNESS = 0.05;
const TRAIN_CONSIST_ARC = 0.1;
const TRAIN_SPEED = 0.06;
const TRAIN_START = 0.18;

function evaluateKlccTrack(s: number, out: Float32Array, outIndex: number, tangentOut?: Float32Array): void {
  const a = s * TWO_PI;
  const cosA = Math.cos(a);
  const sinA = Math.sin(a);
  const root = Math.sqrt(sinA * sinA + KLCC_PORTAL_SOFTNESS);
  // +1 on the near half (underground), -1 on the far half (viaduct).
  const below = sinA / root;
  out[outIndex] = KLCC_LOOP_X * cosA;
  out[outIndex + 1] = KLCC_BASE_Y - KLCC_TRACK_RISE * below;
  out[outIndex + 2] = KLCC_LOOP_Z * sinA;
  if (tangentOut) {
    const dBelow = (cosA * KLCC_PORTAL_SOFTNESS) / (root * root * root);
    tangentOut[0] = -KLCC_LOOP_X * sinA;
    tangentOut[1] = -KLCC_TRACK_RISE * dBelow;
    tangentOut[2] = KLCC_LOOP_Z * cosA;
  }
}

// Pre-allocated scratch buffers keep evaluateMotionPoint allocation-free per frame.
const scratchPoint = new Float32Array(3);
const scratchTangent = new Float32Array(3);

function evaluateKlccTrain(offset: number, timeSec: number, out: Float32Array, outIndex: number): void {
  const s = TRAIN_START + timeSec * TRAIN_SPEED + (offset - 0.5) * TRAIN_CONSIST_ARC;
  evaluateKlccTrack(s, scratchPoint, 0, scratchTangent);

  const tx0 = scratchTangent[0];
  const ty0 = scratchTangent[1];
  const tz0 = scratchTangent[2];
  const tLen = Math.hypot(tx0, ty0, tz0) || 1;
  const tx = tx0 / tLen;
  const ty = ty0 / tLen;
  const tz = tz0 / tLen;

  // Horizontal track binormal B = normalize(T × Y), track up U = B × T.
  let bx = -tz;
  let bz = tx;
  const bLen = Math.hypot(bx, bz);
  if (bLen > 1e-6) {
    bx /= bLen;
    bz /= bLen;
  } else {
    bx = 1;
    bz = 0;
  }
  const ux = -bz * ty;
  const uy = bz * tx - bx * tz;
  const uz = bx * ty;

  // Four articulated cars, like the line's Innovia sets, with coupling waists between them.
  const carWave = Math.abs(Math.sin(Math.PI * offset * 4));
  const profile = Math.pow(Math.max(0.08, carWave), 0.32);
  const theta = offset * TWO_PI * 23;
  const c = Math.cos(theta);
  const sn = Math.sin(theta);
  const sb = Math.sign(c) * Math.pow(Math.abs(c), 0.65) * 0.04 * profile;
  const su = 0.038 + Math.sign(sn) * Math.pow(Math.abs(sn), 0.65) * 0.034 * profile;

  out[outIndex] = scratchPoint[0] + bx * sb + ux * su;
  out[outIndex + 1] = scratchPoint[1] + uy * su;
  out[outIndex + 2] = scratchPoint[2] + bz * sb + uz * su;
}

// Versus rally, in world units. A doubles court at 0.134 units a metre, and two
// shots that make one loop: a high clear from the near side to the far back
// line, then a flat drive back over the tape. The cork leads, as on a real
// shuttle, so each hit turns the shuttle over.
const RALLY_M = 0.134;
const COURT_Y = -0.5;
const COURT_HALF_L = 6.7 * RALLY_M;
const COURT_HALF_W = 3.05 * RALLY_M;
const NET_POST_H = 1.55 * RALLY_M;
const NET_CENTRE_H = 1.524 * RALLY_M;
const NET_MESH_H = 0.76 * RALLY_M;

type RallyShot = {
  from: readonly [number, number, number];
  to: readonly [number, number, number];
  height: number;
  bow: number;
  drag: number;
  sec: number;
};

const RALLY_HIT_NEAR = [-0.72, -0.14, 0.17] as const;
const RALLY_HIT_FAR = [0.74, -0.17, -0.19] as const;
const RALLY_SHOTS: readonly RallyShot[] = [
  // The clear: high and deep, slowing hard and falling steeply into the back court.
  { from: RALLY_HIT_NEAR, to: RALLY_HIT_FAR, height: 0.98, bow: 0.12, drag: 1.9, sec: 2.1 },
  // The drive: flat over the tape, barely slowing.
  { from: RALLY_HIT_FAR, to: RALLY_HIT_NEAR, height: 0.3, bow: -0.1, drag: 0.9, sec: 1.25 },
];
const RALLY_LOOP_SEC = RALLY_SHOTS[0].sec + RALLY_SHOTS[1].sec;
/** Mid-rally at t = 0: the clear is rising toward its peak. */
const RALLY_START_SEC = 0.62;
const SHUTTLE_TURN_SEC = 0.3;
const SHUTTLE_SPIN = 7.5;
const WAKE_SEC = 0.4;

/** How far along its shot the shuttle is, slowed by drag: 0 at the hit, 1 at the next. */
function rallyTravel(shot: RallyShot, u: number): number {
  return (1 - Math.exp(-shot.drag * u)) / (1 - Math.exp(-shot.drag));
}

function rallyShotPoint(shot: RallyShot, u: number, out: Float32Array, outIndex: number): void {
  const s = rallyTravel(shot, Math.max(0, Math.min(1, u)));
  // The peak comes after halfway, so the shuttle drops steeply, as a shuttle does.
  const lift = shot.height * Math.sin(Math.PI * Math.pow(s, 1.45));
  out[outIndex] = shot.from[0] + (shot.to[0] - shot.from[0]) * s;
  out[outIndex + 1] = shot.from[1] + (shot.to[1] - shot.from[1]) * s + lift;
  out[outIndex + 2] = shot.from[2] + (shot.to[2] - shot.from[2]) * s + shot.bow * Math.sin(Math.PI * s);
}

type RallyClock = { shot: number; u: number; sinceHit: number };
const rallyClockScratch: RallyClock = { shot: 0, u: 0, sinceHit: 0 };

function rallyClock(timeSec: number): RallyClock {
  const loop = timeSec + RALLY_START_SEC;
  const t = loop - Math.floor(loop / RALLY_LOOP_SEC) * RALLY_LOOP_SEC;
  const first = RALLY_SHOTS[0].sec;
  rallyClockScratch.shot = t < first ? 0 : 1;
  rallyClockScratch.sinceHit = t < first ? t : t - first;
  rallyClockScratch.u = rallyClockScratch.sinceHit / RALLY_SHOTS[rallyClockScratch.shot].sec;
  return rallyClockScratch;
}

/** The cork's position at `timeSec`. */
function rallyPoint(timeSec: number, out: Float32Array, outIndex: number): void {
  const clock = rallyClock(timeSec);
  rallyShotPoint(RALLY_SHOTS[clock.shot], clock.u, out, outIndex);
}

const rallyScratch = new Float32Array(12);

/** Unit direction of travel along a shot, into `out[0..2]`. */
function rallyShotHeading(shot: RallyShot, u: number, out: Float32Array, outIndex: number): void {
  const du = 0.004;
  const a = Math.max(0, Math.min(1 - du, u));
  rallyShotPoint(shot, a, rallyScratch, 9);
  const x0 = rallyScratch[9];
  const y0 = rallyScratch[10];
  const z0 = rallyScratch[11];
  rallyShotPoint(shot, a + du, rallyScratch, 9);
  const dx = rallyScratch[9] - x0;
  const dy = rallyScratch[10] - y0;
  const dz = rallyScratch[11] - z0;
  const len = Math.hypot(dx, dy, dz) || 1;
  out[outIndex] = dx / len;
  out[outIndex + 1] = dy / len;
  out[outIndex + 2] = dz / len;
}

/** Which way the cork points: along the shot, turning over just after each hit. */
function shuttleHeading(clock: RallyClock, out: Float32Array): void {
  rallyShotHeading(RALLY_SHOTS[clock.shot], clock.u, out, 0);
  if (clock.sinceHit >= SHUTTLE_TURN_SEC) return;
  // Still turning from the heading it arrived with.
  rallyShotHeading(RALLY_SHOTS[1 - clock.shot], 1, rallyScratch, 3);
  const dot = Math.max(-1, Math.min(1, out[0] * rallyScratch[3] + out[1] * rallyScratch[4] + out[2] * rallyScratch[5]));
  const angle = Math.acos(dot);
  const e = easeInOut(clock.sinceHit / SHUTTLE_TURN_SEC);
  const sinA = Math.sin(angle);
  if (sinA < 1e-4) return;
  // Slerp from the arriving heading to the new one.
  const wa = Math.sin((1 - e) * angle) / sinA;
  const wb = Math.sin(e * angle) / sinA;
  for (let k = 0; k < 3; k++) out[k] = wa * rallyScratch[3 + k] + wb * out[k];
}

const shuttleFrame = new Float32Array(3);

function evaluateShuttle(timeSec: number, rest: Float32Array | undefined, out: Float32Array, outIndex: number): void {
  const at = outIndex;
  const clock = rallyClock(timeSec);
  rallyShotPoint(RALLY_SHOTS[clock.shot], clock.u, out, at);
  if (!rest) return;
  const lx0 = rest[outIndex];
  const ly = rest[outIndex + 1];
  const lz0 = rest[outIndex + 2];
  shuttleHeading(clock, shuttleFrame);
  // The feathers trail the cork: local +y points back along the flight.
  const ax = -shuttleFrame[0];
  const ay = -shuttleFrame[1];
  const az = -shuttleFrame[2];
  // A side axis across the flight (axis × z), then a third to finish the frame.
  const sl = Math.hypot(ay, ax) || 1;
  const sx = ay / sl;
  const sy = -ax / sl;
  const sz = 0;
  const tx = sy * az - sz * ay;
  const ty = sz * ax - sx * az;
  const tz = sx * ay - sy * ax;
  // A shuttle spins about its own axis as it flies.
  const spin = timeSec * SHUTTLE_SPIN;
  const c = Math.cos(spin);
  const s = Math.sin(spin);
  const lx = lx0 * c - lz0 * s;
  const lz = lx0 * s + lz0 * c;
  out[at] += sx * lx + ax * ly + tx * lz;
  out[at + 1] += sy * lx + ay * ly + ty * lz;
  out[at + 2] += sz * lx + az * ly + tz * lz;
}

function evaluateWake(offset: number, timeSec: number, rest: Float32Array | undefined, out: Float32Array, outIndex: number): void {
  rallyPoint(timeSec - offset * WAKE_SEC, out, outIndex);
  if (!rest) return;
  const spread = 0.4 + offset;
  out[outIndex] += rest[outIndex] * spread;
  out[outIndex + 1] += rest[outIndex + 1] * spread;
  out[outIndex + 2] += rest[outIndex + 2] * spread;
}

/** 0–1 while the shuttle turns over after the far player's drive. */
export function rallyTurnAt(timeSec: number): number {
  const clock = rallyClock(timeSec);
  if (clock.shot !== 1) return 0;
  const t = clock.sinceHit;
  return smoothstep01(t / 0.12) * (1 - smoothstep01((t - 0.75) / 0.2));
}

// The website's table: a trestle table with its top tilted toward the viewer,
// like a drafting table. Positions on the top are (u across, v front to back,
// w off the surface); v is negative at the back.
const TABLE_HALF_W = 1.0;
const TABLE_HALF_D = 0.56;
const TABLE_TOP_Y = 0.2;
const TABLE_TILT = 0.64;
const TABLE_FLOOR_Y = -0.8;
const TABLE_LIFT = 0.07;
const TABLE_LIFT_PERIOD = 8;
const TABLE_COS = Math.cos(TABLE_TILT);
const TABLE_SIN = Math.sin(TABLE_TILT);

function tableToWorld(u: number, v: number, w: number, out: Float32Array, outIndex: number): void {
  out[outIndex] = u;
  out[outIndex + 1] = TABLE_TOP_Y - v * TABLE_SIN + w * TABLE_COS;
  out[outIndex + 2] = v * TABLE_COS + w * TABLE_SIN;
}

/** 0–1: how far an object is lifted off the table. `offset` is when its turn starts, over the period. */
function tableLiftAt(offset: number, timeSec: number): number {
  const t = timeSec - offset * TABLE_LIFT_PERIOD;
  const local = t - Math.floor(t / TABLE_LIFT_PERIOD) * TABLE_LIFT_PERIOD;
  return smoothstep01(local / 0.55) * (1 - smoothstep01((local - 1.1) / 0.7));
}

function evaluateTableLift(offset: number, timeSec: number, rest: Float32Array | undefined, out: Float32Array, outIndex: number): void {
  if (!rest) {
    tableToWorld(0, 0, TABLE_LIFT * tableLiftAt(offset, timeSec), out, outIndex);
    return;
  }
  tableToWorld(rest[outIndex], rest[outIndex + 1], rest[outIndex + 2] + TABLE_LIFT * tableLiftAt(offset, timeSec), out, outIndex);
}

/**
 * Evaluates an animated particle's world position for a motion channel at `timeSec`,
 * writing `(x, y, z)` into `out[outIndex..outIndex+2]` with zero heap allocations.
 * Channels that move from a stored pose read it from `rest` at the same index.
 */
export function evaluateMotionPoint(
  channel: MotionChannel,
  offset: number,
  timeSec: number,
  out: Float32Array,
  outIndex: number,
  rest?: Float32Array,
): void {
  if (channel === MOTION_CHANNEL.train) {
    evaluateKlccTrain(offset, timeSec, out, outIndex);
    return;
  }
  if (channel === MOTION_CHANNEL.sand) {
    evaluateSandStream(offset, timeSec, out, outIndex);
    return;
  }
  if (channel === MOTION_CHANNEL.glass) {
    evaluateHourglassGlass(timeSec, rest, out, outIndex);
    return;
  }
  if (channel === MOTION_CHANNEL.grainsA || channel === MOTION_CHANNEL.grainsB) {
    evaluateHourglassGrain(channel === MOTION_CHANNEL.grainsA, timeSec, rest, out, outIndex);
    return;
  }
  if (channel === MOTION_CHANNEL.shuttle) {
    evaluateShuttle(timeSec, rest, out, outIndex);
    return;
  }
  if (channel === MOTION_CHANNEL.wake) {
    evaluateWake(offset, timeSec, rest, out, outIndex);
    return;
  }
  if (channel === MOTION_CHANNEL.lift) {
    evaluateTableLift(offset, timeSec, rest, out, outIndex);
    return;
  }
  out[outIndex] = 0;
  out[outIndex + 1] = 0;
  out[outIndex + 2] = 0;
}

// --- Specimen 1: Mid-rally ("versus") ----------------------------------------
// Versus is a league of weekly doubles: two sides of a court, and a rally between
// them. The first-entry teardown still opens on one large shuttle, taken apart,
// that closes into this rally.

function buildVersusRally(count: number, rng: () => number): SpecimenGeometryData {
  const motion: MotionMeta = {
    channel: new Uint8Array(count),
    offset: new Float32Array(count),
    rest: new Float32Array(count * 3),
  };
  const writer = createWriter(count, rng, undefined, motion);
  // The last share, the shuttle and its wake, takes whatever the rest leave.
  const [floorBudget, linesBudget, meshBudget, tapeBudget, postsBudget, pathBudget] =
    allocatePartCounts(count, [0.1, 0.33, 0.13, 0.05, 0.04, 0.06, 0.24]);

  const L = COURT_HALF_L;
  const W = COURT_HALF_W;
  const y0 = COURT_Y;

  // A faint stipple of the floor, so the court reads as a plane.
  for (let i = 0; i < floorBudget; i++) {
    writer.push((rng() * 2 - 1) * L, y0 - 0.004, (rng() * 2 - 1) * W, 0.1 + rng() * 0.06, 0);
  }

  // Doubles lines, in metres from the centre: sidelines, singles sidelines, short
  // and long service lines, and the centre lines from service line to back line.
  const m = RALLY_M;
  const sS = 2.59 * m;
  const shortS = 1.98 * m;
  const longS = 5.94 * m;
  const lines: [number, number, number, number, number, number][] = [
    [-L, y0, -W, L, y0, -W],
    [-L, y0, W, L, y0, W],
    [-L, y0, -W, -L, y0, W],
    [L, y0, -W, L, y0, W],
    [-L, y0, -sS, L, y0, -sS],
    [-L, y0, sS, L, y0, sS],
    [-shortS, y0, -W, -shortS, y0, W],
    [shortS, y0, -W, shortS, y0, W],
    [-longS, y0, -W, -longS, y0, W],
    [longS, y0, -W, longS, y0, W],
    [-L, y0, 0, -shortS, y0, 0],
    [shortS, y0, 0, L, y0, 0],
  ];
  const lineLengths = lines.map(([ax, , az, bx, , bz]) => Math.hypot(bx - ax, bz - az));
  const perLine = allocatePartCounts(linesBudget, lineLengths);
  lines.forEach(([ax, ay, az, bx, by, bz], k) => {
    writer.line(ax, ay, az, bx, by, bz, perLine[k], k < 4 ? 0.8 : 0.62, 0.003);
  });

  // The net: a sagging mesh of strands, its white tape along the top, and two posts.
  const top = (z: number): number => y0 + NET_CENTRE_H + (NET_POST_H - NET_CENTRE_H) * (z / W) ** 2;
  const [verticalBudget, horizontalBudget] = allocatePartCounts(meshBudget, [0.55, 0.45]);
  const verticals = 26;
  const perVertical = allocatePartCounts(verticalBudget, new Array(verticals).fill(1));
  for (let v = 0; v < verticals; v++) {
    const z = -W + (2 * W * (v + 0.5)) / verticals;
    writer.line(0, top(z) - NET_MESH_H, z, 0, top(z) - 0.008, z, perVertical[v], 0.34, 0.002);
  }
  const rows = 5;
  const perRow = allocatePartCounts(horizontalBudget, new Array(rows).fill(1));
  for (let r = 0; r < rows; r++) {
    const f = r / (rows - 1);
    for (let i = 0; i < perRow[r]; i++) {
      const z = -W + (2 * W * (i + 0.5)) / perRow[r];
      writer.push(0, top(z) - NET_MESH_H + f * (NET_MESH_H - 0.012), z, 0.34, 0.002);
    }
  }
  for (let i = 0; i < tapeBudget; i++) {
    const z = -W + (2 * W * (i + 0.5)) / tapeBudget;
    writer.push(0, top(z) - (i % 2) * 0.008, z, 0.95, 0.0015);
  }
  const perPost = allocatePartCounts(postsBudget, [1, 1]);
  writer.line(0, y0, -W, 0, y0 + NET_POST_H, -W, perPost[0], 0.86, 0.002);
  writer.line(0, y0, W, 0, y0 + NET_POST_H, W, perPost[1], 0.86, 0.002);

  // The loop the rally keeps to, dotted: the clear, then the drive back.
  const [clearDots, driveDots] = allocatePartCounts(pathBudget, [RALLY_SHOTS[0].sec * 1.5, RALLY_SHOTS[1].sec]);
  const dot = new Float32Array(3);
  [clearDots, driveDots].forEach((dots, k) => {
    for (let i = 0; i < dots; i++) {
      rallyShotPoint(RALLY_SHOTS[k], (i + 0.5) / dots, dot, 0);
      writer.push(dot[0], dot[1], dot[2], 0.2, 0.0015);
    }
  });

  // The shuttle and its wake move; they sit at the tail of the buffer.
  const [corkBudget, quillBudget, hoopBudget, crownBudget, wakeBudget] = allocatePartCounts(
    writer.remaining(),
    [0.17, 0.36, 0.14, 0.13, 0.2],
  );
  // Local shape around the cork, +y toward the crown: the teardown's shuttle, at 1/8.
  const k = 0.125;
  const corkR = 0.235 * k;
  for (let i = 0; i < corkBudget; i++) {
    const t = (i + 0.5) / corkBudget;
    const theta = i * GOLDEN_ANGLE;
    const sinPhi = Math.sqrt(Math.max(0, 1 - t * t));
    writer.pushAnimated(MOTION_CHANNEL.shuttle, 0, 0.82 + 0.16 * t, corkR * sinPhi * Math.cos(theta), -corkR * t, corkR * sinPhi * Math.sin(theta));
  }
  const featherR = (t: number): number => (0.225 + 0.605 * Math.pow(t, 0.88)) * k;
  const featherY = (t: number): number => (0.04 + 1.28 * t) * k;
  const perQuill = allocatePartCounts(quillBudget, new Array(16).fill(1));
  for (let f = 0; f < 16; f++) {
    const a = (f / 16) * TWO_PI;
    for (let i = 0; i < perQuill[f]; i++) {
      const t = perQuill[f] === 1 ? 0.5 : i / (perQuill[f] - 1);
      writer.pushAnimated(MOTION_CHANNEL.shuttle, 0, 0.8, featherR(t) * Math.cos(a), featherY(t), featherR(t) * Math.sin(a));
    }
  }
  const perHoop = allocatePartCounts(hoopBudget, [1, 1]);
  [0.28, 0.64].forEach((t, h) => {
    for (let i = 0; i < perHoop[h]; i++) {
      const a = (i / perHoop[h]) * TWO_PI;
      writer.pushAnimated(MOTION_CHANNEL.shuttle, 0, 0.78, featherR(t) * Math.cos(a), featherY(t), featherR(t) * Math.sin(a));
    }
  });
  for (let i = 0; i < crownBudget; i++) {
    const a = (i / crownBudget) * TWO_PI;
    const scallop = 0.025 * k * Math.abs(Math.sin(a * 8));
    writer.pushAnimated(MOTION_CHANNEL.shuttle, 0, 0.84, 0.83 * k * Math.cos(a), featherY(1) - scallop, 0.83 * k * Math.sin(a));
  }
  for (let i = 0; i < wakeBudget; i++) {
    const behind = (i + 0.5) / wakeBudget;
    writer.pushAnimated(
      MOTION_CHANNEL.wake,
      behind,
      0.08 + 0.5 * Math.pow(1 - behind, 1.4),
      (rng() - 0.5) * 0.02,
      (rng() - 0.5) * 0.02,
      (rng() - 0.5) * 0.02,
    );
  }

  const shuttle = buildTeardownShuttle(count);
  // The teardown's pieces sit on the large shuttle; closing brings each particle to its place here.
  const apartOffsets = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) {
    apartOffsets[i] = shuttle.positions[i] + shuttle.teardown.apartOffsets[i] - writer.positions[i];
  }

  const clearPeak = new Float32Array(3);
  const drivePeak = new Float32Array(3);
  rallyShotPoint(RALLY_SHOTS[0], 0.66, clearPeak, 0);
  rallyShotPoint(RALLY_SHOTS[1], 0.5, drivePeak, 0);
  return {
    positions: writer.positions,
    weights: writer.weights,
    accent: cloneAccent(PROJECT_ACCENTS.versus),
    motion,
    teardown: { ...shuttle.teardown, apartOffsets },
    notes: [
      { id: "clear", name: "a clear, high to the back line", anchor: [clearPeak[0], clearPeak[1], clearPeak[2]], side: "right" },
      { id: "drive", name: "a drive back, flat over the tape", anchor: [drivePeak[0], drivePeak[1], drivePeak[2]], side: "left" },
      { id: "net", name: "the net, 1.55 m at the posts", anchor: [0, y0 + NET_POST_H, -W], side: "right" },
      { id: "service", name: "the short service line", anchor: [-shortS, y0, W * 0.5], side: "left" },
      { id: "court", name: "a doubles court, 13.4 × 6.1 m", anchor: [L, y0, W], side: "right" },
      {
        id: "turn",
        name: "each hit turns it cork-first",
        anchor: [RALLY_HIT_FAR[0], RALLY_HIT_FAR[1], RALLY_HIT_FAR[2]],
        side: "right",
        showsAt: rallyTurnAt,
      },
    ],
  };
}

/** The large shuttle the first-entry teardown takes apart, closed, with its pieces' offsets. */
export function buildTeardownShuttle(count = PARTICLE_COUNT): {
  positions: Float32Array;
  teardown: SpecimenTeardown;
} {
  const rng = mulberry32(SPECIMEN_SEEDS.versus);
  const rx = 0.28;
  const ry = 0.22;
  const rz = -0.48;
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);

  const transform: TransformFn = (lx, ly, lz, out, outIndex) => {
    const x1 = lx * cz - ly * sz;
    const y1 = lx * sz + ly * cz;
    const y2 = y1 * cx - lz * sx;
    const z2 = y1 * sx + lz * cx;
    out[outIndex] = x1 * cy + z2 * sy;
    out[outIndex + 1] = y2;
    out[outIndex + 2] = -x1 * sy + z2 * cy;
  };

  const writer = createWriter(count, rng, transform);
  const [corkBudget, collarBudget, feathersBudget, hoopsBudget, crownBudget, trailBudget] =
    allocatePartCounts(count, [0.14, 0.04, 0.44, 0.20, 0.08, 0.10]);

  const corkRadius = 0.235;
  const corkY = -0.56;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < corkBudget; i++) {
    const t = (i + 0.5) / Math.max(1, corkBudget);
    const cosPhi = t;
    const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
    const theta = i * goldenAngle;
    writer.push(
      corkRadius * sinPhi * Math.cos(theta),
      corkY - corkRadius * cosPhi,
      corkRadius * sinPhi * Math.sin(theta),
      0.84 + 0.14 * cosPhi,
      0.004,
    );
  }

  for (let i = 0; i < collarBudget; i++) {
    const band = i % 2;
    const a = (i / Math.max(1, collarBudget)) * TWO_PI;
    const r = band === 0 ? 0.238 : 0.244;
    const y = band === 0 ? corkY : corkY + 0.055;
    writer.push(r * Math.cos(a), y, r * Math.sin(a), 0.96, 0.003);
  }

  const featherCount = 16;
  const perFeather = allocatePartCounts(feathersBudget, new Array(featherCount).fill(1));
  for (let f = 0; f < featherCount; f++) {
    const baseAngle = (f / featherCount) * TWO_PI;
    const [quillCount, vaneCount] = allocatePartCounts(perFeather[f], [0.58, 0.42]);
    const ca = Math.cos(baseAngle);
    const sa = Math.sin(baseAngle);
    const taX = -sa;
    const taZ = ca;

    for (let i = 0; i < quillCount; i++) {
      const t = quillCount === 1 ? 0.5 : i / (quillCount - 1);
      const r = 0.225 + 0.605 * Math.pow(t, 0.88);
      const y = -0.52 + 1.28 * t;
      writer.push(r * ca, y, r * sa, 0.88, 0.004);
    }

    for (let i = 0; i < vaneCount; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const frac = Math.floor(i / 2) / Math.max(1, Math.ceil(vaneCount / 2) - 1);
      const t = 0.34 + 0.66 * frac;
      const r = 0.225 + 0.605 * Math.pow(t, 0.88);
      const y = -0.52 + 1.28 * t - (frac > 0.85 ? (frac - 0.85) * 0.14 : 0);
      const vaneWidth = 0.088 * Math.sin(frac * Math.PI * 0.86);
      writer.push(
        r * ca + taX * side * vaneWidth,
        y,
        r * sa + taZ * side * vaneWidth,
        0.58 + 0.18 * frac,
        0.005,
      );
    }
  }

  const [hoop1Budget, hoop2Budget, weaveBudget] = allocatePartCounts(hoopsBudget, [0.34, 0.38, 0.28]);
  const writeHoop = (t: number, pts: number, weight: number): void => {
    const r = 0.225 + 0.605 * Math.pow(t, 0.88);
    const y = -0.52 + 1.28 * t;
    for (let i = 0; i < pts; i++) {
      const a = (i / Math.max(1, pts)) * TWO_PI;
      writer.push(r * Math.cos(a), y + (i % 2 === 0 ? -0.01 : 0.01), r * Math.sin(a), weight, 0.004);
    }
  };
  writeHoop(0.28, hoop1Budget, 0.86);
  writeHoop(0.64, hoop2Budget, 0.88);

  const perSeg = allocatePartCounts(weaveBudget, new Array(featherCount * 2).fill(1));
  for (let f = 0; f < featherCount; f++) {
    const a0 = (f / featherCount) * TWO_PI;
    const a1 = ((f + 1) / featherCount) * TWO_PI;
    const rLow = 0.225 + 0.605 * Math.pow(0.28, 0.88);
    const rHigh = 0.225 + 0.605 * Math.pow(0.64, 0.88);
    const yLow = -0.52 + 1.28 * 0.28;
    const yHigh = -0.52 + 1.28 * 0.64;
    writer.line(rLow * Math.cos(a0), yLow, rLow * Math.sin(a0), rHigh * Math.cos(a1), yHigh, rHigh * Math.sin(a1), perSeg[f * 2], 0.5, 0.004);
    writer.line(rLow * Math.cos(a1), yLow, rLow * Math.sin(a1), rHigh * Math.cos(a0), yHigh, rHigh * Math.sin(a0), perSeg[f * 2 + 1], 0.5, 0.004);
  }

  for (let i = 0; i < crownBudget; i++) {
    const a = (i / Math.max(1, crownBudget)) * TWO_PI;
    const scallop = 0.025 * Math.abs(Math.sin(a * (featherCount / 2)));
    writer.push(0.83 * Math.cos(a), 0.76 - scallop, 0.83 * Math.sin(a), 0.82, 0.004);
  }

  const dashCount = 10;
  const perDash = allocatePartCounts(trailBudget, new Array(dashCount).fill(1));
  for (let d = 0; d < dashCount; d++) {
    const pts = perDash[d];
    const dashBase = d / dashCount;
    for (let i = 0; i < pts; i++) {
      const u = dashBase + (i / Math.max(1, pts)) * 0.045;
      writer.push(
        -0.18 - 0.55 * u,
        -0.88 - 0.42 * Math.sin(u * Math.PI * 0.75) + 0.08 * u,
        0.14 * Math.sin(u * Math.PI),
        0.65 - 0.35 * u,
        0.01,
      );
    }
  }

  writer.fillRemainingCircleXZ(0.76, 0.83, 0.8);
  return {
    positions: writer.positions,
    teardown: buildShuttlecockTeardown(writer.positions, transform, [
      corkBudget,
      collarBudget,
      feathersBudget,
      hoopsBudget,
      crownBudget,
      trailBudget,
    ]),
  };
}

const CORK_DROP = -0.5;
const COLLAR_DROP = -0.28;
const CROWN_LIFT = 0.5;
const STITCHING_SPREAD = 0.85;

// `budgets` is in write order: cork, collar, feathers, stitching, crown, trail.
// Anything written after the trail is filler on the crown's circle.
function buildShuttlecockTeardown(
  positions: Float32Array,
  transform: TransformFn,
  budgets: readonly number[],
): SpecimenTeardown {
  const count = positions.length / 3;
  const apartOffsets = new Float32Array(count * 3);
  const trail = new Float32Array(count);

  const axis = new Float32Array(3);
  transform(0, 1, 0, axis, 0);

  const ends: number[] = [];
  budgets.reduce((end, budget) => {
    ends.push(end + budget);
    return end + budget;
  }, 0);
  const [corkEnd, collarEnd, feathersEnd, stitchingEnd, crownEnd, trailEnd] = ends;

  for (let i = 0; i < count; i++) {
    const at = i * 3;
    let lift = 0;
    let spread = 0;
    if (i < corkEnd) lift = CORK_DROP;
    else if (i < collarEnd) lift = COLLAR_DROP;
    else if (i < feathersEnd) continue;
    else if (i < stitchingEnd) spread = STITCHING_SPREAD;
    else if (i < crownEnd || i >= trailEnd) lift = CROWN_LIFT;
    else {
      trail[i] = 1;
      continue;
    }

    const along =
      positions[at] * axis[0] + positions[at + 1] * axis[1] + positions[at + 2] * axis[2];
    for (let k = 0; k < 3; k++) {
      apartOffsets[at + k] = axis[k] * lift + (positions[at + k] - axis[k] * along) * spread;
    }
  }

  // A point on each piece's outer edge, in shuttlecock-local coordinates.
  const label = (
    id: SpecimenPieceId,
    name: string,
    side: "left" | "right",
    [x, y]: [number, number],
    lift: number,
    spread = 0,
  ): SpecimenPieceLabel => {
    const point = new Float32Array(3);
    transform((side === "left" ? -x : x) * (1 + spread), y + lift, 0, point, 0);
    return { id, name, side, anchor: [point[0], point[1], point[2]] };
  };
  const hoopRadius = 0.225 + 0.605 * Math.pow(0.64, 0.88);

  return {
    apartOffsets,
    trail,
    labels: [
      label("cork", "the cork", "right", [0.2, -0.68], CORK_DROP),
      label("collar", "a band of tape", "left", [0.244, -0.53], COLLAR_DROP),
      label("feathers", "sixteen feathers", "right", [0.45, -0.07], 0),
      label("stitching", "two rows of stitching", "left", [hoopRadius, -0.52 + 1.28 * 0.64], 0, STITCHING_SPREAD),
      label("crown", "the crown", "right", [0.83, 0.74], CROWN_LIFT),
    ],
  };
}

// --- Specimen 2: Payday Hourglass ("salaread") ------------------------------
// Salaread splits a month the way an hourglass does: Future money waits in the
// top bulb, the neck is the Present safe-to-spend trickle, and Past spend piles
// up below. The sand drains down to the cash floor and payday turns the glass.

const HOURGLASS_PLATE_R = 0.54;
const HOURGLASS_PLATE_T = 0.06;
const HOURGLASS_POST_R = 0.48;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function buildSalareadHourglass(count: number, rng: () => number): SpecimenGeometryData {
  const motion: MotionMeta = {
    channel: new Uint8Array(count),
    offset: new Float32Array(count),
    rest: new Float32Array(count * 3),
  };
  const writer = createWriter(count, rng, undefined, motion);

  const [platesBudget, postsBudget, glassBudget, grainsABudget, grainsBBudget, floorBudget] =
    allocatePartCounts(count, [0.13, 0.1, 0.27, 0.19, 0.18, 0.06, 0.05]);

  // Everything but the sand turns over as one piece.
  writer.setRigid(MOTION_CHANNEL.glass);

  const ring = (y: number, radius: number, pts: number, weight: number, jitter = 0.003): void => {
    for (let i = 0; i < pts; i++) {
      const a = (i / Math.max(1, pts)) * TWO_PI;
      writer.push(radius * Math.cos(a), y, radius * Math.sin(a), weight, jitter);
    }
  };

  // 1. Two turned end plates; the glass seats into the inner faces.
  const plateParts = allocatePartCounts(platesBudget, [1, 1]);
  const sides = [1, -1] as const;
  for (let p = 0; p < 2; p++) {
    const side = sides[p];
    const innerY = hourglassY(1, side);
    const outerY = innerY + side * HOURGLASS_PLATE_T;
    const [outerRim, innerRim, seat, detail] = allocatePartCounts(plateParts[p], [0.36, 0.3, 0.18, 0.16]);
    ring(outerY, HOURGLASS_PLATE_R, outerRim, 0.78);
    ring(innerY, HOURGLASS_PLATE_R, innerRim, 0.6);
    ring(innerY, hourglassRadius(1) + 0.02, seat, 0.55);
    ring(outerY, 0.3, detail, 0.4);
  }

  // 2. Three turned posts, beaded at the ends and twice along their length.
  const perPost = allocatePartCounts(postsBudget, [1, 1, 1]);
  const postBottom = hourglassY(1, -1);
  const postTop = hourglassY(1, 1);
  for (let k = 0; k < 3; k++) {
    const theta = -Math.PI / 2 + (k * TWO_PI) / 3;
    const px = HOURGLASS_POST_R * Math.cos(theta);
    const pz = HOURGLASS_POST_R * Math.sin(theta);
    const perStrand = allocatePartCounts(perPost[k], [1, 1, 1]);
    for (let s = 0; s < 3; s++) {
      const phi = (s * TWO_PI) / 3;
      const n = perStrand[s];
      for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0.5 : i / (n - 1);
        const rp = 0.014 + 0.016 * Math.pow(Math.abs(Math.cos(3 * Math.PI * t)), 6);
        writer.push(
          px + rp * Math.cos(phi),
          postBottom + (postTop - postBottom) * t,
          pz + rp * Math.sin(phi),
          0.62,
          0.002,
        );
      }
    }
  }

  // 3. The glass: meridians that brighten toward the neck, plus a few latitude rings.
  const [meridianBudget, latitudeBudget] = allocatePartCounts(glassBudget, [0.72, 0.28]);
  const meridianCount = 16;
  const perMeridian = allocatePartCounts(meridianBudget, new Array(meridianCount).fill(1));
  for (let m = 0; m < meridianCount; m++) {
    const phi = (m / meridianCount) * TWO_PI + Math.PI / meridianCount;
    const n = perMeridian[m];
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) / n;
      const side: 1 | -1 = v < 0.5 ? 1 : -1;
      const u = side === 1 ? 1 - 2 * v : 2 * v - 1;
      const r = hourglassRadius(u);
      writer.push(r * Math.cos(phi), hourglassY(u, side), r * Math.sin(phi), 0.4 + 0.25 * (1 - u), 0.002);
    }
  }
  const latitudes: readonly [number, 1 | -1, number][] = [
    [0, 1, 0.82],
    [0.3, 1, 0.5],
    [0.72, 1, 0.52],
    [0.97, 1, 0.5],
    [0.3, -1, 0.5],
    [0.72, -1, 0.52],
    [0.97, -1, 0.5],
  ];
  const perLatitude = allocatePartCounts(
    latitudeBudget,
    latitudes.map(([u]) => hourglassRadius(u)),
  );
  for (let l = 0; l < latitudes.length; l++) {
    const [u, side, weight] = latitudes[l];
    ring(hourglassY(u, side), hourglassRadius(u), perLatitude[l], weight, 0.002);
  }

  // 4. The cash floor, marked on both bulbs since either can be on top: a dashed
  // ring on the glass and a notch out to the nearest post.
  const perBulbFloor = allocatePartCounts(floorBudget, [1, 1]);
  for (let b = 0; b < 2; b++) {
    const side = sides[b];
    const [floorRing, floorNotch] = allocatePartCounts(perBulbFloor[b], [0.68, 0.32]);
    const floorY = hourglassY(HOURGLASS_CASH_FLOOR_U, side);
    const floorR = hourglassRadius(HOURGLASS_CASH_FLOOR_U) + 0.026;
    const dashes = 12;
    for (let i = 0; i < floorRing; i++) {
      const t = (i / Math.max(1, floorRing)) * dashes;
      const dash = Math.floor(t);
      const a = ((dash + (t - dash) * 0.5) / dashes) * TWO_PI;
      writer.push(floorR * Math.cos(a), floorY, floorR * Math.sin(a), 0.96, 0.002);
    }
    // Turning the glass maps the top notch's post (π/6) onto the bottom one's (5π/6).
    const notchAngle = side === 1 ? Math.PI / 6 : (5 * Math.PI) / 6;
    writer.line(
      floorR * Math.cos(notchAngle),
      floorY,
      floorR * Math.sin(notchAngle),
      (HOURGLASS_POST_R - 0.03) * Math.cos(notchAngle),
      floorY,
      (HOURGLASS_POST_R - 0.03) * Math.sin(notchAngle),
      floorNotch,
      0.9,
      0.002,
    );
  }

  writer.setRigid(null);

  // 5. Two bodies of sand, each a crisp surface over a body. Grains keep their sand
  // coordinates (height through the body, radius fraction, angle) and the clock
  // places them as Future sand or as the Past pile.
  const emitGrains = (channel: MotionChannel, budget: number): void => {
    const [surfacePts, bodyPts] = allocatePartCounts(budget, [0.34, 0.66]);
    for (let i = 0; i < surfacePts; i++) {
      const rn = Math.sqrt((i + 0.5) / surfacePts);
      writer.pushAnimated(channel, 0, 0.9, 1, rn, i * GOLDEN_ANGLE);
    }
    for (let i = 0; i < bodyPts; i++) {
      // Biased toward the surface, where the bulbs are wider and hold more sand.
      const h = Math.pow(rng(), 0.7);
      writer.pushAnimated(channel, 0, 0.74, h, Math.sqrt(rng()), rng() * TWO_PI);
    }
  };
  emitGrains(MOTION_CHANNEL.grainsA, grainsABudget);
  emitGrains(MOTION_CHANNEL.grainsB, grainsBBudget);

  // 6. The Present: grains falling through the neck.
  const streamCount = writer.remaining();
  for (let i = 0; i < streamCount; i++) {
    const offset = streamCount === 1 ? 0.5 : i / (streamCount - 1);
    writer.pushAnimated(MOTION_CHANNEL.sand, offset, 0.95);
  }

  return {
    positions: writer.positions,
    weights: writer.weights,
    accent: cloneAccent(PROJECT_ACCENTS.salaread),
    motion,
    notes: [
      { id: "future", name: "future: left to spend", anchor: hourglassAnchor(0.3, 0.58, 1), side: "right" },
      {
        id: "floor",
        name: "the cash floor",
        anchor: hourglassAnchor(
          (HOURGLASS_POST_R - 0.03) * Math.cos(Math.PI / 6),
          HOURGLASS_CASH_FLOOR_U,
          1,
          (HOURGLASS_POST_R - 0.03) * Math.sin(Math.PI / 6),
        ),
        side: "right",
      },
      { id: "present", name: "present: safe to spend today", anchor: hourglassAnchor(-0.04, 0.12, -1), side: "left" },
      { id: "past", name: "past: spent", anchor: hourglassAnchor(-0.3, 0.72, -1), side: "left" },
      {
        id: "payday",
        name: "payday",
        anchor: hourglassAnchor(HOURGLASS_PLATE_R + 0.04, 0, 1),
        side: "right",
        showsAt: hourglassPaydayAt,
      },
    ],
  };
}

/** A note's world anchor at local x and z, bulb fraction `u` and side, in the upright glass. */
function hourglassAnchor(x: number, u: number, side: 1 | -1, z = 0): readonly [number, number, number] {
  return [x * HOURGLASS_SCALE, hourglassY(u, side) * HOURGLASS_SCALE, z * HOURGLASS_SCALE];
}

// --- Specimen 3: KLCC and the Kelana Jaya line ("metro") --------------------
// The Petronas Twin Towers, whose station (KJ10) sits between Dang Wangi and
// Damai, the stations of the table's miniature. In X-Ray you see the line run
// beneath the plaza before it climbs onto a viaduct.

const KLCC_HEIGHT = 1.74;
const KLCC_TOWER_R = 0.1;
const KLCC_TOWER_X = 0.22;
/** [from, to, radius]: the shaft and its setbacks, as fractions of height and tower radius. */
const KLCC_TIERS: readonly [number, number, number][] = [
  [0, 0.531, 1],
  [0.531, 0.637, 0.86],
  [0.637, 0.708, 0.72],
  [0.708, 0.752, 0.58],
];
/** Floor 41–42 skybridge and its support legs from floor 29, as fractions of height. */
const KLCC_SKYBRIDGE_F = 0.376;
const KLCC_LEGS_F = 0.257;

/** The floor plate: two squares turned 45° into an eight-point star, inner corners rounded into lobes. */
function klccPlanRadius(theta: number): number {
  const sector = Math.PI / 4;
  const local = ((theta % sector) + sector) % sector;
  const phi = (local - sector / 2) / (sector / 2);
  const star = 0.765 + 0.235 * Math.abs(phi);
  const lobe = 0.88 * Math.sqrt(1 - 0.55 * phi * phi);
  return Math.max(star, lobe);
}

function buildKlccLine(count: number, rng: () => number): SpecimenGeometryData {
  const motion: MotionMeta = {
    channel: new Uint8Array(count),
    offset: new Float32Array(count),
  };
  const writer = createWriter(count, rng, undefined, motion);
  const levelY = (f: number): number => KLCC_BASE_Y + f * KLCC_HEIGHT;

  const [
    towersBudget,
    bridgeBudget,
    podiumBudget,
    groundBudget,
    railsBudget,
    tunnelBudget,
    piersBudget,
    stationBudget,
  ] = allocatePartCounts(count, [0.56, 0.05, 0.04, 0.03, 0.18, 0.04, 0.03, 0.03, 0.04]);

  // 1. Twin towers: star-plan floor slabs, ribs at the eight points, crown and spire.
  const emitTower = (cx: number, budget: number): void => {
    const [ringsBudget, ribsBudget, crownBudget, spireBudget] = allocatePartCounts(budget, [0.5, 0.3, 0.1, 0.1]);

    const slabs: [number, number, number][] = [];
    for (let k = 0; k <= 7; k++) slabs.push([(KLCC_TIERS[0][1] * k) / 7, 1, k === 0 ? 0.82 : 0.62]);
    slabs.push(
      [0.531, 0.86, 0.82],
      [0.584, 0.86, 0.62],
      [0.637, 0.86, 0.62],
      [0.637, 0.72, 0.82],
      [0.708, 0.72, 0.62],
      [0.708, 0.58, 0.82],
      [0.752, 0.58, 0.82],
    );
    const perSlab = allocatePartCounts(ringsBudget, slabs.map(([, rf]) => rf));
    for (let s = 0; s < slabs.length; s++) {
      const [f, rf, weight] = slabs[s];
      const n = perSlab[s];
      for (let i = 0; i < n; i++) {
        const theta = (i / Math.max(1, n)) * TWO_PI;
        const rho = klccPlanRadius(theta) * KLCC_TOWER_R * rf;
        writer.push(cx + rho * Math.cos(theta), levelY(f), rho * Math.sin(theta), weight, 0.002);
      }
    }

    const perTier = allocatePartCounts(ribsBudget, KLCC_TIERS.map(([from, to]) => to - from));
    for (let t = 0; t < KLCC_TIERS.length; t++) {
      const [from, to, rf] = KLCC_TIERS[t];
      const perRib = allocatePartCounts(perTier[t], new Array(8).fill(1));
      for (let k = 0; k < 8; k++) {
        const theta = (k * Math.PI) / 4;
        const rho = KLCC_TOWER_R * rf;
        const x = cx + rho * Math.cos(theta);
        const z = rho * Math.sin(theta);
        writer.line(x, levelY(from), z, x, levelY(to), z, perRib[k], 0.58, 0.002);
      }
    }

    // Crown: a stepped cone, then the drum the spire stands on.
    const [crownRings, crownLines] = allocatePartCounts(crownBudget, [0.6, 0.4]);
    const crown: readonly [number, number][] = [
      [0.752, 0.44],
      [0.776, 0.37],
      [0.8, 0.3],
      [0.8, 0.2],
      [0.83, 0.2],
    ];
    const perCrown = allocatePartCounts(crownRings, crown.map(([, rf]) => rf));
    for (let c = 0; c < crown.length; c++) {
      const [f, rf] = crown[c];
      const n = perCrown[c];
      for (let i = 0; i < n; i++) {
        const theta = (i / Math.max(1, n)) * TWO_PI;
        const rho = KLCC_TOWER_R * rf;
        writer.push(cx + rho * Math.cos(theta), levelY(f), rho * Math.sin(theta), 0.84, 0.002);
      }
    }
    const perCrownLine = allocatePartCounts(crownLines, new Array(8).fill(1));
    for (let k = 0; k < 8; k++) {
      const theta = (k * Math.PI) / 4 + Math.PI / 8;
      const c0 = Math.cos(theta);
      const s0 = Math.sin(theta);
      writer.line(
        cx + KLCC_TOWER_R * 0.44 * c0,
        levelY(0.752),
        KLCC_TOWER_R * 0.44 * s0,
        cx + KLCC_TOWER_R * 0.3 * c0,
        levelY(0.8),
        KLCC_TOWER_R * 0.3 * s0,
        perCrownLine[k],
        0.78,
        0.002,
      );
    }

    // Spire: a mast with the rings and ball that catch the light at night.
    const [mast, spireRings] = allocatePartCounts(spireBudget, [0.6, 0.4]);
    writer.line(cx, levelY(0.83), 0, cx, levelY(1), 0, mast, 0.95, 0.002);
    const spire: readonly [number, number][] = [
      [0.86, 0.032],
      [0.9, 0.024],
      [0.94, 0.014],
    ];
    const perSpire = allocatePartCounts(spireRings, spire.map(([, r]) => r));
    for (let r = 0; r < spire.length; r++) {
      const [f, radius] = spire[r];
      const n = perSpire[r];
      for (let i = 0; i < n; i++) {
        const theta = (i / Math.max(1, n)) * TWO_PI;
        writer.push(cx + radius * Math.cos(theta), levelY(f), radius * Math.sin(theta), 0.92, 0.001);
      }
    }
  };
  const perTower = allocatePartCounts(towersBudget, [1, 1]);
  emitTower(-KLCC_TOWER_X, perTower[0]);
  emitTower(KLCC_TOWER_X, perTower[1]);

  // 2. The skybridge and the two legs that hold it up from below.
  const [bridgeBox, bridgeLegs] = allocatePartCounts(bridgeBudget, [0.6, 0.4]);
  const innerFace = KLCC_TOWER_X - KLCC_TOWER_R * 0.88;
  const bridgeY = levelY(KLCC_SKYBRIDGE_F);
  writer.boxWireframe(0, bridgeY, 0, innerFace * 2, 0.04, 0.05, bridgeBox, 0.88, 0.002);
  const perLeg = allocatePartCounts(bridgeLegs, [1, 1, 1, 1]);
  let leg = 0;
  for (const side of [-1, 1]) {
    for (const z of [-0.012, 0.012]) {
      writer.line(side * innerFace, levelY(KLCC_LEGS_F), z, side * 0.02, bridgeY - 0.02, z, perLeg[leg], 0.8, 0.002);
      leg++;
    }
  }

  // 3. The podium at the towers' feet and the plaza it opens onto.
  writer.boxWireframe(0, KLCC_BASE_Y + 0.035, -0.04, 0.92, 0.07, 0.4, podiumBudget, 0.42, 0.003);
  const perEdge = allocatePartCounts(groundBudget, [1, 0.8, 1, 0.8]);
  writer.line(-1.0, KLCC_BASE_Y, -0.8, 1.0, KLCC_BASE_Y, -0.8, perEdge[0], 0.26, 0.004);
  writer.line(1.0, KLCC_BASE_Y, -0.8, 1.0, KLCC_BASE_Y, 0.8, perEdge[1], 0.26, 0.004);
  writer.line(1.0, KLCC_BASE_Y, 0.8, -1.0, KLCC_BASE_Y, 0.8, perEdge[2], 0.26, 0.004);
  writer.line(-1.0, KLCC_BASE_Y, 0.8, -1.0, KLCC_BASE_Y, -0.8, perEdge[3], 0.26, 0.004);

  // 4. Twin rails and sleepers, dimmer where the line runs underground.
  const p = new Float32Array(3);
  const t = new Float32Array(3);
  const binormalAt = (s: number): [number, number] => {
    evaluateKlccTrack(s, p, 0, t);
    const bLen = Math.hypot(t[2], t[0]) || 1;
    return [-t[2] / bLen, t[0] / bLen];
  };
  const [railPts, tiePts] = allocatePartCounts(railsBudget, [0.76, 0.24]);
  const railSamples = Math.floor(railPts / 2);
  for (let i = 0; i < railSamples; i++) {
    const [bx, bz] = binormalAt(i / railSamples);
    const below = (KLCC_BASE_Y - p[1]) / KLCC_TRACK_RISE;
    const weight = 0.57 - 0.15 * below;
    writer.push(p[0] - bx * 0.026, p[1], p[2] - bz * 0.026, weight, 0.003);
    writer.push(p[0] + bx * 0.026, p[1], p[2] + bz * 0.026, weight, 0.003);
  }
  for (let i = railSamples * 2; i < railPts; i++) {
    evaluateKlccTrack(0, p, 0);
    writer.push(p[0], p[1], p[2], 0.5, 0.003);
  }
  const tieCount = Math.max(1, Math.floor(tiePts / 3));
  const perTie = allocatePartCounts(tiePts, new Array(tieCount).fill(1));
  for (let k = 0; k < tieCount; k++) {
    const [bx, bz] = binormalAt(k / tieCount);
    writer.line(
      p[0] - bx * 0.04,
      p[1] - 0.005,
      p[2] - bz * 0.04,
      p[0] + bx * 0.04,
      p[1] - 0.005,
      p[2] + bz * 0.04,
      perTie[k],
      0.44,
      0.002,
    );
  }

  // 5. Tunnel rings over the underground half; piers under the viaduct.
  const ribCount = 9;
  const perRib = allocatePartCounts(tunnelBudget, new Array(ribCount).fill(1));
  for (let r = 0; r < ribCount; r++) {
    const a = Math.PI / 6 + ((r / (ribCount - 1)) * 2 * Math.PI) / 3;
    const [bx, bz] = binormalAt(a / TWO_PI);
    const n = perRib[r];
    for (let j = 0; j < n; j++) {
      const ang = n === 1 ? Math.PI / 2 : (Math.PI * j) / (n - 1);
      writer.push(
        p[0] + bx * 0.075 * Math.cos(ang),
        p[1] + 0.075 * Math.sin(ang),
        p[2] + bz * 0.075 * Math.cos(ang),
        0.36,
        0.002,
      );
    }
  }
  const pierCount = 7;
  const perPier = allocatePartCounts(piersBudget, new Array(pierCount).fill(1));
  for (let k = 0; k < pierCount; k++) {
    const a = Math.PI + Math.PI / 6 + ((k / (pierCount - 1)) * 2 * Math.PI) / 3;
    evaluateKlccTrack(a / TWO_PI, p, 0);
    writer.line(p[0], p[1] - 0.012, p[2], p[0], KLCC_BASE_Y, p[2], perPier[k], 0.45, 0.003);
  }

  // 6. KLCC station: the platform hall under the plaza and the shaft up to it.
  const [hall, shaft] = allocatePartCounts(stationBudget, [0.8, 0.2]);
  const hallY = KLCC_BASE_Y - KLCC_TRACK_RISE + 0.02;
  writer.boxWireframe(0, hallY, KLCC_LOOP_Z, 0.52, 0.12, 0.16, hall, 0.55, 0.003);
  writer.line(0.2, hallY + 0.06, KLCC_LOOP_Z, 0.2, KLCC_BASE_Y, KLCC_LOOP_Z, shaft, 0.5, 0.002);

  // 7. One four-car train, contiguous at the buffer tail.
  const trainCount = writer.remaining();
  for (let i = 0; i < trainCount; i++) {
    const offset = trainCount === 1 ? 0.5 : i / (trainCount - 1);
    writer.pushAnimated(MOTION_CHANNEL.train, offset, 0.96 + 0.04 * Math.sin(Math.PI * offset));
  }

  return {
    positions: writer.positions,
    weights: writer.weights,
    accent: cloneAccent(PROJECT_ACCENTS.metro),
    motion,
    notes: [
      {
        id: "star",
        name: "an eight-point star plan",
        anchor: [KLCC_TOWER_X + KLCC_TOWER_R, levelY(0.3), 0],
        side: "right",
      },
      {
        id: "skybridge",
        name: "the skybridge, floors 41–42",
        anchor: [-innerFace, bridgeY, 0],
        side: "left",
      },
      {
        id: "station",
        name: "KLCC station, KJ10",
        anchor: [0.26, hallY, KLCC_LOOP_Z],
        side: "right",
      },
      {
        id: "tunnel",
        name: "the line, under the plaza",
        anchor: [KLCC_LOOP_X * Math.cos((2 * Math.PI) / 3), KLCC_BASE_Y - KLCC_TRACK_RISE, KLCC_LOOP_Z * Math.sin((2 * Math.PI) / 3)],
        side: "left",
      },
      {
        id: "viaduct",
        name: "and up onto its viaduct",
        anchor: [KLCC_LOOP_X * Math.cos(-Math.PI / 3), KLCC_BASE_Y + KLCC_TRACK_RISE, KLCC_LOOP_Z * Math.sin(-Math.PI / 3)],
        side: "right",
      },
    ],
  };
}

// --- Specimen 4: Workshop Blueprint ("website") -----------------------------

/** What the reveal window calls a thing on the table. */
function tableItemName(entry: PlacedItem): string {
  const { item, number, span } = entry;
  const columns = span === TABLE_COLUMNS ? "the full width" : `${span} of ${TABLE_COLUMNS} columns`;
  if (item.kind === "project") return `${number} ${projectById[item.id]?.title ?? item.id}, ${columns}`;
  if (item.kind === "photo") return `${number} ${photoById[item.id]?.frameLabel ?? item.id}, a print`;
  return `${number} ${(fragmentById[item.id]?.noteSubtitle ?? "a note").toLowerCase()}, ${columns}`;
}

function buildWebsiteTable(count: number, rng: () => number): SpecimenGeometryData {
  const motion: MotionMeta = {
    channel: new Uint8Array(count),
    offset: new Float32Array(count),
    rest: new Float32Array(count * 3),
  };
  const transform: TransformFn = (u, v, w, out, outIndex) => tableToWorld(u, v, w, out, outIndex);
  const writer = createWriter(count, rng, transform, motion);
  const [topBudget, trestleBudget, grainBudget] = allocatePartCounts(count, [0.13, 0.15, 0.05, 0.67]);

  // The top: its surface edge, its underside edge, and the corners between.
  const W = TABLE_HALF_W;
  const D = TABLE_HALF_D;
  const T = 0.05;
  const [surfaceBudget, undersideBudget, cornerBudget] = allocatePartCounts(topBudget, [0.55, 0.3, 0.15]);
  const rectUV = (u0: number, v0: number, u1: number, v1: number, w: number, budget: number, weight: number): void => {
    const per = allocatePartCounts(budget, [u1 - u0, v1 - v0, u1 - u0, v1 - v0]);
    writer.line(u0, v0, w, u1, v0, w, per[0], weight, 0.003);
    writer.line(u1, v0, w, u1, v1, w, per[1], weight, 0.003);
    writer.line(u1, v1, w, u0, v1, w, per[2], weight, 0.003);
    writer.line(u0, v1, w, u0, v0, w, per[3], weight, 0.003);
  };
  rectUV(-W, -D, W, D, 0, surfaceBudget, 0.82);
  rectUV(-W, -D, W, D, -T, undersideBudget, 0.42);
  const perCorner = allocatePartCounts(cornerBudget, [1, 1, 1, 1]);
  [[-W, -D], [W, -D], [W, D], [-W, D]].forEach(([u, v], k) => writer.line(u, v, 0, u, v, -T, perCorner[k], 0.6, 0.002));

  // Two trestles, each a pair of splayed legs with a crossbar and a foot, and a stretcher between.
  const corner = new Float32Array(3);
  const under = (u: number, v: number): [number, number, number] => {
    tableToWorld(u, v, -T, corner, 0);
    return [corner[0], corner[1], corner[2]];
  };
  const legs: [number, number, number, number, number, number][] = [];
  for (const u of [-0.72, 0.72]) {
    const back = under(u, -0.36);
    const front = under(u, 0.36);
    const backFoot: [number, number, number] = [u, TABLE_FLOOR_Y, -0.46];
    const frontFoot: [number, number, number] = [u, TABLE_FLOOR_Y, 0.46];
    legs.push([...back, ...backFoot], [...front, ...frontFoot]);
    const bar = (f: number): [number, number, number, number, number, number] => [
      back[0], back[1] + (backFoot[1] - back[1]) * f, back[2] + (backFoot[2] - back[2]) * f,
      front[0], front[1] + (frontFoot[1] - front[1]) * f, front[2] + (frontFoot[2] - front[2]) * f,
    ];
    legs.push(bar(0.55), [...backFoot, ...frontFoot]);
  }
  legs.push([-0.72, -0.56, 0, 0.72, -0.56, 0]);
  const perLeg = allocatePartCounts(trestleBudget, legs.map(([ax, ay, az, bx, by, bz]) => Math.hypot(bx - ax, by - ay, bz - az)));
  // Legs stand in the room, not on the top, so they skip the top's transform.
  const worldWriter = (x: number, y: number, z: number, weight: number): void => {
    // Solve the top's transform backwards: u = x, then v and w from y and z.
    const dy = y - TABLE_TOP_Y;
    const v = z * TABLE_COS - dy * TABLE_SIN;
    const w = z * TABLE_SIN + dy * TABLE_COS;
    writer.push(x, v, w, weight, 0.003);
  };
  legs.forEach(([ax, ay, az, bx, by, bz], k) => {
    for (let i = 0; i < perLeg[k]; i++) {
      const f = perLeg[k] === 1 ? 0.5 : i / (perLeg[k] - 1);
      worldWriter(ax + (bx - ax) * f, ay + (by - ay) * f, az + (bz - az) * f, 0.5);
    }
  });

  // A faint stipple of the bare top, so it reads as a surface.
  for (let i = 0; i < grainBudget; i++) {
    writer.push((rng() * 2 - 1) * W, (rng() * 2 - 1) * D, 0, 0.1 + rng() * 0.05, 0);
  }

  // The table list, laid out as the page lays it out: 12 columns, rows from the back.
  const placed = tablePlacement;
  const rowCount = placed.reduce((most, entry) => Math.max(most, entry.row + 1), 0);
  const rowWeights = Array.from({ length: rowCount }, (_, row) => {
    const notesOnly = placed.filter((entry) => entry.row === row).every((entry) => entry.item.kind === "note");
    return notesOnly ? 0.32 : row === 0 ? 1.2 : 1;
  });
  const inset = 0.07;
  const colGap = 0.035;
  const rowGap = 0.06;
  const colW = (2 * W - 2 * inset - colGap * (TABLE_COLUMNS - 1)) / TABLE_COLUMNS;
  const depthAll = 2 * D - 2 * inset - rowGap * (rowCount - 1);
  const totalWeight = rowWeights.reduce((sum, w) => sum + w, 0);
  const rowTop: number[] = [];
  rowWeights.reduce((v, weight, row) => {
    rowTop[row] = v;
    return v + (depthAll * weight) / totalWeight + rowGap;
  }, -D + inset);

  const objectBudgets = allocatePartCounts(
    writer.remaining(),
    placed.map((entry) => entry.span * rowWeights[entry.row] + 2),
  );
  const notes: SpecimenNote[] = [];
  const point = new Float32Array(3);
  placed.forEach((entry, k) => {
    const u0 = -W + inset + entry.column * (colW + colGap);
    const width = entry.span * colW + (entry.span - 1) * colGap;
    const v0 = rowTop[entry.row];
    const depth = (depthAll * rowWeights[entry.row]) / totalWeight;
    const cu = u0 + width / 2;
    const cv = v0 + depth / 2;
    // A print lies a little askew, as it does on the page.
    const tilt = entry.item.kind === "photo" ? (-3.5 * Math.PI) / 180 : 0;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const turn = 0.2 + (k / placed.length) * 0.55;
    const lead = k === 0;
    const put = (du: number, dv: number, w: number, weight: number): void => {
      const u = cu + du * ct - dv * st + (rng() - 0.5) * 0.004;
      const v = cv + du * st + dv * ct + (rng() - 0.5) * 0.004;
      writer.pushAnimated(MOTION_CHANNEL.lift, turn, weight, u, v, w);
    };
    const hw = width / 2;
    const hd = depth / 2;
    const thick = entry.item.kind === "note" ? 0.004 : 0.018;
    const [edgeBudget, detailBudget] = allocatePartCounts(objectBudgets[k], [0.62, 0.38]);
    // Its outline, top and bottom edges.
    for (let i = 0; i < edgeBudget; i++) {
      const f = (i + 0.5) / edgeBudget;
      const perimeter = 4 * (hw + hd);
      let d = f * perimeter;
      let du: number;
      let dv: number;
      if (d < 2 * hw) [du, dv] = [-hw + d, -hd];
      else if ((d -= 2 * hw) < 2 * hd) [du, dv] = [hw, -hd + d];
      else if ((d -= 2 * hd) < 2 * hw) [du, dv] = [hw - d, hd];
      else [du, dv] = [-hw, hd - (d - 2 * hw)];
      put(du, dv, i % 3 === 0 ? 0.004 : thick, lead ? 0.95 : 0.78);
    }
    // What is on it: a card's title rule and image, a print's border, a note's ruled lines.
    for (let i = 0; i < detailBudget; i++) {
      const f = (i + 0.5) / detailBudget;
      if (entry.item.kind === "photo") {
        const ih = hw - 0.03;
        const id = hd - 0.03;
        const per = 4 * (ih + id);
        let d = f * per;
        let du: number;
        let dv: number;
        if (d < 2 * ih) [du, dv] = [-ih + d, -id];
        else if ((d -= 2 * ih) < 2 * id) [du, dv] = [ih, -id + d];
        else if ((d -= 2 * id) < 2 * ih) [du, dv] = [ih - d, id];
        else [du, dv] = [-ih, id - (d - 2 * ih)];
        put(du, dv, thick, 0.5);
      } else if (entry.item.kind === "note") {
        const line = Math.floor(f * 2);
        put(-hw + 0.05 + (f * 2 - line) * (2 * hw - 0.1) * (line === 1 ? 0.6 : 1), -hd * 0.3 + line * hd * 0.6, thick, 0.46);
      } else if (f < 0.4) {
        // The title rule near the card's back edge.
        put(-hw + 0.04 + (f / 0.4) * (2 * hw - 0.08) * 0.55, -hd + 0.06, thick, lead ? 0.85 : 0.6);
      } else {
        // The image area, a rectangle in the card's lower part.
        const g = (f - 0.4) / 0.6;
        const ih = hw - 0.04;
        const top = -hd + 0.12;
        const bottom = hd - 0.04;
        const per = 2 * (2 * ih) + 2 * (bottom - top);
        let d = g * per;
        let du: number;
        let dv: number;
        if (d < 2 * ih) [du, dv] = [-ih + d, top];
        else if ((d -= 2 * ih) < bottom - top) [du, dv] = [ih, top + d];
        else if ((d -= bottom - top) < 2 * ih) [du, dv] = [ih - d, bottom];
        else [du, dv] = [-ih, bottom - (d - 2 * ih)];
        put(du, dv, thick, 0.42);
      }
    }
    tableToWorld(cu, cv, thick, point, 0);
    notes.push({
      id: entry.key,
      name: tableItemName(entry),
      anchor: [point[0], point[1], point[2]],
      side: cu < 0 ? "left" : "right",
    });
  });

  tableToWorld(W, D, 0, point, 0);
  notes.push({ id: "table", name: "a trestle table, twelve columns wide", anchor: [point[0], point[1], point[2]], side: "right" });
  return {
    positions: writer.positions,
    weights: writer.weights,
    accent: cloneAccent(PROJECT_ACCENTS.website),
    motion,
    notes,
  };
}

// --- Fallback: Stepped Wireframe Prism + Datum Grid -------------------------

function buildFallbackPrism(count: number, rng: () => number): SpecimenGeometryData {
  const writer = createWriter(count, rng);
  const [tiersBudget, strutsBudget, coreBudget, gridBudget] =
    allocatePartCounts(count, [0.42, 0.14, 0.20, 0.24]);

  const tierSizes: readonly [number, number, number][] = [
    [-0.34, 1.04, 0.86],
    [0.0, 0.78, 0.64],
    [0.34, 0.52, 0.42],
  ];
  const perTier = allocatePartCounts(tiersBudget, [1.0, 0.85, 0.7]);
  for (let t = 0; t < tierSizes.length; t++) {
    const [y, sx, sz] = tierSizes[t];
    writer.boxWireframe(0, y, 0, sx, 0.12, sz, perTier[t], 0.72 + t * 0.08, 0.004);
  }

  const perStrut = allocatePartCounts(strutsBudget, [1, 1, 1, 1]);
  const signs: readonly [number, number][] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (let s = 0; s < 4; s++) {
    const [sxSign, szSign] = signs[s];
    writer.line(
      sxSign * 0.52, -0.34, szSign * 0.43,
      sxSign * 0.26, 0.34, szSign * 0.21,
      perStrut[s], 0.64, 0.004,
    );
  }

  // Suspended inner octahedral core.
  const octEdges: readonly [number, number, number, number, number, number][] = [
    [0, 0.48, 0, 0.34, 0, 0],
    [0, 0.48, 0, -0.34, 0, 0],
    [0, 0.48, 0, 0, 0, 0.34],
    [0, 0.48, 0, 0, 0, -0.34],
    [0, -0.48, 0, 0.34, 0, 0],
    [0, -0.48, 0, -0.34, 0, 0],
    [0, -0.48, 0, 0, 0, 0.34],
    [0, -0.48, 0, 0, 0, -0.34],
    [0.34, 0, 0, 0, 0, 0.34],
    [0, 0, 0.34, -0.34, 0, 0],
    [-0.34, 0, 0, 0, 0, -0.34],
    [0, 0, -0.34, 0.34, 0, 0],
  ];
  const perOct = allocatePartCounts(coreBudget, new Array(octEdges.length).fill(1));
  for (let e = 0; e < octEdges.length; e++) {
    const [x0, y0, z0, x1, y1, z1] = octEdges[e];
    writer.line(x0, y0, z0, x1, y1, z1, perOct[e], 0.88, 0.003);
  }

  // 7x7 precision calibration datum grid underneath.
  const gridLines = 14;
  const perGridLine = allocatePartCounts(gridBudget, new Array(gridLines).fill(1));
  for (let g = 0; g < 7; g++) {
    const coord = -0.96 + (g / 6) * 1.92;
    writer.line(coord, -0.58, -0.96, coord, -0.58, 0.96, perGridLine[g], 0.38, 0.003);
    writer.line(-0.96, -0.58, coord, 0.96, -0.58, coord, perGridLine[g + 7], 0.38, 0.003);
  }

  writer.fillRemainingCircleXZ(-0.58, 0.96, 0.4);
  return {
    positions: writer.positions,
    weights: writer.weights,
    accent: cloneAccent(FALLBACK_ACCENT),
  };
}

/**
 * Lightweight list of annotated part names for a specimen, used for accessible descriptions
 * without allocating a 3,200-particle buffer or importing Three.js.
 */
export function getSpecimenPartNames(projectId: string): string[] {
  switch (projectId) {
    case "versus":
      return [
        "a clear, high to the back line",
        "a drive back, flat over the tape",
        "the net, 1.55 m at the posts",
        "the short service line",
        "a doubles court, 13.4 × 6.1 m",
        "each hit turns it cork-first",
      ];
    case "salaread":
      return [
        "future: left to spend",
        "the cash floor",
        "present: safe to spend today",
        "past: spent",
        "payday",
      ];
    case "metro":
      return [
        "an eight-point star plan",
        "the skybridge, floors 41–42",
        "KLCC station, KJ10",
        "the line, under the plaza",
        "and up onto its viaduct",
      ];
    case "website":
      return [
        ...tablePlacement.map((entry) => tableItemName(entry)),
        "a trestle table, twelve columns wide",
      ];
    default:
      return [];
  }
}

/**
 * Deterministically builds a `count`-particle 3D procedural sculpture for `projectId`.
 * Unknown project IDs return a valid stepped wireframe prism and datum grid fallback.
 */
export function generateSpecimenBuffer(projectId: string, count = PARTICLE_COUNT): SpecimenGeometryData {
  const safeCount = Math.max(0, Math.floor(count));
  const seed = isKnownProjectId(projectId) ? SPECIMEN_SEEDS[projectId] : hashSeed(`fallback:${projectId}`);
  const rng = mulberry32(seed);

  switch (projectId) {
    case "versus":
      return buildVersusRally(safeCount, rng);
    case "salaread":
      return buildSalareadHourglass(safeCount, rng);
    case "metro":
      return buildKlccLine(safeCount, rng);
    case "website":
      return buildWebsiteTable(safeCount, rng);
    default:
      return buildFallbackPrism(safeCount, rng);
  }
}
