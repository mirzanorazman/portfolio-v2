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
  buildTeardownShuttle,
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

test("moves the rally's shuttle, the metro train, the hourglass and the table's objects", () => {
  const versus = generateSpecimenBuffer("versus");
  expect(versus.motion!.rest).toHaveLength(PARTICLE_COUNT * 3);
  const rally = new Map<number, number>();
  for (const ch of versus.motion!.channel) rally.set(ch, (rally.get(ch) ?? 0) + 1);
  expect(rally.get(MOTION_CHANNEL.shuttle)).toBeGreaterThan(400);
  expect(rally.get(MOTION_CHANNEL.wake)).toBeGreaterThan(100);
  expect(rally.get(MOTION_CHANNEL.static)! + rally.get(MOTION_CHANNEL.shuttle)! + rally.get(MOTION_CHANNEL.wake)!).toBe(PARTICLE_COUNT);

  const metro = generateSpecimenBuffer("metro");
  expect(metro.motion).toBeDefined();
  let trainCount = 0;
  let firstTrain = -1;
  let metroOther = 0;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const ch = metro.motion!.channel[i];
    if (ch === MOTION_CHANNEL.train) {
      trainCount++;
      if (firstTrain === -1) firstTrain = i;
    } else if (ch !== MOTION_CHANNEL.static) metroOther++;
  }
  expect(trainCount).toBeGreaterThanOrEqual(120);
  expect(metroOther).toBe(0);
  // The train sits contiguously at the buffer tail, so the canvas updates one range.
  expect(firstTrain + trainCount).toBe(PARTICLE_COUNT);

  // The hourglass turns over as a whole: every particle moves, from a stored rest pose.
  const salaread = generateSpecimenBuffer("salaread");
  expect(salaread.motion!.rest).toHaveLength(PARTICLE_COUNT * 3);
  const counts = new Map<number, number>();
  for (const ch of salaread.motion!.channel) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  expect(counts.get(MOTION_CHANNEL.static) ?? 0).toBe(0);
  expect(counts.get(MOTION_CHANNEL.glass)).toBeGreaterThan(1000);
  expect(counts.get(MOTION_CHANNEL.grainsA)).toBeGreaterThan(400);
  expect(counts.get(MOTION_CHANNEL.grainsB)).toBeGreaterThan(400);
  expect(counts.get(MOTION_CHANNEL.sand)).toBeGreaterThanOrEqual(120);
  expect(counts.get(MOTION_CHANNEL.train) ?? 0).toBe(0);

  // Every object on the website's table lifts in turn; the table itself stays put.
  const website = generateSpecimenBuffer("website").motion!;
  const lifting = website.channel.filter((ch) => ch === MOTION_CHANNEL.lift).length;
  expect(lifting).toBeGreaterThan(1500);
  expect(lifting + website.channel.filter((ch) => ch === MOTION_CHANNEL.static).length).toBe(PARTICLE_COUNT);

  for (const staticId of ["new-future-project"]) {
    const spec = generateSpecimenBuffer(staticId);
    if (spec.motion) {
      expect(spec.motion.channel.every((ch) => ch === MOTION_CHANNEL.static)).toBe(true);
    } else {
      expect(spec.motion).toBeUndefined();
    }
  }
});

/** Every moving particle of a specimen, posed at `timeSec`. */
function poseAt(id: string, timeSec: number, spec = generateSpecimenBuffer(id)): Float32Array {
  const motion = spec.motion!;
  const out = new Float32Array(spec.positions);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const ch = motion.channel[i] as MotionChannel;
    if (ch !== MOTION_CHANNEL.static) evaluateMotionPoint(ch, motion.offset[i], timeSec, out, i * 3, motion.rest);
  }
  return out;
}

test("moving parts stay finite and in bounds, really move, and match their stored pose at t = 0", () => {
  const out = new Float32Array(9);
  out.fill(-99);
  const channels: MotionChannel[] = [
    MOTION_CHANNEL.train,
    MOTION_CHANNEL.sand,
    MOTION_CHANNEL.glass,
    MOTION_CHANNEL.grainsA,
    MOTION_CHANNEL.grainsB,
  ];
  // Without a rest pose every channel still writes only its own three slots.
  for (const ch of channels) {
    for (const t of [0, 0.5, 2.5, 5, 10, 23.7, 60]) {
      evaluateMotionPoint(ch, 0.4, t, out, 3);
      expect(out.slice(3, 6).every((v) => Number.isFinite(v) && Math.abs(v) <= 2.2), `ch=${ch} t=${t}`).toBe(true);
      expect([out[0], out[6]]).toEqual([-99, -99]);
    }
  }

  for (const id of ["versus", "metro", "salaread", "website"] as const) {
    const spec = generateSpecimenBuffer(id);
    const rest = poseAt(id, 0);
    let maxDiff = 0;
    for (let i = 0; i < rest.length; i++) maxDiff = Math.max(maxDiff, Math.abs(rest[i] - spec.positions[i]));
    expect(maxDiff, id).toBeLessThan(1e-5);

    for (const t of [1, 3.3, 7.9, 23.7, 60]) {
      const pose = poseAt(id, t);
      expect(pose.every((v) => Number.isFinite(v) && Math.abs(v) <= 2.2), `${id} t=${t}`).toBe(true);
    }

    // Each moving channel visibly moves within its first eight seconds.
    const seen = new Set<number>();
    const later = [1.8, 2.4, 3.2, 4.5, 8];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ch = spec.motion!.channel[i];
      if (ch === MOTION_CHANNEL.static || seen.has(ch)) continue;
      seen.add(ch);
      const moved = Math.max(
        ...later.map((t) => {
          const p = poseAt(id, t);
          return Math.hypot(p[i * 3] - rest[i * 3], p[i * 3 + 1] - rest[i * 3 + 1], p[i * 3 + 2] - rest[i * 3 + 2]);
        }),
      );
      expect(moved, `${id} channel ${ch}`).toBeGreaterThan(0.05);
    }
  }
});

