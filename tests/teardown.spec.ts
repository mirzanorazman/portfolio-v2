import { expect, test, type Page } from "@playwright/test";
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
  expect(wide.map((box) => box.id)).toEqual(["versus", "photo:annapurna", "salaread", "metro", "website"]);
  expect(wide[0]).toMatchObject({ x: 474.5, y: 331.5 });
  expect(wide[0].width).toBeCloseTo(187.67, 1); // 7 of 12 columns
  expect(wide[0].height).toBeCloseTo(68.18, 1); // the lead row is drawn taller
  expect(wide[1].tilt).toBe(-3.5); // the print lies askew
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

// --- In the browser ---------------------------------------------------------

const enterMasthead = (page: Page) => page.getByRole("banner").getByRole("button", { name: "Enter X-Ray", exact: true });
const exitMasthead = (page: Page) => page.getByRole("banner").getByRole("button", { name: "Exit X-Ray", exact: true });
const enterFooter = (page: Page) => page.getByRole("contentinfo").getByRole("button", { name: "Enter X-Ray", exact: true });
const skipTeardown = (page: Page) => page.getByRole("button", { name: "Skip teardown", exact: true });
const stageHeading = (page: Page) => page.getByRole("heading", { name: "Mirza, underneath." });
const html = (page: Page) => page.locator("html");

type PhaseEntry = { phase: string | null; at: number };

async function recordPhases(page: Page) {
  await page.addInitScript(() => {
    const log: Array<{ phase: string | null; at: number }> = [];
    Object.assign(window, { teardownLog: log });
    new MutationObserver(() => {
      const phase = document.documentElement?.dataset.teardown ?? null;
      if (phase !== (log.at(-1)?.phase ?? null)) log.push({ phase, at: performance.now() });
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-teardown"] });
  });
}

const readPhases = (page: Page) =>
  page.evaluate(() => (window as unknown as { teardownLog: PhaseEntry[] }).teardownLog);

const phaseNames = async (page: Page) =>
  (await readPhases(page)).map((entry) => entry.phase).filter((phase) => phase !== "wait");

// Reads the log, so a short beat is never missed between two looks at the page.
const reach = (page: Page, phase: string) =>
  expect
    .poll(async () => (await readPhases(page)).some((entry) => entry.phase === phase), {
      timeout: 12_000,
      intervals: [50],
    })
    .toBe(true);

const ended = (page: Page) =>
  expect.poll(async () => (await readPhases(page)).at(-1)?.phase, { timeout: 12_000 }).toBeNull();

async function openEditorial(page: Page) {
  await page.goto("/");
  const skip = page.getByRole("button", { name: "Skip entrance", exact: true });
  if (await skip.isVisible()) await skip.click();
  await expect(skip).toBeHidden();
}

async function enterFromMasthead(page: Page) {
  await openEditorial(page);
  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
}

async function enterFromFooter(page: Page) {
  await openEditorial(page);
  await enterFooter(page).scrollIntoViewIfNeeded();
  await enterFooter(page).click();
}

// Returns the release; the canvas chunk is not delivered until it is called.
async function holdCanvasChunk(page: Page) {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    (url) => url.pathname.endsWith(".js"),
    async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      if (body.includes("xray-webgl-fallback")) await held;
      await route.fulfill({ response, body });
    },
  );
  return release;
}

// `allowed` WebGL contexts succeed before the browser starts refusing them.
async function refuseWebGL(page: Page, allowed: number) {
  await page.addInitScript((limit) => {
    const original = HTMLCanvasElement.prototype.getContext;
    let calls = 0;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ): RenderingContext | null {
      if (/webgl/.test(type) && ++calls > limit) return null;
      return original.apply(this, [type, ...args] as Parameters<typeof original>);
    } as typeof HTMLCanvasElement.prototype.getContext;
  }, allowed);
}

async function expectQuickEntry(page: Page) {
  const before = (await readPhases(page)).length;
  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await expect(html(page)).toHaveAttribute("data-mode", "xray");
  await expect(stageHeading(page)).toBeFocused();
  expect((await readPhases(page)).length).toBe(before);
}

