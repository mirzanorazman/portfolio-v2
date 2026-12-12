/**
 * Where things sit on the table, worked out from the ordered `table` list.
 * The grid, the entrance drawing, the X-Ray teardown and the wireframe tile all
 * read this, so adding an object to the list is the only edit a new piece needs.
 *
 * No React and no DOM: this ships with the first page load and runs in tests.
 */
import type { ObjectWidth, Project, TableItem } from "@/content/workshop";

export const TABLE_COLUMNS = 12;

export const WIDTH_SPAN: Record<ObjectWidth, number> = {
  full: 12,
  wide: 7,
  print: 5,
  medium: 5,
  narrow: 4,
  slim: 3,
};

export type PlacedItem = {
  item: TableItem;
  /** Unique `data-assemble` key: project id, "photo:<id>" or "note:<id>". */
  key: string;
  /** Two-digit table number, "01", "02"… */
  number: string;
  span: number;
  row: number;
  /** First column, counted from 0. */
  column: number;
};

export type KnownTableIds = {
  projects?: ReadonlySet<string>;
  photos?: ReadonlySet<string>;
  fragments?: ReadonlySet<string>;
};

export function assembleKey(item: TableItem): string {
  if (item.kind === "project") return item.id;
  return `${item.kind}:${item.id}`;
}

export function tableNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

function isKnown(item: TableItem, known?: ReadonlySet<string> | KnownTableIds): boolean {
  if (!known) return true;
  if (known instanceof Set || typeof (known as ReadonlySet<string>).has === "function") {
    const projectIds = known as ReadonlySet<string>;
    return item.kind !== "project" || projectIds.has(item.id);
  }
  const sets = known as KnownTableIds;
  if (item.kind === "project") return !sets.projects || sets.projects.has(item.id);
  if (item.kind === "photo") return !sets.photos || sets.photos.has(item.id);
  return !sets.fragments || sets.fragments.has(item.id);
}

/**
 * Places items left to right, wrapping when the next one doesn't fit, the same
 * way the CSS grid flows them. Entries missing from `known` are dropped.
 */
export function placeTable(
  items: readonly TableItem[],
  known?: ReadonlySet<string> | KnownTableIds,
): PlacedItem[] {
  const placed: PlacedItem[] = [];
  let row = 0;
  let column = 0;
  for (const item of items) {
    if (!isKnown(item, known)) continue;
    const span = WIDTH_SPAN[item.width];
    if (column > 0 && column + span > TABLE_COLUMNS) {
      row += 1;
      column = 0;
    }
    placed.push({ item, key: assembleKey(item), number: tableNumber(placed.length), span, row, column });
    column += span;
    if (column >= TABLE_COLUMNS) {
      row += 1;
      column = 0;
    }
  }
  return placed;
}

/** The section's index label, e.g. "[ 01 — 06 ]". */
export function tableRange(placed: readonly PlacedItem[]): string {
  if (placed.length === 0) return "";
  if (placed.length === 1) return `[ ${placed[0].number} ]`;
  return `[ ${placed[0].number} — ${placed[placed.length - 1].number} ]`;
}

/** Projects that are on the bench but not laid on the table. */
export function shelfProjects(projects: readonly Project[], items: readonly TableItem[]): Project[] {
  const onTable = new Set(items.flatMap((item) => (item.kind === "project" ? [item.id] : [])));
  return projects.filter((project) => !onTable.has(project.id));
}

/**
 * Maps every project id to the two-digit number it wears on the table (or on
 * the bench shelf after it), so Editorial and X-Ray never disagree on numbers.
 */
export function projectTableNumbers(
  projects: readonly Project[],
  items: readonly TableItem[],
  known?: KnownTableIds,
): Map<string, string> {
  const knownSets: KnownTableIds = {
    projects: new Set(projects.map((project) => project.id)),
    ...known,
  };
  const placed = placeTable(items, knownSets);
  const numbers = new Map<string, string>();
  for (const cell of placed) {
    if (cell.item.kind === "project") {
      numbers.set(cell.item.id, cell.number);
    }
  }
  const shelf = shelfProjects(projects, items);
  shelf.forEach((project, index) => {
    numbers.set(project.id, tableNumber(placed.length + index));
  });
  return numbers;
}

