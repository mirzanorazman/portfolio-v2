import { expect, test, type Page } from "@playwright/test";
import { MOTION_PROFILE } from "../src/components/xray/motion-profile";
import { projectById, projects, type ProjectId } from "../src/content/workshop";
import { enterFooter, markTeardownSeen, settleInitialEntrance, skipEntrance, veil } from "./helpers";

const enterMasthead = (page: Page) => page.getByRole("banner").getByRole("button", { name: "Enter X-Ray", exact: true });
const exitMasthead = (page: Page) => page.getByRole("banner").getByRole("button", { name: "Exit X-Ray", exact: true });
const exitFooter = (page: Page) => page.getByRole("contentinfo").getByRole("button", { name: "Exit X-Ray", exact: true });
const replayEntrance = (page: Page) => page.getByRole("button", { name: "Replay entrance", exact: true });

async function triggerReplayEntrance(page: Page) {
  await page.getByRole("contentinfo").getByRole("button", { name: "Replay entrance", exact: true }).click();
}


test.beforeEach(async ({ page }) => {
  await markTeardownSeen(page);
});

// X-Ray shows each project's making-of log, never the Notes dialog's summary or making note.
async function expectMakingOfLog(page: Page, id: ProjectId) {
  const project = projectById[id];
  const panel = page.getByTestId("xray-making-of");
  await expect(panel.getByRole("heading", { name: project.title, exact: true })).toBeVisible();
  await expect(panel.getByTestId("xray-making-log").getByRole("listitem")).toHaveText(project.makingOf ?? []);
  await expect(panel.getByText(project.summary, { exact: true })).toHaveCount(0);
  await expect(panel.getByText(project.makingNote, { exact: true })).toHaveCount(0);
}

test("every project has a short making-of log that doesn't repeat the Notes dialog", () => {
  for (const project of projects) {
    const log = project.makingOf ?? [];
    expect(log.length, project.id).toBeGreaterThanOrEqual(2);
    expect(log.length, project.id).toBeLessThanOrEqual(4);
    for (const line of log) {
      expect(line, project.id).not.toBe(project.summary);
      expect(line, project.id).not.toBe(project.makingNote);
    }
  }
});


test("opens in editorial mode even when prefers-color-scheme is dark", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");

  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-mode", "editorial");
  expect(await html.evaluate((el) => getComputedStyle(el).colorScheme)).toBe("light");
  await expect(page.getByRole("heading", { name: "On the table.", exact: true })).toBeVisible();
});

test("reveals Enter X-Ray on desktop masthead hover/focus and shows always-visible Exit X-Ray in X-Ray mode", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  await expect(enterMasthead(page)).toHaveCSS("opacity", "0");
  await expect(enterMasthead(page)).toHaveCSS("pointer-events", "none");

  await enterMasthead(page).focus();
  await expect(enterMasthead(page)).toBeVisible();
  await expect(enterMasthead(page)).toHaveCSS("opacity", "1");
  await page.locator("#main-content").focus();
  await expect(enterMasthead(page)).toHaveCSS("opacity", "0");
  await expect(enterMasthead(page)).toHaveCSS("pointer-events", "none");

  await page.locator(".masthead-note").hover();
  await expect(enterMasthead(page)).toBeVisible();
  await expect(enterMasthead(page)).toHaveCSS("opacity", "1");
  await enterMasthead(page).click();

  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-mode", "xray");
  await expect(veil(page)).toHaveAttribute("data-active", "false");

  await page.mouse.move(10, 400);
  await expect(exitMasthead(page)).toBeVisible();

  await exitMasthead(page).click();
  await expect(html).toHaveAttribute("data-mode", "editorial");
});

