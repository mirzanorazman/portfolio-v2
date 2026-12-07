import { expect, test } from "@playwright/test";
import {
  STAGE_FOV,
  STAGE_PITCH,
  STAGE_YAW,
  TEARDOWN_APART_CAMERA_SCALE,
  stageCamera,
  stageCameraPosition,
} from "../src/components/xray/stage-camera";
import {
  MOTION_CHANNEL,
  PARTICLE_COUNT,
  evaluateMotionPoint,
  generateSpecimenBuffer,
  getSpecimenAccent,
  type MotionChannel,
} from "../src/components/xray/specimens";

const KNOWN_IDS = ["versus", "salaread", "metro", "website"] as const;

type Bounds = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  spanX: number;
  spanY: number;
  spanZ: number;
};

function measureBounds(positions: Float32Array): Bounds {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }

  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    spanX: maxX - minX,
    spanY: maxY - minY,
    spanZ: maxZ - minZ,
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

test("generates exact PARTICLE_COUNT finite coordinates within bounds and valid weights", () => {
  expect(PARTICLE_COUNT).toBe(3200);

  for (const id of [...KNOWN_IDS, "new-future-project"]) {
    const data = generateSpecimenBuffer(id);
    expect(data.positions).toBeInstanceOf(Float32Array);
    expect(data.weights).toBeInstanceOf(Float32Array);
    expect(data.positions.length).toBe(PARTICLE_COUNT * 3);
    expect(data.weights.length).toBe(PARTICLE_COUNT);

    let badCoord: string | null = null;
    for (let i = 0; i < data.positions.length; i++) {
      const v = data.positions[i];
      if (!Number.isFinite(v) || v < -2.2 || v > 2.2) {
        badCoord = `${id} position[${i}]=${v}`;
        break;
      }
    }
    expect(badCoord).toBeNull();

    let badWeight: string | null = null;
    for (let i = 0; i < data.weights.length; i++) {
      const w = data.weights[i];
      if (!Number.isFinite(w) || w < 0 || w > 1) {
        badWeight = `${id} weight[${i}]=${w}`;
        break;
      }
    }
    expect(badWeight).toBeNull();
  }

  const custom = generateSpecimenBuffer("versus", 512);
  expect(custom.positions.length).toBe(512 * 3);
  expect(custom.weights.length).toBe(512);
});

test("repeated calls with the same projectId are byte-identical and deterministic", () => {
  for (const id of [...KNOWN_IDS, "new-future-project"]) {
    const first = generateSpecimenBuffer(id);
    const second = generateSpecimenBuffer(id);

    expect(Buffer.compare(Buffer.from(first.positions.buffer), Buffer.from(second.positions.buffer))).toBe(0);
    expect(Buffer.compare(Buffer.from(first.weights.buffer), Buffer.from(second.weights.buffer))).toBe(0);

    if (first.motion || second.motion) {
      expect(first.motion).toBeDefined();
      expect(second.motion).toBeDefined();
      expect(
        Buffer.compare(Buffer.from(first.motion!.channel.buffer), Buffer.from(second.motion!.channel.buffer)),
      ).toBe(0);
      expect(
        Buffer.compare(Buffer.from(first.motion!.offset.buffer), Buffer.from(second.motion!.offset.buffer)),
      ).toBe(0);
    }
  }
});