test.describe("the first entry", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await recordPhases(page);
  });

  test("plays every beat and lands on the stage", async ({ page }) => {
    await enterFromMasthead(page);
    await ended(page);

    expect(await phaseNames(page)).toEqual(["cover", "draw", "separate", "hold", "close", "arrive", null]);
    const log = await readPhases(page);
    expect(log.at(-1)!.at - log[0].at).toBeGreaterThan(5500);
    await expect(stageHeading(page)).toBeFocused();
    await expect(page.getByTestId("xray-teardown")).toHaveCount(0);
    await expect(page.locator("#table canvas.xray-canvas")).toBeVisible();
  });

  test("is followed by the quick veil", async ({ page }) => {
    await enterFromMasthead(page);
    await skipTeardown(page).click();
    await ended(page);
    await exitMasthead(page).click();
    await expectQuickEntry(page);
  });

  test("is remembered when session storage is unavailable", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "sessionStorage", {
        configurable: true,
        get() {
          throw new DOMException("Storage is unavailable", "SecurityError");
        },
      });
    });
    await enterFromMasthead(page);
    await skipTeardown(page).click();
    await ended(page);
    await exitMasthead(page).click();
    await expectQuickEntry(page);
  });

  test("goes straight to the stage with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await enterFromMasthead(page);
    await expect(stageHeading(page)).toBeFocused();
    expect(await readPhases(page)).toEqual([]);
  });

  test("uses the veil and the fallback emblem without WebGL", async ({ page }) => {
    await refuseWebGL(page, 0);
    await enterFromMasthead(page);
    await expect(page.getByTestId("xray-webgl-fallback")).toBeVisible();
    await expect(stageHeading(page)).toBeFocused();
    expect(await readPhases(page)).toEqual([]);
  });

  test("goes straight to the stage when WebGL fails late", async ({ page }) => {
    await refuseWebGL(page, 1); // the support check succeeds, the canvas does not
    await enterFromMasthead(page);
    await ended(page);
    expect(await phaseNames(page)).not.toContain("hold");
    await expect(page.getByTestId("xray-webgl-fallback")).toBeVisible();
    await expect(stageHeading(page)).toBeFocused();
  });

  test("holds the plan for a slow canvas, then gives up on the stage", async ({ page }) => {
    const release = await holdCanvasChunk(page);
    await enterFromFooter(page);
    await reach(page, "wait");
    await ended(page);

    const log = await readPhases(page);
    expect(log.at(-1)!.at - log.find((entry) => entry.phase === "wait")!.at).toBeGreaterThan(3500);
    await expect(stageHeading(page)).toBeFocused();
    await expect(page.locator(".xray-canvas-layer").getByTestId("xray-emblem")).toBeVisible();
    release();
    await expect(page.locator("#table canvas.xray-canvas")).toBeVisible();
  });

  test("continues when the canvas arrives while the plan waits", async ({ page }) => {
    const release = await holdCanvasChunk(page);
    await enterFromFooter(page);
    await reach(page, "wait");
    release();
    await reach(page, "hold");
  });

  test("leaves only Skip reachable and keeps the cycle paused on arrival", async ({ page }) => {
    await enterFromMasthead(page);
    await expect(skipTeardown(page)).toBeFocused();
    await expect(page.locator(".workshop-shell")).toHaveAttribute("inert", "");

    await reach(page, "hold");
    await expect(page.locator(".xray-cycle-bar")).toHaveCSS("animation-play-state", "paused");
    await ended(page);
    await expect(page.locator(".workshop-shell")).not.toHaveAttribute("inert", "");
    await expect(page.locator(".xray-cycle-toggle")).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator(".xray-cycle-bar")).toHaveCSS("animation-play-state", "paused");
    await page.locator(".xray-cycle-toggle").click();
    await page.mouse.move(10, 10);
    await expect(page.locator(".xray-cycle-bar")).toHaveCSS("animation-play-state", "running");
  });
});

async function expectFinishedStage(page: Page) {
  await expect(html(page)).toHaveAttribute("data-mode", "xray");
  await expect(html(page)).not.toHaveAttribute("data-teardown", /.*/);
  await expect(page.getByTestId("xray-teardown")).toHaveCount(0);
  await expect(stageHeading(page)).toBeFocused();
}

// Skipped at once: well before the teardown would have ended by itself.
async function expectSkipped(page: Page) {
  await expectFinishedStage(page);
  expect(await phaseNames(page)).not.toContain("arrive");
}