test("footer teaser enters X-Ray via darkroom veil and lands cleanly at the top stage", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  await enterFooter(page).scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  await enterFooter(page).click();

  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(veil(page)).toHaveAttribute("data-active", "false");
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(10);
  await expect(replayEntrance(page)).toBeHidden();
  await page.getByRole("tab", { name: "This website", exact: true }).click();
  await page.getByTestId("xray-making-of").getByRole("button", { name: "About This website", exact: true }).click();
  const websiteDialog = page.getByRole("dialog", { name: "This website", exact: true });
  await expect(websiteDialog).toBeVisible();
  await expect(websiteDialog.getByRole("button", { name: "Replay entrance", exact: true })).toHaveCount(0);
  await websiteDialog.getByRole("button", { name: "Close details", exact: true }).click();
});

test("rapid double-toggling mid-veil never strands a blocking overlay", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  await enterFooter(page).scrollIntoViewIfNeeded();
  await enterFooter(page).click();
  await page.waitForTimeout(100);
  await exitMasthead(page).click();

  await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");
  await expect(veil(page)).toHaveAttribute("data-active", "false");
  await expect(veil(page)).toHaveCSS("pointer-events", "none");
  await expect(veil(page)).toHaveCSS("opacity", "0");

  await page.getByRole("button", { name: "View Versus screens", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Versus", exact: true })).toBeVisible();
});

test("activating X-Ray during an active entrance immediately dismisses the entrance", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  await triggerReplayEntrance(page);
  await expect(skipEntrance(page)).toBeVisible();

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();

  await expect(skipEntrance(page)).toBeHidden({ timeout: 250 });
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
});

test("replaying the entrance after an X-Ray round trip animates the live table", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(veil(page)).toHaveAttribute("data-active", "false");

  await exitMasthead(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");

  const firstObject = page.locator("#table [data-assemble]").first();
  await expect(firstObject).toHaveCSS("opacity", "1");

  await triggerReplayEntrance(page);
  await expect.poll(
    () => firstObject.evaluate((el) => parseFloat(getComputedStyle(el).opacity)),
    { intervals: [16], timeout: 4000 },
  ).toBeLessThan(1);

  await expect(firstObject).toHaveCSS("opacity", "1", { timeout: 4000 });
});

test("entering moves focus to the stage heading and exiting returns it to the counterpart control", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  await enterFooter(page).scrollIntoViewIfNeeded();
  await enterFooter(page).click();
  await expect(veil(page)).toHaveAttribute("data-active", "false");
  await expect(page.locator("#xray-stage-heading")).toBeFocused();

  await exitFooter(page).scrollIntoViewIfNeeded();
  await exitFooter(page).click();
  await expect(enterFooter(page)).toBeFocused();

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await expect(veil(page)).toHaveAttribute("data-active", "false");
  await expect(page.locator("#xray-stage-heading")).toBeFocused();

  await exitMasthead(page).click();
  await expect(enterMasthead(page)).toBeFocused();
  await expect(enterMasthead(page)).toBeVisible();

  await page.setViewportSize({ width: 800, height: 800 });
  await enterFooter(page).scrollIntoViewIfNeeded();
  await enterFooter(page).click();
  await expect(veil(page)).toHaveAttribute("data-active", "false");
  await exitMasthead(page).click();
  await expect(page.locator("#main-content")).toBeFocused();
});

test("exiting from below the stage keeps the reader's place", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(veil(page)).toHaveAttribute("data-active", "false");

  await exitFooter(page).scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  await exitFooter(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect(enterFooter(page)).toBeInViewport();
});

test("revealing Enter X-Ray does not move the masthead nav", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  const notebookLink = page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link", { name: "Notebook", exact: true });
  const before = await notebookLink.boundingBox();
  expect(before).not.toBeNull();

  await page.locator(".masthead-note").hover();
  await expect(enterMasthead(page)).toBeVisible();

  const after = await notebookLink.boundingBox();
  expect(after).not.toBeNull();
  expect(Math.abs(after!.x - before!.x)).toBeLessThanOrEqual(0.5);
});

test("each mode has exactly one h1", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  await expect(page.locator("h1")).toHaveCount(1);

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");

  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveAttribute("id", "xray-stage-heading");
});

