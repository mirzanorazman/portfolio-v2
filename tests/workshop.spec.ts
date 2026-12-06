import { expect, test } from "@playwright/test";
import { notebookEntries, projectById } from "../src/content/workshop";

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

test("project details close with Escape and return focus to their trigger", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Explore Versus", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Versus", exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Making note", { exact: true })).toBeVisible();
  const close = dialog.getByRole("button", { name: "Close details", exact: true });
  await expect(close).toBeFocused();
  for (const key of ["Tab", "Tab", "Shift+Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    // Native dialogs may briefly put focus on the browser boundary (body).
    // The page behind the modal must remain unreachable.
    expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest("dialog[open]"))).toBe(true);
  }
  await trigger.evaluate((element) => element.focus());
  await expect(trigger).not.toBeFocused();
  await close.focus();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("each project opens its own content and the close button restores focus", async ({ page }) => {
  await page.goto("/");
  for (const project of Object.values(projectById)) {
    const trigger = page.getByRole("button", { name: `Explore ${project.title}`, exact: true });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: project.title, exact: true });
    await expect(dialog).toBeVisible();
    for (const text of [project.summary, project.status, project.makingNote]) {
      await expect(dialog.getByText(text, { exact: true })).toBeVisible();
    }
    await dialog.getByRole("button", { name: "Close details", exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test("a touch caption toggles on and off without opening project details", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    baseURL,
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Show photo caption", exact: true });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveAccessibleDescription("An illustration study, holding a place for a future photograph. Looking for light, lines, and the in-between.");
    const captionId = await trigger.getAttribute("aria-controls");
    expect(captionId).toBeTruthy();
    const caption = page.locator(`[id="${captionId}"]`);
    await expect(caption).toBeHidden();
    await trigger.tap();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(caption).toBeVisible();
    await trigger.tap();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(caption).toBeHidden();
    await page.getByRole("button", { name: "Send a train", exact: true }).tap();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test("repeated train sends leave one active trip and one arrival", async ({ page }) => {
  await page.goto("/");
  const train = page.getByTestId("train");
  await expect(train).toHaveAttribute("data-arrived", "false");
  await train.evaluate((element) => {
    const tracked = Object.assign(element, { arrivals: 0 });
    new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.oldValue === "false" && tracked.getAttribute("data-arrived") === "true") tracked.arrivals++;
      }
    }).observe(tracked, { attributes: true, attributeFilter: ["data-arrived"], attributeOldValue: true });
  });
  const send = page.getByRole("button", { name: "Send a train", exact: true });
  await send.click();
  await send.click();
  await send.click();
  await expect(train).toHaveAttribute("data-arrived", "false");
  expect(await train.evaluate((element) => element.getAnimations().length)).toBe(1);
  await expect(train).toHaveAttribute("data-arrived", "true");
  expect(await train.evaluate((element) => "arrivals" in element ? element.arrivals : 0)).toBe(1);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("reduced motion sends the train directly to its destination", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Send a train", exact: true }).click();
  const train = page.getByTestId("train");
  await expect(train).toHaveAttribute("data-arrived", "true");
  expect(await train.evaluate((element) => element.getAnimations().length)).toBe(0);
});

test("notebook entries reveal draft previews", async ({ page }) => {
  await page.goto("/");
  const entries = page.locator("#notebook details");
  await expect(entries).toHaveCount(3);
  for (const [index, entry] of notebookEntries.entries()) {
    await expect(entries.nth(index).locator("summary")).toContainText(entry.title);
    await expect(entries.nth(index)).not.toHaveAttribute("open");
  }

  const first = entries.first();
  const summary = first.locator("summary");
  await summary.click();
  await expect(first).toHaveAttribute("open", "");
  await expect(first.getByText("Draft preview", { exact: true })).toBeVisible();
  await summary.click();
  await expect(first).not.toHaveAttribute("open");
  await expect(first.getByText("Draft preview", { exact: true })).toBeHidden();

  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(first).toHaveAttribute("open", "");
  await entries.nth(1).locator("summary").focus();
  await page.keyboard.press("Space");
  await expect(entries.nth(1)).toHaveAttribute("open", "");
  await expect(first).toHaveAttribute("open", "");
});

test("a missing illustration keeps a readable photograph placeholder", async ({ page }) => {
  await page.route("**/images/photo-study.svg", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByRole("img", { name: "Photo placeholder", exact: true })).toBeVisible();
  await expect(page.getByText("Room for a photograph.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Show photo caption", exact: true })).toBeEnabled();
});

test("content and notebook previews remain usable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "On the table.", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Skip entrance", exact: true })).toBeHidden();
    const entry = page.locator("#notebook details").first();
    await entry.locator("summary").click();
    await expect(entry.getByText("Draft preview", { exact: true })).toBeVisible();
    for (const object of await page.locator("#table [data-assemble]").all()) {
      await expect(object).toHaveCSS("opacity", "1");
    }
  } finally {
    await context.close();
  }
});
