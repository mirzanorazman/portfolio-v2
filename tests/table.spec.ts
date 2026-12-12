import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  fragments,
  photos,
  projects,
  table,
  type PhotoStudy,
  type Project,
  type TableFragment,
  type TableItem,
} from "../src/content/workshop";
import {
  phoneLay,
  phonePlanSlots,
  placeTable,
  planSlots,
  projectTableNumbers,
  shelfProjects,
  tableRange,
} from "../src/components/worktable/table-plan";
import { planBoxes } from "../src/components/xray/teardown";
import { Worktable } from "../src/components/worktable/worktable";

// A sixth thing on the bench, added the way Mirza would: one project entry,
// and (when it should be on the table) one line in the table list.
const lego: Project = {
  id: "lego-station",
  title: "Train station build",
  label: "A LEGO station, built over a long weekend",
  tag: "LEGO",
  state: "experiment",
  status: "Half built",
  footnote: "Bags 1–4 of 9",
  summary: "Fixture project for tests.",
  makingNote: "Fixture project for tests.",
};
const bench = [...projects, lego];
const withLego: TableItem[] = [...table.slice(0, -1), { kind: "project", id: lego.id, width: "full" }, table.at(-1)!];

const render = (
  items: readonly TableItem[],
  list: readonly Project[],
  extra?: { photos?: readonly PhotoStudy[]; fragments?: readonly TableFragment[] },
) =>
  renderToStaticMarkup(
    createElement(Worktable, {
      projects: list,
      table: items,
      photos: extra?.photos,
      fragments: extra?.fragments,
    }),
  );

test("today's table reproduces the hand-drawn 7+5 / 4+5+3 composition", () => {
  const placed = placeTable(table);
  expect(placed.map((entry) => [entry.key, entry.number, entry.row, entry.column, entry.span])).toEqual([
    ["versus", "01", 0, 0, 7],
    ["photo:annapurna", "02", 0, 7, 5],
    ["salaread", "03", 1, 0, 4],
    ["metro", "04", 1, 4, 5],
    ["website", "05", 1, 9, 3],
    ["note:table-rule", "06", 2, 0, 12],
  ]);
  expect(tableRange(placed)).toBe("[ 01 — 06 ]");
  expect(shelfProjects(projects, table)).toEqual([]);
  const html = render(table, projects);
  expect(html).toContain('data-assemble="note:table-rule"');
});

test("a sixth thing laid on the table is numbered, drawn in the plan and the teardown", () => {
  const placed = placeTable(withLego);
  expect(placed.find((entry) => entry.key === lego.id)).toMatchObject({ number: "06", row: 2, span: 12 });
  expect(placed.at(-1)).toMatchObject({ key: "note:table-rule", number: "07" });
  expect(tableRange(placed)).toBe("[ 01 — 07 ]");

  const slots = planSlots(placed);
  expect(slots.map((slot) => slot.key)).toEqual(["versus", "photo:annapurna", "salaread", "metro", "website", lego.id]);
  // Three rows still fit inside the same drawing area.
  for (const slot of slots) {
    expect(slot.y).toBeGreaterThanOrEqual(106);
    expect(slot.y + slot.height).toBeLessThanOrEqual(246.01);
  }
  const boxes = planBoxes({ width: 1280, height: 800 }, slots);
  expect(boxes.map((box) => box.number)).toEqual(["01", "02", "03", "04", "05", "06"]);

  const html = render(withLego, bench);
  expect(html).toContain(`data-assemble="${lego.id}"`);
  expect(html).toContain("Half built");
  expect(html).toContain("Bags 1–4 of 9");
  expect(html).not.toContain("06 / LEGO");
  expect(html).toContain("About Train station build");
  expect(html).toContain("No screens yet");
  expect(html).not.toContain("Also on the bench.");
});

test("a project left off the table sits on the shelf, numbered after it", () => {
  const shelved: Project = { ...lego, state: "shelved" };
  const list = [...projects, shelved];
  expect(shelfProjects(list, table)).toEqual([shelved]);
  expect(planSlots(placeTable(table))).toHaveLength(5);

  const html = render(table, list);
  expect(html).toContain("Also on the bench.");
  expect(html).toMatch(/class="bench-shelf"[\s\S]*data-state="shelved"/);
  expect(html).toContain("Half built");
  expect(html).not.toContain("07 / LEGO");
  expect(html).toContain("About Train station build");
});

test("a table entry for a project that doesn't exist is skipped, not rendered broken", () => {
  const items: TableItem[] = [{ kind: "project", id: "missing", width: "wide" }, ...table];
  expect(placeTable(items, new Set(projects.map((project) => project.id)))[0].key).toBe("versus");
  expect(render(items, projects)).not.toContain('data-assemble="missing"');
});