// --- The drawn plan ----------------------------------------------------------

/** The plan's drawing area inside the entrance sketch (viewBox 560×360). */
export const PLAN_AREA = {
  left: 107,
  right: 438,
  top: 106,
  bottom: 246,
  columnGap: 13,
  rowGap: 15,
  /** The lead row is drawn a little taller than the rows after it. */
  leadRowWeight: 1.2,
  centreX: 272.5,
  centreY: 174.5,
} as const;

/** A printed photo lies slightly askew on the table, and in the plan. */
const PRINT_TILT = -3.5;

export type PlanTone = "accent" | "plain" | "muted";

export type PlanSlot = {
  /** The object's `data-assemble` value. */
  key: string;
  number: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tilt: number;
  tone: PlanTone;
};

/** The objects a plan draws a box for: everything but loose notes. */
export function planItems<T extends PlacedItem>(placed: readonly T[]): T[] {
  return placed.filter((entry) => entry.item.kind !== "note");
}

/** Boxes for the drawn plan, in the plan's own units. */
export function planSlots(placed: readonly PlacedItem[]): PlanSlot[] {
  const drawn = planItems(placed);
  if (drawn.length === 0) return [];

  const rows = [...new Set(drawn.map((entry) => entry.row))].sort((a, b) => a - b);
  const weights = rows.map((_, index) => (index === 0 ? PLAN_AREA.leadRowWeight : 1));
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const rowSpace = PLAN_AREA.bottom - PLAN_AREA.top - PLAN_AREA.rowGap * (rows.length - 1);
  const rowTop = new Map<number, { y: number; height: number }>();
  let y: number = PLAN_AREA.top;
  rows.forEach((row, index) => {
    const height = (rowSpace * weights[index]) / totalWeight;
    rowTop.set(row, { y, height });
    y += height + PLAN_AREA.rowGap;
  });

  const width = PLAN_AREA.right - PLAN_AREA.left;
  const column = (width - PLAN_AREA.columnGap * (TABLE_COLUMNS - 1)) / TABLE_COLUMNS;
  const pitch = column + PLAN_AREA.columnGap;

  return drawn.map((entry, index) => {
    const band = rowTop.get(entry.row)!;
    return {
      key: entry.key,
      number: entry.number,
      x: PLAN_AREA.left + entry.column * pitch,
      y: band.y,
      width: entry.span * column + (entry.span - 1) * PLAN_AREA.columnGap,
      height: band.height,
      tilt: entry.item.kind === "photo" ? PRINT_TILT : 0,
      tone: index === 0 ? "accent" : index % 2 === 0 ? "muted" : "plain",
    };
  });
}

/** A plan box as an SVG path, tilted about its own centre. */
export function planBoxPath(slot: Pick<PlanSlot, "x" | "y" | "width" | "height" | "tilt">): string {
  const cx = slot.x + slot.width / 2;
  const cy = slot.y + slot.height / 2;
  const angle = (slot.tilt * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const corners: Array<[number, number]> = [
    [slot.x, slot.y],
    [slot.x + slot.width, slot.y],
    [slot.x + slot.width, slot.y + slot.height],
    [slot.x, slot.y + slot.height],
  ];
  const points = corners.map(([px, py]) => {
    const dx = px - cx;
    const dy = py - cy;
    return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos].map((value) => Math.round(value * 10) / 10);
  });
  return `M${points.map(([px, py]) => `${px} ${py}`).join("L")}Z`;
}

// --- The phone bench ---------------------------------------------------------

export type PhoneSide = "full" | "left" | "right";

export type PhoneLay = {
  /** The item's `data-assemble` key. */
  key: string;
  side: PhoneSide;
  /** Fraction of the table's width, 0–1. */
  width: number;
  /** Degrees. */
  tilt: number;
  /** Pixels pulled up over the previous object. */
  overlap: number;
  /** Pixels of bottom padding kept clear for the next object to overlap. */
  reserveBelow: number;
  /** Sits above the previous object. */
  raised: boolean;
};

