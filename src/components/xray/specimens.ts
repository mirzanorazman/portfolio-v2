/** Projects with a hand-tuned specimen; every other project gets the procedural default. */
type SpecimenId = "versus" | "salaread" | "metro" | "website";

export const PARTICLE_COUNT = 3200;

export type SpecimenAccent = {
  hex: string;
  rgb: [number, number, number];
  shapeLabel: string;
};

// Moving parts share one contract, so the canvas has a single morph path.
export const MOTION_CHANNEL = { static: 0, trainA: 1, trainB: 2, needle: 3 } as const;
export type MotionChannel = (typeof MOTION_CHANNEL)[keyof typeof MOTION_CHANNEL];

export type MotionMeta = {
  channel: Uint8Array;
  offset: Float32Array;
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
};

const PROJECT_ACCENTS: Record<SpecimenId, SpecimenAccent> = {
  versus: {
    hex: "#ff6b4a",
    rgb: [255 / 255, 107 / 255, 74 / 255],
    shapeLabel: "Badminton Shuttlecock",
  },
  salaread: {
    hex: "#a9c48d",
    rgb: [169 / 255, 196 / 255, 141 / 255],
    shapeLabel: "Money Gauge",
  },
  metro: {
    hex: "#86b6f0",
    rgb: [134 / 255, 182 / 255, 240 / 255],
    shapeLabel: "KL Metro Network",
  },
  website: {
    hex: "#cbb7e0",
    rgb: [203 / 255, 183 / 255, 224 / 255],
    shapeLabel: "Workshop Blueprint",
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
  pushAnimated: (channel: MotionChannel, offset: number, weight: number) => void;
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

  const push = (x: number, y: number, z: number, weight: number, jitter = 0): void => {
    if (idx >= count) return;
    const jx = jitter > 0 ? (rng() - 0.5) * 2 * jitter : 0;
    const jy = jitter > 0 ? (rng() - 0.5) * 2 * jitter : 0;
    const jz = jitter > 0 ? (rng() - 0.5) * 2 * jitter : 0;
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
    pushAnimated: (channel, offset, weight) => {
      if (idx >= count || !motion) return;
      motion.channel[idx] = channel;
      motion.offset[idx] = offset;
      // Read back Float32-quantized offset so t = 0 matches evaluateMotionPoint bit-for-bit.
      const quantizedOffset = motion.offset[idx];
      evaluateMotionPoint(channel, quantizedOffset, 0, positions, idx * 3);
      weights[idx] = Math.max(0, Math.min(1, weight));
      idx++;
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

const GAUGE_CENTER_Y = 0.08;
const GAUGE_TILT_X = -0.18;
const GAUGE_YAW_Y = 0.20;
const GAUGE_COS_X = Math.cos(GAUGE_TILT_X);
const GAUGE_SIN_X = Math.sin(GAUGE_TILT_X);
const GAUGE_COS_Y = Math.cos(GAUGE_YAW_Y);
const GAUGE_SIN_Y = Math.sin(GAUGE_YAW_Y);

const NEEDLE_BASE_ANGLE = Math.PI * 0.41;
const NEEDLE_SWEEP_AMP = 0.66;
const NEEDLE_OMEGA = 0.74;

function gaugeToWorld(lx: number, ly: number, lz: number, out: Float32Array, outIndex: number): void {
  const y1 = ly * GAUGE_COS_X - lz * GAUGE_SIN_X;
  const z1 = ly * GAUGE_SIN_X + lz * GAUGE_COS_X;
  out[outIndex] = lx * GAUGE_COS_Y + z1 * GAUGE_SIN_Y;
  out[outIndex + 1] = y1;
  out[outIndex + 2] = -lx * GAUGE_SIN_Y + z1 * GAUGE_COS_Y;
}

function evaluateGaugeNeedle(offset: number, timeSec: number, out: Float32Array, outIndex: number): void {
  const angle = NEEDLE_BASE_ANGLE + NEEDLE_SWEEP_AMP * Math.sin(timeSec * NEEDLE_OMEGA);
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);

  let r: number;
  let perp: number;
  let dz: number;

  if (offset < 0.76) {
    const isLeft = offset < 0.38;
    const u = isLeft ? offset / 0.38 : (offset - 0.38) / 0.38;
    const side = isLeft ? 1 : -1;
    r = -0.15 + u * 0.87;
    const halfW = u < 0.17 ? 0.02 + (u / 0.17) * 0.022 : 0.042 * (1 - (u - 0.17) / 0.83);
    perp = side * halfW;
    dz = 0.004;
  } else {
    const u = (offset - 0.76) / 0.24;
    r = -0.14 + u * 0.86;
    perp = 0;
    dz = 0.022 * (1 - 0.7 * u);
  }

  const lx = r * cosA - perp * sinA;
  const ly = GAUGE_CENTER_Y + r * sinA + perp * cosA;
  const lz = 0.10 + dz;
  gaugeToWorld(lx, ly, lz, out, outIndex);
}

// Smooth closed elevated viaduct curves for KL Metro Line A and Line B.
const TRAIN_CONSIST_ARC = 0.13;
const TRAIN_A_SPEED = 0.068;
const TRAIN_A_START = 0.14;
const TRAIN_B_SPEED = -0.055;
const TRAIN_B_START = 0.42;

function evaluateMetroTrack(
  isLineA: boolean,
  s: number,
  out: Float32Array,
  outIndex: number,
  tangentOut?: Float32Array,
): void {
  const a = s * TWO_PI;
  const cos1 = Math.cos(a);
  const sin1 = Math.sin(a);
  const cos2 = Math.cos(2 * a);
  const sin2 = Math.sin(2 * a);

  if (isLineA) {
    out[outIndex] = 1.24 * cos1 + 0.14 * sin2;
    out[outIndex + 1] = 0.34 * sin1 + 0.16 * cos2 + 0.10;
    out[outIndex + 2] = 0.54 * sin1 - 0.15 * cos2;
    if (tangentOut) {
      tangentOut[0] = -1.24 * sin1 + 0.28 * cos2;
      tangentOut[1] = 0.34 * cos1 - 0.32 * sin2;
      tangentOut[2] = 0.54 * cos1 + 0.30 * sin2;
    }
  } else {
    out[outIndex] = 0.64 * sin1 - 0.14 * cos2;
    out[outIndex + 1] = -0.32 * cos1 + 0.18 * sin2 - 0.06;
    out[outIndex + 2] = 1.18 * cos1 + 0.14 * sin2;
    if (tangentOut) {
      tangentOut[0] = 0.64 * cos1 + 0.28 * sin2;
      tangentOut[1] = 0.32 * sin1 + 0.36 * cos2;
      tangentOut[2] = -1.18 * sin1 + 0.28 * cos2;
    }
  }
}

// Pre-allocated scratch buffers keep evaluateMotionPoint allocation-free per frame.
const scratchPoint = new Float32Array(3);
const scratchTangent = new Float32Array(3);

function evaluateMetroTrain(
  isLineA: boolean,
  offset: number,
  timeSec: number,
  out: Float32Array,
  outIndex: number,
): void {
  const speed = isLineA ? TRAIN_A_SPEED : TRAIN_B_SPEED;
  const start = isLineA ? TRAIN_A_START : TRAIN_B_START;
  const s = start + timeSec * speed + (offset - 0.5) * TRAIN_CONSIST_ARC;
  evaluateMetroTrack(isLineA, s, scratchPoint, 0, scratchTangent);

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

  // 3 articulated carriages along offset ∈ [0, 1] with smooth coupling waists at 1/3 and 2/3.
  const carWave = Math.abs(Math.sin(Math.PI * offset * 3));
  const profile = Math.pow(Math.max(0.08, carWave), 0.32);
  const theta = offset * TWO_PI * 23;
  const c = Math.cos(theta);
  const sn = Math.sin(theta);
  const sb = Math.sign(c) * Math.pow(Math.abs(c), 0.65) * 0.046 * profile;
  const su = 0.042 + Math.sign(sn) * Math.pow(Math.abs(sn), 0.65) * 0.038 * profile;

  out[outIndex] = scratchPoint[0] + bx * sb + ux * su;
  out[outIndex + 1] = scratchPoint[1] + uy * su;
  out[outIndex + 2] = scratchPoint[2] + bz * sb + uz * su;
}

/**
 * Evaluates an animated particle's world position for a motion channel at `timeSec`,
 * writing `(x, y, z)` into `out[outIndex..outIndex+2]` with zero heap allocations.
 */
export function evaluateMotionPoint(
  channel: MotionChannel,
  offset: number,
  timeSec: number,
  out: Float32Array,
  outIndex: number,
): void {
  if (channel === MOTION_CHANNEL.trainA) {
    evaluateMetroTrain(true, offset, timeSec, out, outIndex);
    return;
  }
  if (channel === MOTION_CHANNEL.trainB) {
    evaluateMetroTrain(false, offset, timeSec, out, outIndex);
    return;
  }
  if (channel === MOTION_CHANNEL.needle) {
    evaluateGaugeNeedle(offset, timeSec, out, outIndex);
    return;
  }
  out[outIndex] = 0;
  out[outIndex + 1] = 0;
  out[outIndex + 2] = 0;
}

// --- Specimen 1: Tilted Badminton Shuttlecock ("versus") --------------------

function buildVersusShuttlecock(count: number, rng: () => number): SpecimenGeometryData {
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
    weights: writer.weights,
    accent: cloneAccent(PROJECT_ACCENTS.versus),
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

// --- Specimen 2: Volumetric Money Gauge ("salaread") ------------------------

function buildSalareadGauge(count: number, rng: () => number): SpecimenGeometryData {
  const motion: MotionMeta = {
    channel: new Uint8Array(count),
    offset: new Float32Array(count),
  };
  const writer = createWriter(count, rng, gaugeToWorld, motion);

  const [archBudget, ticksBudget, hubBudget, ledgerBudget, needleBudget] =
    allocatePartCounts(count, [0.34, 0.18, 0.09, 0.35, 0.04]);

  const startAngle = Math.PI * 1.08;
  const endAngle = -Math.PI * 0.08;

  // 1. Volumetric semicircular bezel rings + cross struts + apron baseline.
  const [outerFront, outerBack, innerTrack, strutsBudget, apronBudget] =
    allocatePartCounts(archBudget, [0.28, 0.24, 0.24, 0.12, 0.12]);

  const writeArc = (pts: number, radius: number, z: number, weight: number): void => {
    for (let i = 0; i < pts; i++) {
      const t = pts === 1 ? 0.5 : i / (pts - 1);
      const a = startAngle + (endAngle - startAngle) * t;
      writer.push(radius * Math.cos(a), GAUGE_CENTER_Y + radius * Math.sin(a), z, weight, 0.004);
    }
  };
  writeArc(outerFront, 0.86, 0.10, 0.88);
  writeArc(outerBack, 0.86, -0.10, 0.64);
  writeArc(innerTrack, 0.64, 0.03, 0.72);

  const strutCount = 13;
  const perStrut = allocatePartCounts(strutsBudget, new Array(strutCount).fill(1));
  for (let s = 0; s < strutCount; s++) {
    const a = startAngle + (endAngle - startAngle) * (s / (strutCount - 1));
    const x = 0.86 * Math.cos(a);
    const y = GAUGE_CENTER_Y + 0.86 * Math.sin(a);
    writer.line(x, y, -0.10, x, y, 0.10, perStrut[s], 0.7, 0.003);
  }

  const endX = 0.86 * Math.cos(endAngle);
  const endY = GAUGE_CENTER_Y + 0.86 * Math.sin(endAngle);
  const [apronF, apronB] = allocatePartCounts(apronBudget, [0.55, 0.45]);
  writer.line(-endX, endY, 0.10, endX, endY, 0.10, apronF, 0.68, 0.003);
  writer.line(-endX, endY, -0.10, endX, endY, -0.10, apronB, 0.52, 0.003);

  // 2. Graduated radial ticks along the dial face.
  const tickCount = 25;
  const perTick = allocatePartCounts(
    ticksBudget,
    Array.from({ length: tickCount }, (_, i) => (i % 4 === 0 ? 1.8 : 1)),
  );
  for (let i = 0; i < tickCount; i++) {
    const a = startAngle + (endAngle - startAngle) * (i / (tickCount - 1));
    const major = i % 4 === 0;
    const r0 = major ? 0.64 : 0.72;
    const r1 = 0.82;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    writer.line(
      r0 * ca,
      GAUGE_CENTER_Y + r0 * sa,
      0.04,
      r1 * ca,
      GAUGE_CENTER_Y + r1 * sa,
      0.04,
      perTick[i],
      major ? 0.92 : 0.58,
      0.003,
    );
  }

  // 3. Central cylindrical pivot hub.
  const [hubRingF, hubRingB, hubWalls] = allocatePartCounts(hubBudget, [0.38, 0.30, 0.32]);
  for (let i = 0; i < hubRingF; i++) {
    const a = (i / Math.max(1, hubRingF)) * TWO_PI;
    writer.push(0.11 * Math.cos(a), GAUGE_CENTER_Y + 0.11 * Math.sin(a), 0.12, 0.9, 0.003);
  }
  for (let i = 0; i < hubRingB; i++) {
    const a = (i / Math.max(1, hubRingB)) * TWO_PI;
    writer.push(0.11 * Math.cos(a), GAUGE_CENTER_Y + 0.11 * Math.sin(a), -0.05, 0.65, 0.003);
  }
  const hubSpokes = allocatePartCounts(hubWalls, new Array(8).fill(1));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TWO_PI;
    const hx = 0.11 * Math.cos(a);
    const hy = GAUGE_CENTER_Y + 0.11 * Math.sin(a);
    writer.line(hx, hy, -0.05, hx, hy, 0.12, hubSpokes[i], 0.72, 0.003);
  }

  // 4. Minimalist ledger bar columns + datum tray beneath the gauge.
  const barHeights = [0.22, 0.36, 0.28, 0.44, 0.38];
  const [trayBudget, ...barBudgets] = allocatePartCounts(ledgerBudget, [0.16, 0.14, 0.17, 0.16, 0.19, 0.18]);
  writer.boxWireframe(0, -0.68, -0.08, 1.76, 0.04, 0.30, trayBudget, 0.5, 0.004);
  for (let b = 0; b < barHeights.length; b++) {
    const h = barHeights[b];
    const bx = -0.62 + b * 0.31;
    writer.boxWireframe(bx, -0.64 + h * 0.5, -0.08, 0.20, h, 0.18, barBudgets[b], 0.62 + b * 0.05, 0.004);
  }

  // 5. Animated needle placed contiguously at the tail of the buffer.
  const remainingForNeedle = Math.min(needleBudget, writer.remaining());
  for (let i = 0; i < remainingForNeedle; i++) {
    const offset = remainingForNeedle === 1 ? 0.5 : i / (remainingForNeedle - 1);
    writer.pushAnimated(MOTION_CHANNEL.needle, offset, 0.85 + 0.15 * offset);
  }

  return {
    positions: writer.positions,
    weights: writer.weights,
    accent: cloneAccent(PROJECT_ACCENTS.salaread),
    motion,
  };
}

// --- Specimen 3: KL Metro Moving Train Network ("metro") --------------------

function buildMetroNetwork(count: number, rng: () => number): SpecimenGeometryData {
  const motion: MotionMeta = {
    channel: new Uint8Array(count),
    offset: new Float32Array(count),
  };
  const writer = createWriter(count, rng, undefined, motion);

  const [railABudget, railBBudget, hubBudget, stationsBudget, trainABudget, trainBBudget] =
    allocatePartCounts(count, [0.27, 0.27, 0.18, 0.21, 0.035, 0.035]);

  const emitDualRail = (isLineA: boolean, budget: number): void => {
    const [railsPts, tiesPts] = allocatePartCounts(budget, [0.76, 0.24]);
    const halfRails = Math.floor(railsPts / 2);
    const trackSamples = halfRails;
    const p = new Float32Array(3);
    const t = new Float32Array(3);

    for (let i = 0; i < trackSamples; i++) {
      const s = i / Math.max(1, trackSamples);
      evaluateMetroTrack(isLineA, s, p, 0, t);
      let bx = -t[2];
      let bz = t[0];
      const bLen = Math.hypot(bx, bz) || 1;
      bx /= bLen;
      bz /= bLen;

      writer.push(p[0] - bx * 0.03, p[1], p[2] - bz * 0.03, 0.74, 0.004);
      writer.push(p[0] + bx * 0.03, p[1], p[2] + bz * 0.03, 0.74, 0.004);
    }

    const extraRailPt = railsPts - trackSamples * 2;
    if (extraRailPt > 0) {
      evaluateMetroTrack(isLineA, 0, p, 0);
      writer.push(p[0], p[1], p[2], 0.74, 0.004);
    }

    const tieCount = Math.max(1, Math.floor(tiesPts / 3));
    const perTie = allocatePartCounts(tiesPts, new Array(tieCount).fill(1));
    for (let k = 0; k < tieCount; k++) {
      const s = k / tieCount;
      evaluateMetroTrack(isLineA, s, p, 0, t);
      let bx = -t[2];
      let bz = t[0];
      const bLen = Math.hypot(bx, bz) || 1;
      bx /= bLen;
      bz /= bLen;
      writer.line(
        p[0] - bx * 0.042,
        p[1] - 0.005,
        p[2] - bz * 0.042,
        p[0] + bx * 0.042,
        p[1] - 0.005,
        p[2] + bz * 0.042,
        perTie[k],
        0.48,
        0.003,
      );
    }
  };

  emitDualRail(true, railABudget);
  emitDualRail(false, railBBudget);

  // Central interchange loop + cross-bridges + elevated viaduct support piers.
  const [outerRing, innerRing, bridgesBudget, piersBudget] = allocatePartCounts(hubBudget, [0.30, 0.24, 0.16, 0.30]);
  for (let i = 0; i < outerRing; i++) {
    const a = (i / Math.max(1, outerRing)) * TWO_PI;
    writer.push(0.38 * Math.cos(a), 0.02, 0.38 * Math.sin(a), 0.76, 0.004);
  }
  for (let i = 0; i < innerRing; i++) {
    const a = (i / Math.max(1, innerRing)) * TWO_PI;
    writer.push(0.24 * Math.cos(a), 0.02, 0.24 * Math.sin(a), 0.68, 0.004);
  }

  const perBridge = allocatePartCounts(bridgesBudget, [1, 1, 1, 1]);
  for (let b = 0; b < 4; b++) {
    const a = (b / 4) * TWO_PI + Math.PI * 0.25;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    writer.line(0.24 * ca, 0.02, 0.24 * sa, 0.38 * ca, 0.02, 0.38 * sa, perBridge[b], 0.7, 0.003);
  }

  const pierCount = 8;
  const perPier = allocatePartCounts(piersBudget, new Array(pierCount).fill(1));
  const pierPos = new Float32Array(3);
  for (let pIdx = 0; pIdx < pierCount; pIdx++) {
    const isA = pIdx % 2 === 0;
    const s = (Math.floor(pIdx / 2) + 0.25) / 4;
    evaluateMetroTrack(isA, s, pierPos, 0);
    writer.line(pierPos[0], pierPos[1] - 0.02, pierPos[2], pierPos[0], -0.66, pierPos[2], perPier[pIdx], 0.38, 0.004);
  }

  // 8 elevated station beacons (4 on Line A, 4 on Line B).
  const stationDefs: readonly [boolean, number][] = [
    [true, 0.06],
    [true, 0.31],
    [true, 0.56],
    [true, 0.81],
    [false, 0.12],
    [false, 0.37],
    [false, 0.62],
    [false, 0.87],
  ];
  const perStation = allocatePartCounts(stationsBudget, new Array(stationDefs.length).fill(1));
  const stPos = new Float32Array(3);
  for (let idx = 0; idx < stationDefs.length; idx++) {
    const [isA, s] = stationDefs[idx];
    evaluateMetroTrack(isA, s, stPos, 0);
    const [haloPts, mastPts] = allocatePartCounts(perStation[idx], [0.65, 0.35]);
    for (let i = 0; i < haloPts; i++) {
      const a = (i / Math.max(1, haloPts)) * TWO_PI;
      writer.push(stPos[0] + 0.085 * Math.cos(a), stPos[1] + 0.015, stPos[2] + 0.085 * Math.sin(a), 0.92, 0.003);
    }
    writer.line(stPos[0], stPos[1] + 0.015, stPos[2], stPos[0], stPos[1] + 0.21, stPos[2], mastPts, 0.96, 0.002);
  }

  // Moving train cars tagged on trainA and trainB contiguously at the buffer tail.
  const emitTrain = (channel: MotionChannel, budget: number): void => {
    const usable = Math.min(budget, writer.remaining());
    for (let i = 0; i < usable; i++) {
      const offset = usable === 1 ? 0.5 : i / (usable - 1);
      writer.pushAnimated(channel, offset, 0.96 + 0.04 * Math.sin(Math.PI * offset));
    }
  };
  emitTrain(MOTION_CHANNEL.trainA, trainABudget);
  emitTrain(MOTION_CHANNEL.trainB, trainBBudget);

  return {
    positions: writer.positions,
    weights: writer.weights,
    accent: cloneAccent(PROJECT_ACCENTS.metro),
    motion,
  };
}

// --- Specimen 4: Workshop Blueprint ("website") -----------------------------

function buildWebsiteBlueprint(count: number, rng: () => number): SpecimenGeometryData {
  const rx = -0.18;
  const ry = 0.24;
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);

  const transform: TransformFn = (lx, ly, lz, out, outIndex) => {
    const y1 = ly * cx - lz * sx;
    const z1 = ly * sx + lz * cx;
    out[outIndex] = lx * cy + z1 * sy;
    out[outIndex + 1] = y1;
    out[outIndex + 2] = -lx * sy + z1 * cy;
  };

  const writer = createWriter(count, rng, transform);
  const [backBudget, frameBudget, regBudget, topModulesBudget, bottomModulesBudget, cursorBudget] =
    allocatePartCounts(count, [0.16, 0.26, 0.10, 0.20, 0.20, 0.08]);

  // 1. Offset back drafting plane (echoing entrance.tsx `.entrance-offset`).
  const [backRectBudget, backGridBudget] = allocatePartCounts(backBudget, [0.75, 0.25]);
  writer.rectXY(-0.96, -0.68, 1.12, 0.54, -0.26, backRectBudget, 0.48, 0.004);
  const [backRowA, backRowB] = allocatePartCounts(backGridBudget, [0.5, 0.5]);
  writer.line(-0.96, 0.14, -0.26, 1.12, 0.14, -0.26, backRowA, 0.34, 0.004);
  writer.line(-0.96, -0.26, -0.26, 1.12, -0.26, -0.26, backRowB, 0.34, 0.004);

  // 2. Primary front drafting sheet, header bar, window dots, and struts.
  const [frontOuter, frontDivider, frontDots, frontStruts] = allocatePartCounts(frameBudget, [0.58, 0.16, 0.10, 0.16]);
  writer.rectXY(-1.06, -0.58, 1.02, 0.64, 0.06, frontOuter, 0.86, 0.004);
  writer.line(-1.06, 0.45, 0.06, 1.02, 0.45, 0.06, frontDivider, 0.72, 0.003);

  const perDot = allocatePartCounts(frontDots, [1, 1, 1]);
  for (let d = 0; d < 3; d++) {
    const dx = -0.94 + d * 0.08;
    const pts = perDot[d];
    for (let i = 0; i < pts; i++) {
      const a = (i / Math.max(1, pts)) * TWO_PI;
      writer.push(dx + 0.018 * Math.cos(a), 0.545 + 0.018 * Math.sin(a), 0.07, 0.78, 0.002);
    }
  }

  const cornerStruts: readonly [number, number, number, number][] = [
    [-1.06, 0.64, -0.96, 0.54],
    [1.02, 0.64, 1.12, 0.54],
    [-1.06, -0.58, -0.96, -0.68],
    [1.02, -0.58, 1.12, -0.68],
  ];
  const perCorner = allocatePartCounts(frontStruts, [1, 1, 1, 1]);
  for (let c = 0; c < cornerStruts.length; c++) {
    const [fx, fy, bx, by] = cornerStruts[c];
    writer.line(fx, fy, 0.06, bx, by, -0.26, perCorner[c], 0.46, 0.004);
  }

  // 3. Registration crosshairs & bottom dimension rule.
  const [crossBudget, dimBudget] = allocatePartCounts(regBudget, [0.52, 0.48]);
  const crossPer = allocatePartCounts(crossBudget, [1, 1, 1, 1]);
  writer.line(-1.18, 0.70, 0.06, -1.04, 0.70, 0.06, crossPer[0], 0.85, 0.003);
  writer.line(-1.11, 0.63, 0.06, -1.11, 0.77, 0.06, crossPer[1], 0.85, 0.003);
  writer.line(1.06, -0.70, -0.26, 1.20, -0.70, -0.26, crossPer[2], 0.85, 0.003);
  writer.line(1.13, -0.77, -0.26, 1.13, -0.63, -0.26, crossPer[3], 0.85, 0.003);

  const [dimMain, dimL, dimR] = allocatePartCounts(dimBudget, [0.76, 0.12, 0.12]);
  writer.line(-0.96, -0.78, 0.06, 0.94, -0.78, 0.06, dimMain, 0.58, 0.003);
  writer.line(-0.96, -0.82, 0.06, -0.96, -0.74, 0.06, dimL, 0.68, 0.002);
  writer.line(0.94, -0.82, 0.06, 0.94, -0.74, 0.06, dimR, 0.68, 0.002);

  // 4. Top module wireframes (01 wide card + 02 proud tilted card).
  const [m01Budget, m02Budget] = allocatePartCounts(topModulesBudget, [0.55, 0.45]);
  writer.boxWireframe(-0.42, 0.18, 0.21, 1.06, 0.34, 0.14, m01Budget, 0.88, 0.004);
  writer.boxWireframe(0.56, 0.18, 0.25, 0.66, 0.34, 0.16, m02Budget, 0.84, 0.004);

  // 5. Bottom module wireframes (03, 04, 05).
  const [m03Budget, m04Budget, m05Budget] = allocatePartCounts(bottomModulesBudget, [0.30, 0.40, 0.30]);
  writer.boxWireframe(-0.68, -0.28, 0.21, 0.54, 0.34, 0.12, m03Budget, 0.72, 0.004);
  writer.boxWireframe(0.05, -0.28, 0.26, 0.68, 0.34, 0.16, m04Budget, 0.86, 0.004);
  writer.boxWireframe(0.70, -0.28, 0.21, 0.42, 0.34, 0.12, m05Budget, 0.72, 0.004);

  // 6. Floating pointer cursor & subtle curved inspection arc.
  const [ptrBudget, arcBudget] = allocatePartCounts(cursorBudget, [0.56, 0.44]);
  const ptrEdges = allocatePartCounts(ptrBudget, [1, 1, 0.75, 0.75]);
  writer.line(0.76, -0.22, 0.38, 0.72, -0.37, 0.38, ptrEdges[0], 0.98, 0.002);
  writer.line(0.76, -0.22, 0.38, 0.90, -0.30, 0.38, ptrEdges[1], 0.98, 0.002);
  writer.line(0.72, -0.37, 0.38, 0.80, -0.31, 0.38, ptrEdges[2], 0.92, 0.002);
  writer.line(0.80, -0.31, 0.38, 0.90, -0.30, 0.38, ptrEdges[3], 0.92, 0.002);

  for (let i = 0; i < arcBudget; i++) {
    const t = arcBudget === 1 ? 0.5 : i / (arcBudget - 1);
    writer.push(
      -0.18 + 0.36 * t,
      -0.66 + 0.06 * Math.sin(t * Math.PI),
      0.16,
      0.86,
      0.003,
    );
  }

  writer.fillRemainingCircleXZ(0.06, 0.08, 0.6);
  return {
    positions: writer.positions,
    weights: writer.weights,
    accent: cloneAccent(PROJECT_ACCENTS.website),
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
 * Deterministically builds a `count`-particle 3D procedural sculpture for `projectId`.
 * Unknown project IDs return a valid stepped wireframe prism and datum grid fallback.
 */
export function generateSpecimenBuffer(projectId: string, count = PARTICLE_COUNT): SpecimenGeometryData {
  const safeCount = Math.max(0, Math.floor(count));
  const seed = isKnownProjectId(projectId) ? SPECIMEN_SEEDS[projectId] : hashSeed(`fallback:${projectId}`);
  const rng = mulberry32(seed);

  switch (projectId) {
    case "versus":
      return buildVersusShuttlecock(safeCount, rng);
    case "salaread":
      return buildSalareadGauge(safeCount, rng);
    case "metro":
      return buildMetroNetwork(safeCount, rng);
    case "website":
      return buildWebsiteBlueprint(safeCount, rng);
    default:
      return buildFallbackPrism(safeCount, rng);
  }
}