test("multiple keyed photos and notes render distinctly and missing photo/note ids are dropped", () => {
  const secondPhoto: PhotoStudy = {
    id: "cameron-highlands",
    tag: "Camera roll",
    src: "/images/annapurna-trail.jpg",
    alt: "Morning mist rolling across tea terraces in Cameron Highlands.",
    frameLabel: "Cameron",
    specLabel: "GR IIIx · 40mm",
    title: "Cameron Highlands mist",
    caption: "Early haze before the road wakes up.",
    isPlaceholder: false,
    disclosure: "",
  };
  const secondFragment: TableFragment = {
    id: "second-note",
    quote: "Keep the bench honest: show rough prototypes alongside finished builds.",
    noteSubtitle: "Bench note",
  };
  const extendedTable: TableItem[] = [
    ...table,
    { kind: "photo", id: secondPhoto.id, width: "print" },
    { kind: "note", id: secondFragment.id, width: "full" },
    { kind: "photo", id: "missing-photo", width: "print" },
    { kind: "note", id: "missing-note", width: "full" },
  ];
  const allPhotos = [...photos, secondPhoto];
  const allFragments = [...fragments, secondFragment];

  const placed = placeTable(extendedTable, {
    projects: new Set(projects.map((project) => project.id)),
    photos: new Set(allPhotos.map((photo) => photo.id)),
    fragments: new Set(allFragments.map((fragment) => fragment.id)),
  });
  expect(placed.map((entry) => [entry.key, entry.number])).toEqual([
    ["versus", "01"],
    ["photo:annapurna", "02"],
    ["salaread", "03"],
    ["metro", "04"],
    ["website", "05"],
    ["note:table-rule", "06"],
    ["photo:cameron-highlands", "07"],
    ["note:second-note", "08"],
  ]);

  const html = render(extendedTable, projects, { photos: allPhotos, fragments: allFragments });
  expect(html).toContain('data-assemble="photo:annapurna"');
  expect(html).toContain('data-assemble="photo:cameron-highlands"');
  expect(html).not.toContain("02 / Camera roll");
  expect(html).not.toContain("07 / Camera roll");
  expect(html).toContain(secondPhoto.title);
  expect(html).toContain('data-assemble="note:table-rule"');
  expect(html).toContain('data-assemble="note:second-note"');
  expect(html).toContain(secondFragment.quote);
  expect(html).toContain(secondFragment.noteSubtitle);
  expect(html).not.toContain('data-assemble="photo:missing-photo"');
  expect(html).not.toContain('data-assemble="note:missing-note"');
});

test("projectTableNumbers aligns table numbers and assigns subsequent numbers to shelf projects", () => {
  const shelved: Project = { ...lego, state: "shelved" };
  const numbers = projectTableNumbers([...projects, shelved], table, {
    photos: new Set(photos.map((photo) => photo.id)),
    fragments: new Set(fragments.map((fragment) => fragment.id)),
  });

  expect(numbers.get("versus")).toBe("01");
  expect(numbers.get("salaread")).toBe("03");
  expect(numbers.get("metro")).toBe("04");
  expect(numbers.get("website")).toBe("05");
  expect(numbers.get(shelved.id)).toBe("07");
});

test("phone lay alternates the bench and lays the photo and the last sheet over their neighbours", () => {
  const lay = phoneLay(placeTable(table));
  expect(lay.map(({ key, side, width, tilt, overlap, reserveBelow, raised }) => [key, side, width, tilt, overlap, reserveBelow, raised])).toEqual([
    ["versus", "full", 1, 0, 0, 22, false],
    ["photo:annapurna", "right", 0.74, 2.4, 16, 0, true],
    ["salaread", "left", 0.65, 0, 0, 0, false],
    ["metro", "right", 0.88, 0, 0, 64, false],
    ["website", "left", 0.59, -2.4, 58, 0, true],
    ["note:table-rule", "full", 1, 0, 0, 0, false],
  ]);
});

test("a new full-width project takes its turn on the phone bench and the last sheet is still laid last", () => {
  const lay = phoneLay(placeTable(withLego, new Set(bench.map((p) => p.id))));
  const byKey = Object.fromEntries(lay.map((entry) => [entry.key, entry]));
  expect(byKey["lego-station"]).toMatchObject({ side: "full", width: 1, tilt: -2.4, overlap: 58, raised: true });
  expect(byKey.website).toMatchObject({ tilt: 0, overlap: 0, reserveBelow: 64 });
});

test("a new object lays itself on the phone bench and the website map with no layout code", () => {
  const html = render(withLego, bench);
  const tile = html.match(/<[^>]*data-assemble="lego-station"[^>]*>/)?.[0] ?? "";
  expect(tile).toContain('data-phone-side="full"');
  expect(tile).toContain("--phone-overlap:58px");
  expect(tile).toContain("--phone-tilt:-2.4deg");
  expect(tile).toContain("data-phone-raised");
  const cell = html.match(/<[^>]*data-wire-key="lego-station"[^>]*>/)?.[0] ?? "";
  expect(cell).toMatch(/--phone-y:[\d.]+%/);
  expect(cell).toMatch(/--phone-x:[\d.]+%/);
});

test("the phone plan stacks drawn objects and tucks overlapping ones", () => {
  const { slots, height } = phonePlanSlots(placeTable(table), { width: 100, rowHeight: 20, gap: 4 });
  expect(slots.map(({ key, x, y, width, height: h, tilt }) => [key, x, y, width, h, tilt])).toEqual([
    ["versus", 0, 0, 100, 20, 0],
    ["photo:annapurna", 26, 18, 74, 20, 2.4],
    ["salaread", 0, 42, 65, 20, 0],
    ["metro", 12, 66, 88, 20, 0],
    ["website", 0, 84, 59, 20, -2.4],
  ]);
  expect(height).toBe(104);
});