test("each project produces a distinct bounding profile and distinct normalized RGB accent", () => {
  const expectedAccents = {
    versus: "#ff6b4a",
    salaread: "#a9c48d",
    metro: "#86b6f0",
    website: "#cbb7e0",
  } as const;

  const boundsById: Record<string, Bounds> = {};
  const seenHex = new Set<string>();

  for (const id of KNOWN_IDS) {
    const accent = getSpecimenAccent(id);
    const data = generateSpecimenBuffer(id);
    expect(data.accent).toEqual(accent);
    expect(accent.hex.toLowerCase()).toBe(expectedAccents[id]);
    expect(accent.shapeLabel.length).toBeGreaterThan(3);

    const expectedRgb = hexToRgb(expectedAccents[id]);
    for (let c = 0; c < 3; c++) {
      expect(accent.rgb[c]).toBeGreaterThanOrEqual(0);
      expect(accent.rgb[c]).toBeLessThanOrEqual(1);
      expect(Math.abs(accent.rgb[c] - expectedRgb[c])).toBeLessThan(1e-5);
    }
    seenHex.add(accent.hex.toLowerCase());

    const b = measureBounds(data.positions);
    expect(b.spanX).toBeGreaterThan(0.8);
    expect(b.spanY).toBeGreaterThan(0.8);
    expect(b.spanZ).toBeGreaterThan(0.35);
    boundsById[id] = b;
  }

  expect(seenHex.size).toBe(4);

  // Semantic accent sanity: vermilion (R-led), sage (G-led), powder blue (B-led), lavender (R&B > G).
  const versusRgb = getSpecimenAccent("versus").rgb;
  expect(versusRgb[0]).toBeGreaterThan(versusRgb[1]);
  expect(versusRgb[0]).toBeGreaterThan(versusRgb[2]);

  const salareadRgb = getSpecimenAccent("salaread").rgb;
  expect(salareadRgb[1]).toBeGreaterThan(salareadRgb[0]);
  expect(salareadRgb[1]).toBeGreaterThan(salareadRgb[2]);

  const metroRgb = getSpecimenAccent("metro").rgb;
  expect(metroRgb[2]).toBeGreaterThan(metroRgb[1]);
  expect(metroRgb[2]).toBeGreaterThan(metroRgb[0]);

  const websiteRgb = getSpecimenAccent("website").rgb;
  expect(websiteRgb[0]).toBeGreaterThan(websiteRgb[1]);
  expect(websiteRgb[2]).toBeGreaterThan(websiteRgb[1]);

  // Every pair of specimens has a materially distinct 3D bounding envelope.
  for (let i = 0; i < KNOWN_IDS.length; i++) {
    for (let j = i + 1; j < KNOWN_IDS.length; j++) {
      const a = boundsById[KNOWN_IDS[i]];
      const b = boundsById[KNOWN_IDS[j]];
      const delta =
        Math.abs(a.spanX - b.spanX) +
        Math.abs(a.spanY - b.spanY) +
        Math.abs(a.spanZ - b.spanZ) +
        Math.abs(a.minY - b.minY) +
        Math.abs(a.maxZ - b.maxZ);
      expect(delta).toBeGreaterThan(0.25);
    }
  }
});

test("assigns motion channels only to metro trains and salaread needle", () => {
  const metro = generateSpecimenBuffer("metro");
  expect(metro.motion).toBeDefined();
  expect(metro.motion!.channel.length).toBe(PARTICLE_COUNT);
  expect(metro.motion!.offset.length).toBe(PARTICLE_COUNT);

  let trainACount = 0;
  let trainBCount = 0;
  let metroOtherCount = 0;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const ch = metro.motion!.channel[i];
    if (ch === MOTION_CHANNEL.trainA) trainACount++;
    else if (ch === MOTION_CHANNEL.trainB) trainBCount++;
    else if (ch !== MOTION_CHANNEL.static) metroOtherCount++;
  }
  expect(trainACount).toBeGreaterThan(0);
  expect(trainBCount).toBeGreaterThan(0);
  expect(trainACount + trainBCount).toBeGreaterThanOrEqual(120);
  expect(metroOtherCount).toBe(0);

  const salaread = generateSpecimenBuffer("salaread");
  expect(salaread.motion).toBeDefined();
  expect(salaread.motion!.channel.length).toBe(PARTICLE_COUNT);
  expect(salaread.motion!.offset.length).toBe(PARTICLE_COUNT);

  let needleCount = 0;
  let salareadOtherCount = 0;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const ch = salaread.motion!.channel[i];
    if (ch === MOTION_CHANNEL.needle) needleCount++;
    else if (ch !== MOTION_CHANNEL.static) salareadOtherCount++;
  }
  expect(needleCount).toBeGreaterThanOrEqual(40);
  expect(salareadOtherCount).toBe(0);

  for (const staticId of ["versus", "website", "new-future-project"]) {
    const spec = generateSpecimenBuffer(staticId);
    if (spec.motion) {
      let nonStaticAt = -1;
      for (let i = 0; i < spec.motion.channel.length; i++) {
        if (spec.motion.channel[i] !== MOTION_CHANNEL.static) {
          nonStaticAt = i;
          break;
        }
      }
      expect(nonStaticAt).toBe(-1);
    } else {
      expect(spec.motion).toBeUndefined();
    }
  }
});