test("the no-JavaScript page has no X-Ray controls", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");
    await expect(enterMasthead(page)).toHaveCount(0);
    await expect(enterFooter(page)).toHaveCount(0);
    await expect(exitMasthead(page)).toHaveCount(0);
    await expect(exitFooter(page)).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test("editorial load never fetches three.js or xray stage chunks", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  const jsPayloads: Array<{ url: string; body: string }> = [];
  const pendingReads: Promise<void>[] = [];
  page.on("response", (response) => {
    const pathname = new URL(response.url()).pathname;
    if (!pathname.endsWith(".js") || response.status() >= 400) return;
    pendingReads.push(
      response
        .text()
        .then((body) => {
          jsPayloads.push({ url: pathname, body });
        })
        .catch(() => {}),
    );
  });

  await page.goto("/", { waitUntil: "networkidle" });
  await Promise.all(pendingReads);

  const leakedOnLoad = jsPayloads.filter(
    ({ url, body }) =>
      /(?:^|[/._-])(three|xray-canvas)(?:[/._-]|$)/i.test(url) ||
      body.includes("THREE.WebGLRenderer") ||
      body.includes("xray-webgl-fallback") ||
      body.includes("aFromPosition"),
  );
  expect(leakedOnLoad.map((entry) => entry.url)).toEqual([]);

  await settleInitialEntrance(page);
  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();

  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(page.locator("#table").getByRole("tablist")).toBeVisible();
  await expect(page.getByTestId("xray-making-of")).toBeVisible();
  await expect(
    page.locator("#table canvas.xray-canvas, [data-testid='xray-webgl-fallback']").first(),
  ).toBeVisible();

  await Promise.all(pendingReads);
  await expect
    .poll(() =>
      jsPayloads.some(
        ({ url, body }) =>
          /(?:^|[/._-])three(?:[/._-]|$)/i.test(url) || body.includes("THREE.WebGLRenderer"),
      ),
    )
    .toBe(true);
});

test("hovering an X-Ray entry control warms the stage chunk", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  let warmedThree = false;
  let warmedCanvas = false;
  const pendingReads: Promise<void>[] = [];
  page.on("response", (response) => {
    const pathname = new URL(response.url()).pathname;
    if (!pathname.endsWith(".js") || response.status() >= 400) return;
    pendingReads.push(
      response
        .text()
        .then((body) => {
          if (
            /(?:^|[/._-])three(?:[/._-]|$)/i.test(pathname) ||
            body.includes("THREE.WebGLRenderer")
          ) {
            warmedThree = true;
          }
          if (
            /(?:^|[/._-])xray-canvas(?:[/._-]|$)/i.test(pathname) ||
            body.includes("xray-webgl-fallback")
          ) {
            warmedCanvas = true;
          }
        })
        .catch(() => {}),
    );
  });

  await page.goto("/", { waitUntil: "networkidle" });
  await Promise.all(pendingReads);
  await settleInitialEntrance(page);

  expect(warmedThree).toBe(false);
  expect(warmedCanvas).toBe(false);

  await page.locator(".masthead-note").hover();
  await expect.poll(() => warmedThree && warmedCanvas, { timeout: 5000 }).toBe(true);
  await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");
});