/** How much of the table's width a project of each span takes on a phone. */
const PHONE_WIDTH_BY_SPAN: ReadonlyArray<readonly [span: number, width: number]> = [
  [12, 1],
  [7, 1],
  [5, 0.88],
  [4, 0.65],
  [3, 0.59],
];
const PHONE_PHOTO_WIDTH = 0.74;
const PHONE_TILT = 2.4;
const PHONE_PHOTO_OVERLAP = 16;
const PHONE_LAST_SHEET_OVERLAP = 58;
const PHONE_OVERLAP_MARGIN = 6;

function phoneWidth(entry: PlacedItem): number {
  if (entry.item.kind === "photo") return PHONE_PHOTO_WIDTH;
  // A span missing from the table takes the nearest listed one.
  let best = PHONE_WIDTH_BY_SPAN[0];
  for (const candidate of PHONE_WIDTH_BY_SPAN) {
    if (Math.abs(candidate[0] - entry.span) < Math.abs(best[0] - entry.span)) best = candidate;
  }
  return best[1];
}

/**
 * How each object sits on a phone, where the bench is one column: the first
 * drawn object runs full width, the rest alternate right and left, the photo
 * lies over the sheet above it and the last project sheet is laid over the one
 * before. Notes are full width and don't take a turn. One entry per placed item.
 */
export function phoneLay(placed: readonly PlacedItem[]): PhoneLay[] {
  const drawn = planItems(placed);
  const last = drawn.at(-1);
  const lay = new Map<string, Omit<PhoneLay, "reserveBelow">>();
  let turn = 0;
  for (const entry of drawn) {
    const first = entry === drawn[0];
    const width = phoneWidth(entry);
    const isLastProject = entry === last && entry.item.kind === "project";
    const overlap = entry.item.kind === "photo" ? PHONE_PHOTO_OVERLAP : isLastProject ? PHONE_LAST_SHEET_OVERLAP : 0;
    let side: PhoneSide = "full";
    if (!first) {
      // A full-width object still takes its turn, it just fills the row.
      side = width === 1 ? "full" : turn % 2 === 0 ? "right" : "left";
      turn += 1;
    }
    lay.set(entry.key, {
      key: entry.key,
      side,
      width,
      tilt: entry.item.kind === "photo" ? PHONE_TILT : isLastProject ? -PHONE_TILT : 0,
      overlap,
      raised: overlap > 0,
    });
  }
  return placed.map((entry) => {
    const own = lay.get(entry.key) ?? { key: entry.key, side: "full" as const, width: 1, tilt: 0, overlap: 0, raised: false };
    const position = drawn.indexOf(entry);
    const next = position >= 0 ? drawn[position + 1] : undefined;
    const nextOverlap = next ? lay.get(next.key)!.overlap : 0;
    return { ...own, reserveBelow: nextOverlap > 0 ? nextOverlap + PHONE_OVERLAP_MARGIN : 0 };
  });
}

export type PhoneSlot = {
  key: string;
  number: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tilt: number;
};

export type PhonePlanArea = { width: number; rowHeight: number; gap: number };

const round1 = (value: number) => Math.round(value * 10) / 10;

/** Boxes for the phone plan: drawn objects stacked, overlapping ones tucked up. */
export function phonePlanSlots(
  placed: readonly PlacedItem[],
  area: PhonePlanArea,
): { slots: PhoneSlot[]; height: number } {
  const drawn = planItems(placed);
  const lays = new Map(phoneLay(placed).map((entry) => [entry.key, entry]));
  let y = 0;
  const slots = drawn.map((entry, index) => {
    const lay = lays.get(entry.key)!;
    if (index > 0) y += area.rowHeight + area.gap - (lay.overlap > 0 ? area.rowHeight * 0.3 : 0);
    const width = area.width * lay.width;
    return {
      key: entry.key,
      number: entry.number,
      x: round1(lay.side === "right" ? area.width * (1 - lay.width) : 0),
      y: round1(y),
      width: round1(width),
      height: round1(area.rowHeight),
      tilt: lay.tilt,
    };
  });
  const lastSlot = slots.at(-1);
  return { slots, height: lastSlot ? round1(lastSlot.y + lastSlot.height) : 0 };
}
