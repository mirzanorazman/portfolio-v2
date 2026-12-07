import { expect, test } from "@playwright/test";
import {
  TEARDOWN_TIMING,
  interruptsOnResize,
  planBoxes,
  teardownPose,
  tracedRect,
} from "../src/components/xray/teardown";

test("the beats add up to the approved 5.7 seconds", () => {
  const t = TEARDOWN_TIMING;
  expect(t.coverMs + t.drawMs + t.separateMs + t.holdMs + t.closeMs + t.arriveMs).toBe(5700);
});

test("box 01 opens, the pieces hold apart, then close as the trail appears", () => {
  expect(teardownPose(0)).toEqual({ gather: 0, apart: 1, trail: 0 });
  expect(teardownPose(600).gather).toBe(0); // box 01 is still travelling
  expect(teardownPose(1500)).toEqual({ gather: 1, apart: 1, trail: 0 });
  expect(teardownPose(2900)).toEqual({ gather: 1, apart: 1, trail: 0 });
  expect(teardownPose(3400).apart).toBeGreaterThan(0);
  expect(teardownPose(3400).apart).toBeLessThan(1);
  expect(teardownPose(3900)).toEqual({ gather: 1, apart: 0, trail: 1 });
});

test("the plan is laid out like the Editorial drawing and fits a 320px screen", () => {
  const wide = planBoxes({ width: 1280, height: 800 });
  expect(wide.map((box) => box.number)).toEqual(["01", "02", "03", "04", "05"]);
  expect(wide.map((box) => box.accent)).toEqual([true, false, false, false, false]);
  expect(wide[0]).toMatchObject({ x: 474.5, y: 331.5, width: 199, height: 68 });
  for (const box of planBoxes({ width: 320, height: 740 })) {
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
});

test("a card is traced only when at least half of it is on screen", () => {
  const view = { width: 1280, height: 800 };
  const card = { x: 100, y: 600, width: 400, height: 300 };
  expect(tracedRect(card, view)).toEqual(card); // two thirds visible
  expect(tracedRect({ ...card, y: 700 }, view)).toBeNull(); // one third
  expect(tracedRect(null, view)).toBeNull();
});

test("only a real window resize interrupts", () => {
  const start = { width: 390, height: 750 };
  expect(interruptsOnResize(start, { width: 390, height: 830 })).toBe(false);
  expect(interruptsOnResize(start, { width: 389, height: 750 })).toBe(true);
  expect(interruptsOnResize(start, { width: 390, height: 500 })).toBe(true);
});