test("auto-cycle pauses while the Making-Of panel is hovered or focused", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.clock.install();
  await page.goto("/");
  await settleInitialEntrance(page);

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await page.clock.fastForward(MOTION_PROFILE.veilEnterMs + 100);

  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(veil(page)).toHaveAttribute("data-active", "false");

  const tabVersus = page.getByRole("tab", { name: "Versus", exact: true });
  const tabSalaread = page.getByRole("tab", { name: "Salaread", exact: true });
  const tabMetro = page.getByRole("tab", { name: "KL Metro Typing", exact: true });
  const cycleBtn = page.getByRole("button", { name: "Auto-cycle", exact: true });

  await expect(tabVersus).toHaveAttribute("aria-selected", "true");
  await expect(cycleBtn).toHaveAttribute("aria-pressed", "false");
  await cycleBtn.click();
  await expect(cycleBtn).toHaveAttribute("aria-pressed", "true");
  await page.locator("#xray-stage-heading").focus();
  await page.mouse.move(10, 10);

  await page.getByTestId("xray-making-of").hover();
  await page.clock.fastForward(MOTION_PROFILE.cycleDurationMs * 2);
  await expect(tabVersus).toHaveAttribute("aria-selected", "true");

  await page.mouse.move(10, 10);
  await page.clock.fastForward(MOTION_PROFILE.cycleDurationMs + 250);
  await expect(tabSalaread).toHaveAttribute("aria-selected", "true");

  await cycleBtn.focus();
  await page.clock.fastForward(MOTION_PROFILE.cycleDurationMs * 2);
  await expect(tabSalaread).toHaveAttribute("aria-selected", "true");

  await page.locator("#xray-stage-heading").focus();
  await page.clock.fastForward(MOTION_PROFILE.cycleDurationMs + 250);
  await expect(tabMetro).toHaveAttribute("aria-selected", "true");

  await cycleBtn.click();
  await expect(cycleBtn).toHaveAttribute("aria-pressed", "false");
  await page.clock.fastForward(MOTION_PROFILE.cycleDurationMs * 2);
  await expect(tabMetro).toHaveAttribute("aria-selected", "true");

  await cycleBtn.click();
  await expect(cycleBtn).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(10, 10);
  await page.clock.fastForward(MOTION_PROFILE.cycleDurationMs + 250);
  await expect(page.getByRole("tab", { name: "This website", exact: true })).toHaveAttribute("aria-selected", "true");
});

test("the canvas lets vertical touch drags scroll the page", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    baseURL,
  });
  try {
    const page = await context.newPage();
    await markTeardownSeen(page);
    await page.goto("/");
    await settleInitialEntrance(page);

    await enterFooter(page).scrollIntoViewIfNeeded();
    await enterFooter(page).tap();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
    await expect(veil(page)).toHaveAttribute("data-active", "false");

    const stageVisual = page.locator("#table canvas.xray-canvas, [data-testid='xray-webgl-fallback']").first();
    await expect(stageVisual).toBeVisible();

    const canvas = page.locator("#table canvas.xray-canvas");
    if ((await canvas.count()) > 0) {
      await expect(canvas).toHaveCSS("touch-action", "pan-y");
    }
  } finally {
    await context.close();
  }
});

test("repeated toggling does not leak WebGL contexts", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 800 });

  const consoleMessages: string[] = [];
  page.on("console", (msg) => {
    consoleMessages.push(msg.text());
  });

  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");

  let browserHasWebGL = false;
  for (let i = 0; i < 20; i++) {
    await page.locator(".masthead-note").hover();
    await enterMasthead(page).click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");

    if (i === 0) {
      const visual = page.locator("#table canvas.xray-canvas, [data-testid='xray-webgl-fallback']").first();
      await expect(visual).toBeVisible();
      browserHasWebGL =
        (await page.locator("#table canvas.xray-canvas").count()) > 0 &&
        (await page.getByTestId("xray-webgl-fallback").count()) === 0;
    }

    await exitMasthead(page).click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");
  }

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");

  const visualFinal = page.locator("#table canvas.xray-canvas, [data-testid='xray-webgl-fallback']").first();
  await expect(visualFinal).toBeVisible();

  const contextLimitWarnings = consoleMessages.filter((text) =>
    /too many active webgl contexts/i.test(text),
  );
  expect(contextLimitWarnings).toEqual([]);

  if (browserHasWebGL) {
    await expect(page.locator("#table canvas.xray-canvas")).toBeVisible();
    await expect(page.getByTestId("xray-webgl-fallback")).toHaveCount(0);
  }
});

