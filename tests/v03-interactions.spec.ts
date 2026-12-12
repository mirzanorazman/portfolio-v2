import { expect, test } from "@playwright/test";
import { MOTION_PROFILE } from "../src/components/xray/motion-profile";
import { TEARDOWN_SESSION_KEY } from "../src/components/xray/teardown";

test("website map previews X-Ray on focus, and exit restores its focus and scroll", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Show underneath: enter X-Ray", exact: true });
  await trigger.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.press("Tab"); // keyboard modality, so programmatic focus is :focus-visible
  await trigger.focus();
  // Aiming at the action drains the map to outlines; this tile's own cell keeps a red-pencil line.
  await expect(page.locator('.wire-cell[data-wire-key="versus"]')).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator(".wire-cell[data-wire-self]")).toHaveCSS("border-top-color", "rgb(198, 76, 49)");
  await trigger.click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await page.getByRole("banner").getByRole("button", { name: "Exit X-Ray", exact: true }).click();
  await expect(trigger).toBeFocused();
  await expect.poll(async () => Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(3);
});

test("X-Ray holds its first specimen until cycling is requested", async ({ page }) => {
  test.setTimeout(MOTION_PROFILE.cycleDurationMs + 20_000);
  await page.addInitScript((key) => sessionStorage.setItem(key, "true"), TEARDOWN_SESSION_KEY);
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("button", { name: "Enter X-Ray", exact: true }).click();
  const cycle = page.locator(".xray-cycle-toggle");
  await expect(cycle).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByTestId("xray-making-of").getByRole("heading", { name: "Versus", exact: true })).toBeVisible();
  await page.waitForTimeout(MOTION_PROFILE.cycleDurationMs + 100);
  await expect(page.getByTestId("xray-making-of").getByRole("heading", { name: "Versus", exact: true })).toBeVisible();
  await cycle.click();
  await expect(cycle).toHaveAttribute("aria-pressed", "true");
});

test("Metro rejects errors, skips explicitly, completes, and restarts", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const toy = page.locator('[data-assemble="metro"]');
  const input = toy.getByRole("textbox");
  await input.fill("wrong");
  await expect(toy.getByRole("status")).toContainText("Check spelling");
  await expect(page.getByTestId("train")).toHaveAttribute("data-stop-index", "0");
  await input.fill("kl sentral");
  await expect(page.getByTestId("train")).toHaveAttribute("data-stop-index", "1");
  await toy.getByRole("button", { name: "Skip stop", exact: true }).click();
  await expect(page.getByTestId("train")).toHaveAttribute("data-stop-index", "2");
  await input.fill("dang wangi");
  await input.fill("damai");
  await expect(toy.getByRole("status")).toContainText("Route complete");
  await expect(page.getByTestId("train")).toHaveAttribute("data-stop-index", "3");
  await toy.getByRole("button", { name: "Start again", exact: true }).click();
  await expect(page.getByTestId("train")).toHaveAttribute("data-stop-index", "0");
  await expect(input).toBeEnabled();
});

test("portrait media reserves its frame through a failed screen switch", async ({ page }) => {
  await page.route("**/images/salaread/future-dark.png", (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Open Salaread prototype", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Salaread", exact: true });
  await expect(dialog).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  const stage = dialog.locator(".dialog-media-stage");
  const before = await stage.boundingBox();
  expect(before).not.toBeNull();
  await dialog.getByRole("button", { name: "Future", exact: true }).click();
  await expect(stage.getByText("Screen didn’t load", { exact: true })).toBeVisible();
  const after = await stage.boundingBox();
  expect(after).not.toBeNull();
  expect(Math.abs(after!.height - before!.height)).toBeLessThan(1);
  await dialog.getByRole("button", { name: "Close details", exact: true }).click();
  await expect(page.getByRole("button", { name: "Open Salaread prototype", exact: true })).toBeFocused();
});

test("touch exposes the shadow invitation and the photo caption toggles honestly", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  try {
    const phone = await context.newPage();
    await phone.goto("/");
    const caption = phone.getByRole("button", { name: "Read caption: Annapurna massif", exact: true });
    await caption.tap();
    await expect(caption).toHaveAttribute("aria-expanded", "true");
    await expect(caption.locator(".photo-caption")).toBeVisible();
    await caption.tap();
    await expect(caption).toHaveAttribute("aria-expanded", "false");
    await expect(caption.locator(".photo-caption")).toBeHidden();
    await expect(phone.locator("#website-xray-button")).toBeVisible();
    await phone.locator("#website-xray-button").tap();
    await expect(phone.locator("html")).toHaveAttribute("data-mode", "xray");
  } finally {
    await context.close();
  }
});

test("delayed gallery image does not change the reserved stage", async ({ page }) => {
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/images/versus/01-leaderboard.png", async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto("/");
    await page.getByRole("button", { name: "View Versus screens", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Versus", exact: true });
    await expect(dialog).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
    await dialog.getByRole("button", { name: "Leaderboard", exact: true }).click();
    const stage = dialog.locator(".dialog-media-stage");
    await expect(stage).toHaveAttribute("aria-busy", "true");
    const before = await stage.boundingBox();
    release();
    await expect(stage).toHaveAttribute("aria-busy", "false");
    const after = await stage.boundingBox();
    expect(before).not.toBeNull();
    expect(after).not.toBeNull();
    expect(Math.abs(after!.height - before!.height)).toBeLessThan(1);
    await expect(dialog.getByRole("link", { name: "View full-size image", exact: true })).toHaveAttribute(
      "href",
      "/images/versus/01-leaderboard.png",
    );
  } finally {
    release();
  }
});

test("focusing inside a pending revealed section reveals it immediately", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 700 });
  await page.addInitScript(() => {
    window.sessionStorage.setItem("workshop:entrance-seen:v1", "true");
  });
  await page.goto("/");
  const linkedin = page.locator("#about").getByRole("link", { name: "LinkedIn", exact: true });
  await linkedin.evaluate((el) => (el as HTMLElement).focus({ preventScroll: true }));
  await expect(page.locator("#about").locator("..")).toHaveAttribute("data-reveal", "visible");
});

test("website map lights the cell of whichever object is pointed at, and its notes open from the tile", async ({ page }) => {
  await page.goto("/");
  await page.locator("#website").scrollIntoViewIfNeeded();
  const metroCell = page.locator('.wire-cell[data-wire-key="metro"]');
  await expect(metroCell).toHaveText("");
  await expect(metroCell).not.toHaveCSS("outline-color", "rgb(198, 76, 49)");
  await page.locator("#metro h3").hover();
  await expect(metroCell).toHaveCSS("outline-color", "rgb(198, 76, 49)");
  await expect(metroCell).not.toHaveCSS("background-color", "rgb(198, 76, 49)"); // a mark, never a fill
  await page.locator("#website h3").hover();
  await expect(metroCell).not.toHaveCSS("outline-color", "rgb(198, 76, 49)");
  await expect(page.locator(".wire-cell[data-wire-self]")).toHaveCSS("outline-color", "rgb(198, 76, 49)");

  // Reverse: pointing at a map cell frames the real object on the table.
  await metroCell.hover();
  await expect(page.locator("#metro")).toHaveCSS("outline-color", "rgb(198, 76, 49)");
  await page.locator("#website h3").hover();
  await expect(page.locator("#metro")).not.toHaveCSS("outline-color", "rgb(198, 76, 49)");

  await page.getByRole("button", { name: "About This website", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");
  await expect(page.getByRole("dialog", { name: "This website", exact: true })).toBeVisible();
});
