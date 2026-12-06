import { expect, test, type Page } from "@playwright/test";

const enterMasthead = (page: Page) => page.getByRole("button", { name: "Enter X-Ray", exact: true });
const exitMasthead = (page: Page) => page.getByRole("button", { name: "Exit X-Ray", exact: true });
const enterFooter = (page: Page) => page.getByRole("button", { name: "Switch on X-Ray", exact: true });
const exitFooter = (page: Page) => page.getByRole("button", { name: "Back to warm editorial", exact: true });
const skipEntrance = (page: Page) => page.getByRole("button", { name: "Skip entrance", exact: true });
const replayEntrance = (page: Page) => page.getByRole("button", { name: "Replay entrance", exact: true });
const veil = (page: Page) => page.getByTestId("xray-veil");

async function settleInitialEntrance(page: Page) {
  if (await skipEntrance(page).isVisible()) {
    await skipEntrance(page).click();
  }
  await expect(skipEntrance(page)).toBeHidden();
}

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

  await page.getByRole("button", { name: "Explore Versus", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Versus", exact: true })).toBeVisible();
});

test("activating X-Ray during an active entrance immediately dismisses the entrance", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settleInitialEntrance(page);

  await replayEntrance(page).click();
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

  await replayEntrance(page).click();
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
