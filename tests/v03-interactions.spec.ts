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
