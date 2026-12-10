import { expect, test, type Page } from "@playwright/test";

const skipEntrance = (page: Page) => page.getByRole("button", { name: "Skip entrance", exact: true });

async function triggerReplayEntrance(page: Page) {
  await page.getByRole("button", { name: "Notes on This website", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "This website", exact: true });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Replay entrance", exact: true }).click();
}

async function expectComposedTable(page: Page) {
  const objects = page.locator("#table [data-assemble]");
  await expect(objects).toHaveCount(6);
  for (const object of await objects.all()) {
    await expect(object).toHaveCSS("opacity", "1");
    await expect(object).toHaveCSS("visibility", "visible");
  }
}

test("a first visit draws its entrance and naturally leaves a usable table", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(skipEntrance(page)).toBeVisible();
  await expect(page.getByRole("heading", { name: "On the table.", exact: true })).toBeAttached();
  await expect(page.getByRole("button", { name: "Notes on Versus", exact: true })).toBeEnabled();
  const notebook = page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link", { name: "Notebook", exact: true });
  await notebook.focus();
  await expect(skipEntrance(page)).toBeHidden({ timeout: 4000 });
  await expect(notebook).toBeFocused();
  await expectComposedTable(page);
});

test("a deliberate replay can be skipped and a reload keeps the session composed", async ({ page }) => {
  await page.goto("/");
  await triggerReplayEntrance(page);
  await expect(skipEntrance(page)).toBeVisible();
  await skipEntrance(page).focus();
  await page.keyboard.press("Enter");
  await expect(skipEntrance(page)).toBeHidden();
  await expect(page.locator("#main-content")).toBeFocused();
  await expectComposedTable(page);
  await page.reload({ waitUntil: "networkidle" });
  await expect(skipEntrance(page)).toBeHidden();
  await expectComposedTable(page);
});

test("navigation during a replay interrupts the entrance and follows the link", async ({ page }) => {
  await page.goto("/");
  await triggerReplayEntrance(page);
  await expect(skipEntrance(page)).toBeVisible();
  await page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link", { name: "Notebook", exact: true }).click();
  await expect(page).toHaveURL(/#notebook$/);
  await expect(skipEntrance(page)).toBeHidden();
  await expectComposedTable(page);
});

test("reduced motion always presents the final composition, including replay", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(skipEntrance(page)).toBeHidden();
  await expectComposedTable(page);
  await triggerReplayEntrance(page);
  await expect(skipEntrance(page)).toBeHidden();
  await expectComposedTable(page);
});

test("unavailable session storage never blocks content, replay, or skip", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", {
      configurable: true,
      get() { throw new DOMException("Storage is unavailable", "SecurityError"); },
    });
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(skipEntrance(page)).toBeVisible();
  await skipEntrance(page).click();
  await expect(skipEntrance(page)).toBeHidden();
  await triggerReplayEntrance(page);
  await expect(skipEntrance(page)).toBeVisible();
  await skipEntrance(page).click();
  await expectComposedTable(page);
  await page.getByRole("button", { name: "Notes on Versus", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Versus", exact: true })).toBeVisible();
});

test("enabling reduced motion during replay resolves the table immediately", async ({ page }) => {
  await page.goto("/");
  await triggerReplayEntrance(page);
  await expect(skipEntrance(page)).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(skipEntrance(page)).toBeHidden();
  await expectComposedTable(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(skipEntrance(page)).toBeHidden();
  await expectComposedTable(page);
});

for (const key of ["Tab", "Escape"]) {
  test(`keyboard ${key} interrupts the entrance without trapping focus`, async ({ page }) => {
    await page.goto("/");
    await triggerReplayEntrance(page);
    await expect(skipEntrance(page)).toBeVisible();
    await page.keyboard.press(key);
    await expect(skipEntrance(page)).toBeHidden({ timeout: 500 });
    await expectComposedTable(page);
  });
}

test("entrance shows Mirza workbench drafting overline and cleanly reverts inline styles on settle", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(skipEntrance(page)).toBeVisible();
  await expect(page.locator(".entrance-overline")).toContainText("Mirza");
  await expect(skipEntrance(page)).toBeHidden({ timeout: 4000 });
  const inlineLeftover = await page.locator("#table [data-assemble]").evaluateAll((els) =>
    els.filter((el) => (el as HTMLElement).style.opacity !== "" || (el as HTMLElement).style.transform !== "").length,
  );
  expect(inlineLeftover).toBe(0);
});

test("footer Replay entrance scrolls to the top and replays cleanly without self-interrupting", async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem("workshop:entrance-seen:v1", "true");
  });
  await page.goto("/");
  const footerReplay = page.getByRole("contentinfo").getByRole("button", { name: "Replay entrance", exact: true });
  await footerReplay.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  await footerReplay.click();
  await expect(skipEntrance(page)).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(10);
  await skipEntrance(page).click();
  await expect(skipEntrance(page)).toBeHidden();
  await expectComposedTable(page);
});