test.describe("ways out", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await recordPhases(page);
  });

  for (const key of ["Escape", "Tab", "Enter", "Space", "ArrowDown", "PageDown"]) {
    test(`${key} jumps to the finished stage`, async ({ page }) => {
      await enterFromMasthead(page);
      await reach(page, "draw");
      await page.keyboard.press(key);
      await expectSkipped(page);
    });
  }

  test("a click anywhere jumps to the finished stage", async ({ page }) => {
    await enterFromMasthead(page);
    await reach(page, "draw");
    await page.mouse.click(200, 200);
    await expectSkipped(page);
  });

  test("a wheel scroll jumps to the finished stage", async ({ page }) => {
    await enterFromMasthead(page);
    await reach(page, "draw");
    await page.mouse.wheel(0, 300);
    await expectFinishedStage(page);
    expect(await phaseNames(page)).not.toContain("arrive");
  });

  test("a touch drag jumps to the finished stage", async ({ page }) => {
    await enterFromMasthead(page);
    await reach(page, "draw");
    await page.dispatchEvent("[data-testid='xray-teardown']", "touchmove");
    await expectSkipped(page);
  });

  test("a skip during the first 400ms still lands in X-Ray", async ({ page }) => {
    await enterFromMasthead(page);
    await page.keyboard.press("Escape");
    await expectSkipped(page);
    expect(await phaseNames(page)).toEqual(["cover", null]);
  });

  test("the skipping press never reaches a hidden control", async ({ page }) => {
    await enterFromMasthead(page);
    await reach(page, "hold");
    const toggle = (await page.locator(".xray-cycle-toggle").boundingBox())!;
    await page.mouse.click(toggle.x + toggle.width / 2, toggle.y + toggle.height / 2);
    await expectSkipped(page);
    await expect(page.locator(".xray-cycle-toggle")).toHaveAttribute("aria-pressed", "false");
  });

  for (const selector of [".xray-cycle-toggle", ".masthead-xray-exit", "[role='tab']:nth-child(2)"]) {
    test(`a double-click that skips never reaches ${selector}`, async ({ page }) => {
      await enterFromMasthead(page);
      await reach(page, "hold");
      const box = (await page.locator(selector).boundingBox())!;
      await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);

      await expectSkipped(page);
      await expect(page.locator(".xray-cycle-toggle")).toHaveAttribute("aria-pressed", "false");
      await expect(page.getByRole("tab", { selected: true })).toHaveAccessibleName("Versus");
    });
  }

  test("the next single click after a skip works as usual", async ({ page }) => {
    await enterFromMasthead(page);
    await reach(page, "hold");
    await page.mouse.click(200, 400);
    await expectSkipped(page);
    await page.locator(".xray-cycle-toggle").click();
    await expect(page.locator(".xray-cycle-toggle")).toHaveAttribute("aria-pressed", "true");
  });

  test("rapid repeated clicks still skip once the entry double-click is over", async ({ page }) => {
    await enterFromMasthead(page);
    await reach(page, "hold");
    await page.mouse.move(200, 400);
    await page.mouse.down({ clickCount: 3 }); // third click of a fast run
    await page.mouse.up({ clickCount: 3 });
    await expectSkipped(page);
  });

  test("hiding the tab ends it", async ({ page }) => {
    await enterFromMasthead(page);
    await reach(page, "draw");
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expectSkipped(page);
  });

  test("narrowing the window ends it", async ({ page }) => {
    await enterFromMasthead(page);
    await reach(page, "draw");
    await page.setViewportSize({ width: 1180, height: 800 });
    await expectSkipped(page);
  });

  test("turning on reduced motion ends it", async ({ page }) => {
    await enterFromMasthead(page);
    await reach(page, "draw");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expectSkipped(page);
  });

  test("a held Enter key does not skip what it started", async ({ page }) => {
    await openEditorial(page);
    await enterMasthead(page).focus();
    await page.keyboard.down("Enter");
    await expect(skipTeardown(page)).toBeFocused();
    await page.keyboard.down("Enter"); // auto-repeat
    await page.keyboard.up("Enter");
    await reach(page, "hold");
  });

  test("a double-click on the entry button does not skip", async ({ page }) => {
    await openEditorial(page);
    await page.locator(".masthead-note").hover();
    await enterMasthead(page).dblclick();
    await reach(page, "hold");
  });

  test("a small height change does not end it", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 750 });
    await enterFromFooter(page);
    await reach(page, "draw");
    await page.setViewportSize({ width: 390, height: 690 });
    await reach(page, "hold");
  });

  test("shortcuts and modifier keys do not skip", async ({ page }) => {
    await enterFromMasthead(page);
    await reach(page, "draw");
    for (const key of ["Shift", "Control+f", "Meta+l", "Alt+f"]) {
      await page.keyboard.press(key);
    }
    await reach(page, "hold");
  });

  test("jumping up from the footer does not count as a scroll", async ({ page }) => {
    await enterFromFooter(page);
    await reach(page, "hold");
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(10);
  });
});