test("displays each project's making-of log on the unified X-Ray stage without duplicating the bento", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(veil(page)).toHaveAttribute("data-active", "false");

  await expect(page.locator(".worktable-grid")).toHaveCount(0);
  await expect(page.locator(".introduction")).toHaveCount(0);

  const stage = page.locator("#table");
  const panel = page.getByTestId("xray-making-of");
  await expect(panel).toBeVisible();

  await expect(stage.getByRole("heading", { name: projectById.versus.title, exact: true })).toBeVisible();
  await expectMakingOfLog(page, "versus");

  const tabSalaread = stage.getByRole("tab", { name: "Salaread", exact: true });
  await tabSalaread.click();
  await expect(tabSalaread).toHaveAttribute("aria-selected", "true");
  await expectMakingOfLog(page, "salaread");

  await tabSalaread.focus();
  await page.keyboard.press("ArrowRight");
  const tabMetro = stage.getByRole("tab", { name: "KL Metro Typing", exact: true });
  await expect(tabMetro).toHaveAttribute("aria-selected", "true");
  await expect(tabMetro).toBeFocused();
  await expectMakingOfLog(page, "metro");

  await page.keyboard.press("ArrowRight");
  const tabWebsite = stage.getByRole("tab", { name: "This website", exact: true });
  await expect(tabWebsite).toHaveAttribute("aria-selected", "true");
  await expectMakingOfLog(page, "website");

  // Cycle stays paused until explicitly started.
  const cycleBtn = stage.getByRole("button", { name: "Auto-cycle", exact: true });
  await expect(cycleBtn).toHaveAttribute("aria-pressed", "false");
  await cycleBtn.click();
  await expect(cycleBtn).toHaveAttribute("aria-pressed", "true");
  await cycleBtn.click();
  await expect(cycleBtn).toHaveAttribute("aria-pressed", "false");
});

test("pressing the Making-Of panel stops auto-cycle, while dragging the canvas only holds it mid-drag", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.clock.install();
  await page.goto("/");
  await settleInitialEntrance(page);

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await page.clock.fastForward(MOTION_PROFILE.veilEnterMs + 100);
  await expect(veil(page)).toHaveAttribute("data-active", "false");

  const tabVersus = page.getByRole("tab", { name: "Versus", exact: true });
  const tabSalaread = page.getByRole("tab", { name: "Salaread", exact: true });
  const toggle = page.locator(".xray-cycle-toggle");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  // Orbiting the canvas holds auto-cycle while pressed, then resumes once released.
  const canvas = (await page.locator(".xray-canvas-layer").boundingBox())!;
  await page.mouse.move(canvas.x + canvas.width * 0.6, canvas.y + canvas.height / 3);
  await page.mouse.down();
  await page.clock.fastForward(MOTION_PROFILE.cycleDurationMs * 2);
  await expect(tabVersus).toHaveAttribute("aria-selected", "true");
  await page.mouse.up();
  await page.mouse.move(10, 10);
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  await page.clock.fastForward(MOTION_PROFILE.cycleDurationMs + 250);
  await expect(tabSalaread).toHaveAttribute("aria-selected", "true");

  // Pressing the Making-Of panel stops auto-cycle so the note never rotates mid-read.
  const panelBox = (await page.getByTestId("xray-making-of").boundingBox())!;
  await page.mouse.click(panelBox.x + 20, panelBox.y + 20);
  await page.mouse.move(10, 10);
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await page.clock.fastForward(MOTION_PROFILE.cycleDurationMs * 2);
  await expect(tabSalaread).toHaveAttribute("aria-selected", "true");
});

test("falls back gracefully when WebGL is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ): RenderingContext | null {
      if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") {
        return null;
      }
      return originalGetContext.apply(this, [type, ...args] as Parameters<typeof originalGetContext>);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });

  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(veil(page)).toHaveAttribute("data-active", "false");

  const fallback = page.getByTestId("xray-webgl-fallback");
  await expect(fallback).toBeVisible();
  await expect(fallback.getByTestId("xray-emblem")).toBeVisible();
  await expect(page.getByTestId("xray-emblem")).toHaveCount(1);

  await page.getByRole("tab", { name: "Salaread", exact: true }).click();
  await expectMakingOfLog(page, "salaread");
  expect(pageErrors).toEqual([]);
});

