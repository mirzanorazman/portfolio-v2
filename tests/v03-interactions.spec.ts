import { expect, test } from "@playwright/test";
import { MOTION_PROFILE } from "../src/components/xray/motion-profile";
import { TEARDOWN_SESSION_KEY } from "../src/components/xray/teardown";

test("website sheet enters X-Ray and exit restores its focus and scroll", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "This website: Show underneath — enter X-Ray", exact: true });
  await trigger.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await trigger.focus();
  await expect(page.locator(".website-shadow-words")).toHaveCSS("opacity", "1");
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
  await expect(cycle).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("xray-making-of").getByRole("heading", { name: "Versus", exact: true })).toBeVisible();
  await page.waitForTimeout(MOTION_PROFILE.cycleDurationMs + 100);
  await expect(page.getByTestId("xray-making-of").getByRole("heading", { name: "Versus", exact: true })).toBeVisible();
  await cycle.click();
  await expect(cycle).toHaveAttribute("aria-pressed", "false");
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
