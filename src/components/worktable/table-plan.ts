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