test("keeps tweaked Notebook and About accessible in X-Ray mode and respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  expect(await page.locator("html").evaluate((el) => getComputedStyle(el).colorScheme)).toBe("dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(11, 12, 14)");
  await expect(page.locator("#table").getByRole("tablist")).toBeVisible();
  await expect(replayEntrance(page)).toBeHidden();
  await expect(page.locator(".xray-cycle-toggle")).toBeDisabled();
  await expect(page.locator(".xray-cycle-toggle")).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("tab", { name: "This website", exact: true }).click();
  await page.getByTestId("xray-making-of").getByRole("button", { name: "About This website", exact: true }).click();
  const websiteDialog = page.getByRole("dialog", { name: "This website", exact: true });
  await expect(websiteDialog).toBeVisible();
  await expect(websiteDialog.getByRole("button", { name: "Replay entrance", exact: true })).toHaveCount(0);
  await websiteDialog.getByRole("button", { name: "Close details", exact: true }).click();

  await expect(page.locator("#notebook").getByRole("heading", { name: "Notebook.", exact: true })).toBeVisible();
  await expect(page.locator("#about").getByRole("heading", { name: /Mirza, making small things/ })).toBeVisible();
});

test("mobile X-Ray mode (390x844 and 320x740) has zero horizontal overflow and visible Exit X-Ray", async ({ browser, baseURL }) => {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 320, height: 740 },
  ]) {
    const context = await browser.newContext({
      viewport,
      isMobile: true,
      hasTouch: true,
      baseURL,
    });
    try {
      const page = await context.newPage();
      await markTeardownSeen(page);
      await page.goto("/");
      await settleInitialEntrance(page);

      await enterFooter(page).scrollIntoViewIfNeeded();
      await enterFooter(page).tap();
      await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
      await expect(veil(page)).toHaveAttribute("data-active", "false");

      await expect(exitMasthead(page)).toBeVisible();
      // On a phone X-Ray is a walk: the first project's section sits under the stage.
      const first = page.locator(`[data-walk="${projects[0].id}"]`);
      await expect(first.getByRole("heading", { name: projects[0].title, exact: true })).toBeVisible();
      await expect(first.getByTestId("xray-making-log").getByRole("listitem")).toHaveText(projects[0].makingOf ?? []);

      const canvasBox = await page.locator(".xray-canvas-layer").boundingBox();
      const sectionBox = await first.boundingBox();
      expect(canvasBox).not.toBeNull();
      expect(sectionBox).not.toBeNull();
      expect(sectionBox!.y).toBeGreaterThanOrEqual(canvasBox!.y + canvasBox!.height - 2);

      const noOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
      expect(noOverflow).toBe(true);
    } finally {
      await context.close();
    }
  }
});

