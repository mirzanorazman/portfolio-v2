import { expect, test } from "@playwright/test";
import { enterFooter, markTeardownSeen, settleInitialEntrance, veil } from "./helpers";

// 541-800px is still the desktop table (two columns): none of the 540px phone rules may apply there.
for (const width of [541, 700, 800]) {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    test.beforeEach(async ({ page }) => {
      await markTeardownSeen(page);
      await page.addInitScript(() => window.sessionStorage.setItem("workshop:entrance-seen:v1", "true"));
    });

    test("the bench, strip and map keep their desktop rules", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator(".worktable-grid")).toBeVisible();
      expect(await page.locator(".table-strip").evaluate((el) => getComputedStyle(el).display)).toBe("none");
      expect(await page.locator(".wire-grid").first().evaluate((el) => getComputedStyle(el).display)).toBe("grid");
      const table = await page.locator(".worktable-grid").boundingBox();
      const photo = await page.locator('[data-assemble="photo:annapurna"]').boundingBox();
      expect(photo!.width / table!.width).toBeGreaterThan(0.9); // spans the row, not the phone's 0.74
    });

    test("X-Ray keeps its tabs and HUD, not the walk", async ({ page }) => {
      await page.goto("/");
      await settleInitialEntrance(page);
      await enterFooter(page).scrollIntoViewIfNeeded();
      await enterFooter(page).click();
      await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
      await expect(veil(page)).toHaveAttribute("data-active", "false");
      await expect(page.locator(".xray-stage-section")).not.toHaveAttribute("data-walking", /.*/);
      expect(await page.locator(".xray-stage-hud").first().evaluate((el) => getComputedStyle(el).display)).not.toBe("none");
      await expect(page.locator(".table-strip")).toHaveCount(0);
    });
  });
}