test("evaluateMotionPoint is finite across [0,60]s and [0,1] offsets and matches t=0 poses", () => {
  const nonStaticChannels: MotionChannel[] = [
    MOTION_CHANNEL.trainA,
    MOTION_CHANNEL.trainB,
    MOTION_CHANNEL.needle,
  ];
  const sampleTimes = [0, 0.25, 0.5, 1, 2.5, 5, 10, 23.7, 45, 60];
  const out = new Float32Array(9);
  out.fill(-99);

  for (const ch of nonStaticChannels) {
    let evalViolation: string | null = null;
    for (let step = 0; step <= 20 && !evalViolation; step++) {
      const offset = step / 20;
      for (const t of sampleTimes) {
        evaluateMotionPoint(ch, offset, t, out, 3);
        for (let k = 3; k < 6; k++) {
          if (!Number.isFinite(out[k]) || out[k] < -2.2 || out[k] > 2.2) {
            evalViolation = `ch=${ch} offset=${offset} t=${t} out[${k}]=${out[k]}`;
            break;
          }
        }
        if (out[0] !== -99 || out[6] !== -99) {
          evalViolation = `ch=${ch} mutated adjacent out slots: [${out[0]}, ${out[6]}]`;
          break;
        }
      }
    }
    expect(evalViolation).toBeNull();

    // Verify the channel actually animates over time.
    const t0 = new Float32Array(3);
    const tLater = new Float32Array(3);
    evaluateMotionPoint(ch, 0.85, 0, t0, 0);
    evaluateMotionPoint(ch, 0.85, 1.8, tLater, 0);
    const moved = Math.hypot(tLater[0] - t0[0], tLater[1] - t0[1], tLater[2] - t0[2]);
    expect(moved).toBeGreaterThan(0.05);
  }

  // At t = 0, stored animated particle positions match evaluateMotionPoint within 1e-5.
  for (const id of ["metro", "salaread"] as const) {
    const spec = generateSpecimenBuffer(id);
    const motion = spec.motion!;
    const evalOut = new Float32Array(3);

    let maxDiff = 0;
    let badOffset: string | null = null;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ch = motion.channel[i] as MotionChannel;
      if (ch === MOTION_CHANNEL.static) continue;

      const off = motion.offset[i];
      if (!Number.isFinite(off) || off < 0 || off > 1) {
        badOffset = `${id} offset[${i}]=${off}`;
        break;
      }

      evaluateMotionPoint(ch, off, 0, evalOut, 0);
      const d = Math.max(
        Math.abs(evalOut[0] - spec.positions[i * 3]),
        Math.abs(evalOut[1] - spec.positions[i * 3 + 1]),
        Math.abs(evalOut[2] - spec.positions[i * 3 + 2]),
      );
      if (d > maxDiff) maxDiff = d;
    }
    expect(badOffset).toBeNull();
    expect(maxDiff).toBeLessThan(1e-5);
  }
});

test("unknown future project IDs never throw and return valid fallback geometry with warm ivory accent", () => {
  for (const unknownId of ["new-future-project", "", "toString", "constructor"]) {
    const accent = getSpecimenAccent(unknownId);
    const spec = generateSpecimenBuffer(unknownId);

    expect(spec.accent).toEqual(accent);
    expect(accent.hex.toLowerCase()).toBe("#e2d9c8");
    expect(accent.rgb[0]).toBeGreaterThan(0.8);
    expect(accent.rgb[1]).toBeGreaterThan(0.8);
    expect(accent.rgb[2]).toBeGreaterThan(0.7);
    expect(accent.rgb[0]).toBeGreaterThanOrEqual(accent.rgb[1]);
    expect(accent.rgb[1]).toBeGreaterThanOrEqual(accent.rgb[2]);
    expect(accent.shapeLabel.length).toBeGreaterThan(3);

    expect(spec.positions.length).toBe(PARTICLE_COUNT * 3);
    expect(spec.weights.length).toBe(PARTICLE_COUNT);

    const bounds = measureBounds(spec.positions);
    expect(bounds.spanX).toBeGreaterThan(0.8);
    expect(bounds.spanY).toBeGreaterThan(0.6);
    expect(bounds.spanZ).toBeGreaterThan(0.6);
  }
});

