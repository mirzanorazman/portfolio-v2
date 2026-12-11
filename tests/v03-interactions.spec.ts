import { expect, test } from "@playwright/test";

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