test("the hourglass turns over on payday, about halfway through its turn on stage", () => {
  const spec = generateSpecimenBuffer("salaread");
  const i = spec.motion!.channel.indexOf(MOTION_CHANNEL.glass);
  const neckY = 0.05 * 1.08;
  const rest = poseAt("salaread", 0);
  // Payday's turn ends 3.7s into the specimen's motion, which starts after the 1.7s morph.
  const turned = poseAt("salaread", 3.75);
  expect(turned[i * 3]).toBeCloseTo(-rest[i * 3], 4);
  expect(turned[i * 3 + 1]).toBeCloseTo(2 * neckY - rest[i * 3 + 1], 4);
  expect(turned[i * 3 + 2]).toBeCloseTo(rest[i * 3 + 2], 4);

  const payday = spec.notes!.find((note) => note.id === "payday")!;
  expect(payday.showsAt!(0)).toBe(0);
  expect(payday.showsAt!(3.2)).toBeGreaterThan(0.5);
  expect(payday.showsAt!(5)).toBe(0);
});

test("no hourglass particle jumps, across two paydays", () => {
  const spec = generateSpecimenBuffer("salaread");
  let previous = poseAt("salaread", 0, spec);
  let worst = 0;
  // Stepped finely, so the turn's fastest sweep (~0.014 a step) stays well under a jump.
  for (let step = 1; step <= 600 * 15; step++) {
    const pose = poseAt("salaread", step / 600, spec);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // The falling stream recycles its grains at the neck by design.
      if (spec.motion!.channel[i] === MOTION_CHANNEL.sand) continue;
      const d = Math.hypot(
        pose[i * 3] - previous[i * 3],
        pose[i * 3 + 1] - previous[i * 3 + 1],
        pose[i * 3 + 2] - previous[i * 3 + 2],
      );
      if (d > worst) worst = d;
    }
    previous = pose;
  }
  expect(worst).toBeLessThan(0.03);
});

test("the rally crosses the net both ways, cork first", () => {
  const spec = generateSpecimenBuffer("versus");
  const cork = spec.motion!.channel.indexOf(MOTION_CHANNEL.shuttle);
  const crown = spec.motion!.channel.lastIndexOf(MOTION_CHANNEL.shuttle);
  const sides = new Set<number>();
  for (let step = 0; step <= 70; step++) {
    const t = step / 10;
    const now = poseAt("versus", t, spec);
    const soon = poseAt("versus", t + 0.02, spec);
    sides.add(Math.sign(now[cork * 3]));
    // Away from the hits, where it turns over, the crown trails the cork.
    const heading = [0, 1, 2].map((k) => soon[cork * 3 + k] - now[cork * 3 + k]);
    const back = [0, 1, 2].map((k) => now[crown * 3 + k] - now[cork * 3 + k]);
    const along = heading.reduce((sum, v, k) => sum + v * back[k], 0);
    // The loop is 3.35s from 0.62s in: a hit at 0 (the clear) and at 2.1 (the drive).
    const loop = (t + 0.62) % 3.35;
    const turning = loop < 0.35 || (loop >= 2.1 && loop < 2.45) || loop > 3.3;
    if (!turning) expect(along, `t=${t}`).toBeLessThan(0);
  }
  expect(sides).toEqual(new Set([-1, 1]));
});

test("the website's table lays out the table list, rows from the back", async () => {
  const { tablePlacement } = await import("../src/components/worktable/table-layout");
  const notes = generateSpecimenBuffer("website").notes!;
  // One note per object on the table, in table order, then the table itself.
  expect(notes.map((note) => note.id)).toEqual([...tablePlacement.map((entry) => entry.key), "table"]);
  expect(notes[0].name).toBe("01 Versus, 7 of 12 columns");
  // Later rows sit nearer the front of the tilted top: lower and closer to the viewer.
  const byRow = (row: number) => notes[tablePlacement.findIndex((entry) => entry.row === row)].anchor;
  expect(byRow(1)[1]).toBeLessThan(byRow(0)[1]);
  expect(byRow(1)[2]).toBeGreaterThan(byRow(0)[2]);
});

test("the rally, hourglass, KLCC and table name their parts for the reveal window", () => {
  for (const id of ["versus", "salaread", "metro", "website"]) {
    const notes = generateSpecimenBuffer(id).notes ?? [];
    expect(notes.length, id).toBeGreaterThanOrEqual(4);
    for (const note of notes) {
      expect(note.name.length).toBeGreaterThan(3);
      expect(note.anchor.every((v) => Number.isFinite(v) && Math.abs(v) <= 2.2)).toBe(true);
    }
  }
  expect(generateSpecimenBuffer("salaread").notes!.map((note) => note.name)).toEqual([
    "future: left to spend",
    "the cash floor",
    "present: safe to spend today",
    "past: spent",
    "payday",
  ]);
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

test("only Versus carries teardown pieces", () => {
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
  const { positions, teardown } = generateSpecimenBuffer("versus");
  // Offsets carry each particle from the rally to the large shuttle, taken apart.
  const closed = buildTeardownShuttle().positions;
  const axis = await shuttleAxis();
  const offset = (i: number) =>
    [0, 1, 2].map((k) => positions[i * 3 + k] + teardown!.apartOffsets[i * 3 + k] - closed[i * 3 + k]);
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