test("a cold canvas chunk fades the placeholder emblem out instead of cutting it", async ({ page }) => {
  let releaseCanvasChunk = () => {};
  const canvasChunkHeld = new Promise<void>((resolve) => {
    releaseCanvasChunk = resolve;
  });
  await page.route(
    (url) => url.pathname.endsWith(".js"),
    async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      if (body.includes("xray-webgl-fallback")) await canvasChunkHeld;
      await route.fulfill({ response, body });
    },
  );
  await page.addInitScript(() => {
    document.addEventListener("transitionend", (event) => {
      const target = event.target as Element;
      if (event.propertyName === "opacity" && target.classList.contains("xray-emblem-underlay")) {
        document.documentElement.dataset.emblemFadeSeconds = String(event.elapsedTime);
      }
    });
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);
  await enterFooter(page).scrollIntoViewIfNeeded();
  await enterFooter(page).click();
  await expect(veil(page)).toHaveAttribute("data-active", "false");

  const emblem = page.locator(".xray-canvas-layer").getByTestId("xray-emblem");
  await expect(emblem).toBeVisible();
  await expect(page.locator("#table canvas.xray-canvas")).toHaveCount(0);

  releaseCanvasChunk();

  await expect(page.locator("#table canvas.xray-canvas")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-emblem-fade-seconds", "0.25");
  await expect(emblem).toBeHidden();
});

test("the particle gather waits for the veil to start lifting", async ({ page }) => {
  // Record every uCondense value sent to the GPU, with the veil phase at that moment.
  await page.addInitScript(() => {
    const log: Array<{ value: number; phase: string; atMs: number }> = [];
    const names = new WeakMap<WebGLUniformLocation, string>();
    const proto = WebGL2RenderingContext.prototype;
    const getUniformLocation = proto.getUniformLocation;
    const uniform1f = proto.uniform1f;
    proto.getUniformLocation = function (program, name) {
      const location = getUniformLocation.call(this, program, name);
      if (location) names.set(location, name);
      return location;
    };
    proto.uniform1f = function (location, value) {
      if (location && names.get(location) === "uCondense") {
        log.push({ value, phase: document.documentElement.dataset.veilPhase ?? "", atMs: performance.now() });
      }
      uniform1f.call(this, location, value);
    };
    Object.assign(window, { condenseLog: log });
  });
  const readLog = () =>
    page.evaluate(
      () => (window as unknown as { condenseLog: Array<{ value: number; phase: string; atMs: number }> }).condenseLog,
    );

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  // The second entry reuses the loaded chunk, so the canvas mounts behind the veil.
  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await expect.poll(async () => (await readLog()).at(-1)?.value).toBe(1);
  await exitMasthead(page).click();
  const firstEntryLength = (await readLog()).length;

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await expect.poll(async () => (await readLog()).slice(firstEntryLength).at(-1)?.value).toBe(1);

  const gather = (await readLog()).slice(firstEntryLength);
  expect(gather[0]).toMatchObject({ value: 0, phase: "covering" });
  expect(gather.filter((frame) => frame.phase === "covering" && frame.value > 0)).toEqual([]);

  const firstMove = gather.find((frame) => frame.value > 0)!;
  expect(gather.at(-1)!.atMs - firstMove.atMs).toBeGreaterThan(500);
});

test("the stage frame and panels settle into place as the veil lifts", async ({ page }) => {
  await page.addInitScript(() => {
    const settled: Record<string, number> = {};
    const record: { start?: Record<string, string>; settled: Record<string, number> } = { settled };
    Object.assign(window, { settleRecord: record });

    new MutationObserver(() => {
      const frame = document.querySelector(".xray-stage-frame");
      if (record.start || !frame) return;
      const style = (selector: string) => getComputedStyle(document.querySelector(selector)!);
      record.start = {
        frameTransform: getComputedStyle(frame).transform,
        panelOpacity: style(".xray-making-of").opacity,
        controlsOpacity: style(".xray-stage-controls").opacity,
      };
    }).observe(document, { childList: true, subtree: true });

    document.addEventListener("transitionend", (event) => {
      const name = (event.target as Element).classList[0];
      if (event.propertyName === "transform" || event.propertyName === "opacity") {
        settled[`${name} ${event.propertyName}`] = event.elapsedTime;
      }
    });
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);
  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();

  const readRecord = () =>
    page.evaluate(
      () =>
        (window as unknown as { settleRecord: { start?: Record<string, string>; settled: Record<string, number> } })
          .settleRecord,
    );
  await expect.poll(async () => (await readRecord()).settled).toMatchObject({
    "xray-stage-frame transform": 0.6,
    "xray-making-of opacity": 0.3,
    "xray-making-of transform": 0.5,
    "xray-stage-controls opacity": 0.3,
    "xray-stage-controls transform": 0.5,
  });
  expect((await readRecord()).start).toEqual({
    frameTransform: "matrix(0.985, 0, 0, 0.985, 0, 12)",
    panelOpacity: "0",
    controlsOpacity: "0",
  });

  for (const selector of [".xray-stage-frame", ".xray-making-of", ".xray-stage-controls"]) {
    await expect(page.locator(selector)).toHaveCSS("transform", "none");
    await expect(page.locator(selector)).toHaveCSS("opacity", "1");
  }
});

test("X-Ray making-of panel opens the shared project Notes dialog and renders the live link for KL Metro Typing", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  await page.locator(".masthead-note").hover();
  await enterMasthead(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(veil(page)).toHaveAttribute("data-active", "false");

  const panel = page.getByTestId("xray-making-of");
  await panel.getByRole("button", { name: "About Versus", exact: true }).click();
  const versusDialog = page.getByRole("dialog", { name: "Versus", exact: true });
  await expect(versusDialog).toBeVisible();
  await versusDialog.getByRole("button", { name: "Close details", exact: true }).click();
  await expect(versusDialog).toBeHidden();

  await page.getByRole("tab", { name: "KL Metro Typing", exact: true }).click();
  const liveLink = panel.getByRole("link", { name: /kl-metro-typing\.vercel\.app/ });
  await expect(liveLink).toBeVisible();
  await expect(liveLink).toHaveAttribute("href", "https://kl-metro-typing.vercel.app");
  await expect(liveLink).toHaveAttribute("target", "_blank");
  await expect(liveLink).toHaveAttribute("rel", /noopener/);
  await expect(liveLink).toContainText("↗");

  await panel.getByRole("button", { name: "About KL Metro Typing", exact: true }).click();
  const metroDialog = page.getByRole("dialog", { name: "KL Metro Typing", exact: true });
  await expect(metroDialog).toBeVisible();
  await metroDialog.getByRole("button", { name: "Close details", exact: true }).click();
  await expect(metroDialog).toBeHidden();
});

test("phones have no cycle, so the specimen never swaps mid-read", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    baseURL,
  });
  try {
    const page = await context.newPage();
    await markTeardownSeen(page);
    await page.clock.install();
    await page.goto("/");
    await settleInitialEntrance(page);
    expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);

    await enterFooter(page).scrollIntoViewIfNeeded();
    await enterFooter(page).tap();
    await page.clock.fastForward(MOTION_PROFILE.veilEnterMs + 100);
    await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
    await expect(veil(page)).toHaveAttribute("data-active", "false");

    // Phones have no cycle at all: no toggle, no tabs, and the specimen stays on Versus.
    await expect(page.getByRole("button", { name: /Auto-cycle|Start cycle|Pause cycle/ })).toHaveCount(0);
    await expect(page.getByRole("tab")).toHaveCount(0);

    await page.clock.fastForward(MOTION_PROFILE.cycleDurationMs * 2);
    await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "versus");
  } finally {
    await context.close();
  }
});