// Particle ranges in write order: cork 0–448, collar –576, feathers –1984,
// stitching –2624, crown –2880, trail –3200.
const shuttleAxis = async () => {
  const { Euler, Vector3 } = await import("three");
  return new Vector3(0, 1, 0)
    .applyEuler(new Euler(0, 0, -0.48))
    .applyEuler(new Euler(0.28, 0, 0))
    .applyEuler(new Euler(0, 0.22, 0))
    .toArray();
};

test("only the shuttlecock carries teardown pieces", () => {
  for (const id of ["salaread", "metro", "website"]) {
    expect(generateSpecimenBuffer(id).teardown).toBeUndefined();
  }
  const { teardown } = generateSpecimenBuffer("versus");
  expect(teardown!.labels.map((label) => label.name)).toEqual([
    "the cork", "a band of tape", "sixteen feathers", "two rows of stitching", "the crown",
  ]);
  expect(teardown!.apartOffsets).toHaveLength(PARTICLE_COUNT * 3);
  expect(teardown!.trail.reduce((sum, flag) => sum + flag, 0)).toBe(320);
});

test("each piece comes apart in its own direction", async () => {
  const { teardown } = generateSpecimenBuffer("versus");
  const axis = await shuttleAxis();
  const offset = (i: number) => Array.from(teardown!.apartOffsets.slice(i * 3, i * 3 + 3));
  const along = (i: number) => offset(i).reduce((sum, v, k) => sum + v * axis[k], 0);

  expect(along(0)).toBeCloseTo(-0.5, 4); // cork
  expect(along(448)).toBeCloseTo(-0.28, 4); // collar
  expect(Math.hypot(...offset(576))).toBe(0); // feathers stay
  expect(along(1984)).toBeCloseTo(0, 4); // stitching moves outward only
  expect(Math.hypot(...offset(1984))).toBeGreaterThan(0.2);
  expect(along(2624)).toBeCloseTo(0.5, 4); // crown
});

test("the shuttle apart stays inside the stage canvas", async () => {
  const { PerspectiveCamera, Vector3 } = await import("three");
  const { positions, teardown } = generateSpecimenBuffer("versus");
  // [width, height, narrow]: desktop, short desktop, tablet, 390px phone, 320px phone
  const sizes = [[1118, 592, false], [1280, 700, false], [720, 360, true], [350, 354, true], [280, 256, true]] as const;
  for (const [width, height, narrow] of sizes) {
    const { distance, targetY } = stageCamera(width, height, narrow);
    const camera = new PerspectiveCamera(STAGE_FOV, width / height, 0.1, 50);
    camera.position.set(
      ...stageCameraPosition(distance * TEARDOWN_APART_CAMERA_SCALE, targetY, STAGE_YAW, STAGE_PITCH),
    );
    camera.lookAt(0, targetY, 0);
    camera.updateMatrixWorld();

    let maxAbsNdcX = 0;
    let maxAbsNdcY = 0;
    const point = new Vector3();
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (teardown!.trail[i] === 1) continue;
      point.set(
        positions[i * 3] + teardown!.apartOffsets[i * 3],
        positions[i * 3 + 1] + teardown!.apartOffsets[i * 3 + 1],
        positions[i * 3 + 2] + teardown!.apartOffsets[i * 3 + 2],
      ).project(camera);
      maxAbsNdcX = Math.max(maxAbsNdcX, Math.abs(point.x));
      maxAbsNdcY = Math.max(maxAbsNdcY, Math.abs(point.y));
    }
    expect(maxAbsNdcX, `${width}x${height}`).toBeLessThan(0.95);
    expect(maxAbsNdcY, `${width}x${height}`).toBeLessThan(0.95);
  }
});