type Uniforms = {
  current: Record<string, number>;
  snapshots: Record<string, Record<string, number>>;
  uploads: Array<{ name: string; value: unknown; phase: string }>;
};

// three.js uploads a uniform only when it changes, so keep each current value,
// and a copy of them all each time the teardown changes phase.
async function spyUniforms(page: Page) {
  await page.addInitScript(() => {
    const watched = ["uGather", "uApart", "uTrail", "uAmbientMix", "modelViewMatrix"];
    const current: Record<string, unknown> = {};
    const snapshots: Record<string, Record<string, unknown>> = {};
    const uploads: Array<{ name: string; value: unknown; phase: string }> = [];
    const names = new WeakMap<WebGLUniformLocation, string>();
    const record = (location: WebGLUniformLocation | null, value: unknown) => {
      const name = location ? names.get(location) : undefined;
      if (!name || !watched.includes(name)) return;
      current[name] = value;
      uploads.push({ name, value, phase: document.documentElement.dataset.teardown ?? "" });
    };

    const proto = WebGL2RenderingContext.prototype;
    const getUniformLocation = proto.getUniformLocation;
    proto.getUniformLocation = function (program, name) {
      const location = getUniformLocation.call(this, program, name);
      if (location) names.set(location, name);
      return location;
    };
    const uniform1f = proto.uniform1f;
    proto.uniform1f = function (location, value) {
      record(location, value);
      uniform1f.call(this, location, value);
    };
    const uniformMatrix4fv = proto.uniformMatrix4fv;
    proto.uniformMatrix4fv = function (location, transpose, value) {
      record(location, Array.from(value as Float32Array));
      uniformMatrix4fv.call(this, location, transpose, value);
    };

    new MutationObserver(() => {
      const phase = document.documentElement?.dataset.teardown;
      if (phase) snapshots[phase] = { ...current };
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-teardown"] });
    Object.assign(window, { uniformSpy: { current, snapshots, uploads } });
  });
}

const readUniforms = (page: Page) =>
  page.evaluate(() => (window as unknown as { uniformSpy: Uniforms }).uniformSpy);

const PIECE_NAMES = [
  "the cork", "a band of tape", "sixteen feathers", "two rows of stitching", "the crown",
];

test.describe("the shuttlecock", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await recordPhases(page);
    await spyUniforms(page);
  });

  test("opens apart, holds still, and closes into itself", async ({ page }) => {
    await enterFromMasthead(page);
    await ended(page);

    // "close" begins where "hold" ends.
    const { snapshots, uploads } = await readUniforms(page);
    expect(snapshots.close.uGather).toBe(1);
    expect(snapshots.close.uApart).toBeGreaterThan(0.95); // a late timer may catch the first frames of closing
    expect(snapshots.close.uTrail).toBeLessThan(0.05);
    expect(snapshots.close.uAmbientMix).toBe(0);
    // No orbit: the camera's heading (its right vector) never turns while the teardown plays.
    const headings = uploads
      .filter((u) => u.name === "modelViewMatrix" && u.phase !== "")
      .map((u) => u.value as number[])
      .map((m) => `${m[0].toFixed(4)} ${m[8].toFixed(4)}`);
    expect(new Set(headings).size).toBe(1);
    await expect
      .poll(async () => (await readUniforms(page)).current)
      .toMatchObject({ uGather: 1, uApart: 0, uTrail: 1 });
  });

  test("has its five pieces named around it", async ({ page }) => {
    await enterFromMasthead(page);
    await reach(page, "hold");

    const names = page.locator(".xray-teardown-name");
    await expect(names).toHaveText(PIECE_NAMES);
    await expect(names.first()).toHaveCSS("opacity", "1");
    await expect(page.locator(".xray-teardown-names")).toHaveAttribute("aria-hidden", "true");

    const canvas = (await page.locator(".xray-canvas-layer").boundingBox())!;
    const placed = await names.evaluateAll((items) =>
      items.map((item) => {
        const anchor = item.getBoundingClientRect();
        const text = item.querySelector("span")!.getBoundingClientRect();
        return { x: anchor.x, y: anchor.y, left: text.left, right: text.right };
      }),
    );
    for (const { x, y, left, right } of placed) {
      expect(x).toBeGreaterThan(canvas.x);
      expect(x).toBeLessThan(canvas.x + canvas.width);
      expect(y).toBeGreaterThan(canvas.y);
      expect(y).toBeLessThan(canvas.y + canvas.height);
      expect(left).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(1280);
    }
  });

  test("is left closed by a skip", async ({ page }) => {
    await enterFromMasthead(page);
    await reach(page, "hold");
    await page.keyboard.press("Escape");
    await expect
      .poll(async () => (await readUniforms(page)).current)
      .toMatchObject({ uGather: 1, uApart: 0, uTrail: 1 });
  });
});