test("reveal notes stay above and clear of Making-Of at 1440px and 1280px, and support keyboard part inspection", async ({ page }) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1280, height: 800 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await settleInitialEntrance(page);
    await page.locator(".masthead-note").hover();
    await enterMasthead(page).click();
    await expect(veil(page)).toHaveAttribute("data-active", "false");
    await page.getByRole("tab", { name: "Salaread", exact: true }).click();

    // Verify z-index layer and readable cycle toggle size.
    await expect(page.locator(".xray-reveal-notes")).toHaveCSS("z-index", "3");
    expect(
      await page.locator(".xray-cycle-toggle").evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    ).toBeGreaterThanOrEqual(12);

    // Step through every non-timed Salaread part via keyboard and verify single-note, zero-HUD-overlap framing.
    const stageRegion = page.locator(".xray-canvas-shell");
    await stageRegion.focus();
    for (let step = 0; step < 4; step++) {
      await page.keyboard.press("i");
      await expect(page.locator('.xray-reveal-note[data-visible="true"]')).toHaveCount(1);
      const overlap = await page.evaluate(() => {
        const note = document.querySelector('.xray-reveal-note[data-visible="true"] span');
        const making = document.querySelector(".xray-making-of");
        const controls = document.querySelector(".xray-stage-controls");
        if (!note || !making) return { makingOverlap: 0, controlsOverlap: 0 };
        const nr = note.getBoundingClientRect();
        const area = (a: DOMRect, b: DOMRect) =>
          Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
          Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
        return {
          makingOverlap: area(nr, making.getBoundingClientRect()),
          controlsOverlap: controls ? area(nr, controls.getBoundingClientRect()) : 0,
        };
      });
      expect(overlap.makingOverlap, `${viewport.width}px step ${step} making overlap`).toBe(0);
      expect(overlap.controlsOverlap, `${viewport.width}px step ${step} controls overlap`).toBe(0);
    }
    await page.keyboard.press("r");
  }
});
