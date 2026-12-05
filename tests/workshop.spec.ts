import { expect, test } from "@playwright/test";

test("the workshop introduces its table, notebook, and point of view", async ({ page }) => {
  await page.goto("/");

  const navigation = page.getByRole("navigation", { name: "Main", exact: true });
  for (const name of ["Table", "Notebook", "About"]) {
    await expect(navigation.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "On the table.", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Versus", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "From the camera roll.", exact: true })).toBeVisible();
  await expect(page.getByText("Small things are worth documenting.", { exact: true })).toBeVisible();
});

test("the table arrives early and the mobile page fits its viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("#table")).toBeVisible();
  const table = await page.locator("#table").boundingBox();
  expect(table?.y).toBeLessThan(650);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