const planBoxLocator = (page: Page) => page.getByTestId("teardown-box");

test.describe("the plan", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await recordPhases(page);
  });

  test("traces the cards in view from the header and draws the rest in place", async ({ page }) => {
    await enterFromMasthead(page);
    const boxes = planBoxLocator(page);
    await expect(boxes).toHaveCount(5);
    await expect(boxes.nth(0)).toHaveAttribute("data-traced", "true");
    await expect(boxes.nth(0)).toHaveAttribute("data-accent", "true");
    await expect(boxes.nth(1)).toHaveAttribute("data-traced", "true");
    await expect(boxes.nth(4)).toHaveAttribute("data-traced", "false");
    await expect(page.getByText("Taking it apart.")).toBeVisible();
    await expect(page.locator(".xray-teardown-drawing")).toHaveAttribute("aria-hidden", "true");
  });

  test("draws the boxes stroke by stroke", async ({ page }) => {
    await page.addInitScript(() => {
      const offsets: number[] = [];
      Object.assign(window, { strokeOffsets: offsets });
      const sample = () => {
        const box = document.querySelector("[data-testid='teardown-box']");
        if (box) offsets.push(parseFloat(getComputedStyle(box).strokeDashoffset));
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await enterFromFooter(page);
    await reach(page, "separate");
    const offsets = await page.evaluate(() => (window as unknown as { strokeOffsets: number[] }).strokeOffsets);
    expect(offsets.filter((offset) => offset > 0.1 && offset < 0.9).length).toBeGreaterThan(0);
    expect(offsets.at(-1)).toBe(0);
  });

  test("draws all five in place from the footer", async ({ page }) => {
    await enterFromFooter(page);
    await expect(planBoxLocator(page)).toHaveCount(5);
    await expect(page.locator("[data-testid='teardown-box'][data-traced='false']")).toHaveCount(5);
  });

  for (const viewport of [{ width: 390, height: 844 }, { width: 320, height: 740 }]) {
    test(`fits a ${viewport.width}px phone and lists the names under the shuttlecock`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await enterFromFooter(page);
      await expect(planBoxLocator(page)).toHaveCount(5);
      await reach(page, "hold");

      const names = page.locator(".xray-teardown-names");
      await expect(names).toHaveAttribute("data-layout", "list");
      await expect(names.locator("li")).toHaveCount(5);
      const canvas = (await page.locator(".xray-canvas-layer").boundingBox())!;
      const first = (await names.locator("li").first().boundingBox())!;
      expect(first.y).toBeGreaterThanOrEqual(canvas.y + canvas.height - 8);
      // No stage chrome shows through, including the divider under the canvas.
      await expect(page.locator(".xray-canvas-layer")).toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    });
  }

  test("keeps the page visible while it darkens and brings the stage in last", async ({ page }) => {
    await page.addInitScript(() => {
      const opacity: Record<string, string[]> = {};
      Object.assign(window, { opacityByPhase: opacity });
      new MutationObserver(() => {
        const phase = document.documentElement?.dataset.teardown;
        if (!phase) return;
        opacity[phase] = [".masthead", ".xray-stage-hud"].map((selector) => {
          const element = document.querySelector(selector);
          return element ? getComputedStyle(element).opacity : "absent";
        });
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-teardown"] });
    });
    await enterFromMasthead(page);
    await ended(page);

    const opacity = await page.evaluate(
      () => (window as unknown as { opacityByPhase: Record<string, string[]> }).opacityByPhase,
    );
    expect(opacity.cover[0]).toBe("1");
    expect(opacity.hold).toEqual(["0", "0"]);
    await expect(page.locator(".masthead")).toHaveCSS("opacity", "1");
    await expect(page.locator(".xray-stage-hud")).toHaveCSS("opacity", "1");
  });
});

test.describe("replaying the teardown", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
  });

  test("replays from X-Ray even after the teardown was already seen", async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("workshop:entrance-seen:v1", "true");
      window.sessionStorage.setItem("workshop:teardown-seen:v1", "true");
    });
    await recordPhases(page);
    await page.goto("/");
    await page.locator("#website-xray-button").click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
    await page.getByRole("tab", { name: "This website", exact: true }).click();
    await page.locator(".xray-notes-trigger").click();

    const dialog = page.locator("dialog.project-dialog[open]");
    const replayBtn = dialog.getByRole("button", { name: "Replay X-Ray teardown", exact: true });
    await expect(replayBtn).toBeVisible();
    await replayBtn.click();

    await ended(page);
    expect(await phaseNames(page)).toEqual(["cover", "draw", "separate", "hold", "close", "arrive", null]);
    await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
    await expect(stageHeading(page)).toBeFocused();
  });

  test("replays from X-Ray mode, resets to specimen 01, and lands back on the stage", async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("workshop:entrance-seen:v1", "true");
      window.sessionStorage.setItem("workshop:teardown-seen:v1", "true");
    });
    await recordPhases(page);
    await page.goto("/");

    // Enter X-Ray via the quick veil, switch to 05 This website, and open its Notes dialog.
    await page.locator(".masthead-note").hover();
    await enterMasthead(page).click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
    await page.getByRole("tab", { name: /This website/ }).click();
    await page.locator(".xray-notes-trigger").click();

    const dialog = page.locator("dialog.project-dialog[open]");
    const replayBtn = dialog.getByRole("button", { name: "Replay X-Ray teardown", exact: true });
    await expect(replayBtn).toBeVisible();
    await replayBtn.click();

    await reach(page, "hold");
    await expect(page.locator(".xray-teardown-name")).toHaveCount(5);
    await ended(page);

    expect(await phaseNames(page)).toEqual(["cover", "draw", "separate", "hold", "close", "arrive", null]);
    await expect(page.getByRole("tab", { name: /Versus/ })).toHaveAttribute("aria-selected", "true");
    await expect(stageHeading(page)).toBeFocused();
  });

  test("replays from the X-Ray footer alongside Exit X-Ray", async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("workshop:entrance-seen:v1", "true");
      window.sessionStorage.setItem("workshop:teardown-seen:v1", "true");
    });
    await recordPhases(page);
    await page.goto("/");

    await enterFooter(page).scrollIntoViewIfNeeded();
    await enterFooter(page).click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");

    const footer = page.getByRole("contentinfo");
    const replayBtn = footer.getByRole("button", { name: "Replay X-Ray teardown", exact: true });
    const exitBtn = footer.getByRole("button", { name: "Exit X-Ray", exact: true });
    await replayBtn.scrollIntoViewIfNeeded();
    await expect(replayBtn).toBeVisible();
    await expect(exitBtn).toBeVisible();

    await replayBtn.click();
    await reach(page, "hold");
    await expect(page.locator(".xray-teardown-name")).toHaveCount(5);
    await ended(page);

    expect(await phaseNames(page)).toEqual(["cover", "draw", "separate", "hold", "close", "arrive", null]);
    await expect(stageHeading(page)).toBeFocused();
  });

  test("skips the teardown animation on replay when reduced motion is enabled", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openEditorial(page);
    await page.locator("#website-xray-button").click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
    await page.getByRole("contentinfo").getByRole("button", { name: "Replay X-Ray teardown", exact: true }).click();

    await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
    await expect(page.getByTestId("xray-teardown")).toHaveCount(0);
    await expect(stageHeading(page)).toBeFocused();
  });
});
