import { expect, test } from "@playwright/test";
import { notebookEntries, photoStudy, projectById, tableFragment } from "../src/content/workshop";

test("the workshop introduces its table, notebook, and point of view", async ({ page }) => {
  await page.goto("/");

  const navigation = page.getByRole("navigation", { name: "Main", exact: true });
  for (const name of ["Table", "Notebook", "About"]) {
    await expect(navigation.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "On the table.", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Versus", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: photoStudy.title, exact: true })).toBeVisible();
  await expect(page.getByText(tableFragment.quote, { exact: true })).toBeVisible();
});

test("presents Mirza identity with sans/mono table typography and serif notebook", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Mirza home", exact: true })).toHaveText("Mirza.");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Things I build, shoot, and keep tinkering with.");
  await expect(page.getByText("The workshop.", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Made with curiosity. Kept with care.")).toHaveCount(0);

  const tableFont = await page.getByRole("heading", { name: "On the table.", exact: true })
    .evaluate((el) => getComputedStyle(el).fontFamily);
  const notebookFont = await page.getByRole("heading", { name: "Notebook.", exact: true })
    .evaluate((el) => getComputedStyle(el).fontFamily);
  expect(tableFont).toContain("Space Grotesk");
  expect(notebookFont).toContain("Newsreader");
});

test("Versus cycles real Badgerminton matches and toggles Elo rankings without opening details", async ({ page }) => {
  await page.goto("/");
  const versus = page.locator('#table [data-assemble="versus"]');
  await expect(versus.getByText("Hazwan & Alif")).toBeVisible();
  await expect(versus.getByText("Ammar & Mirza")).toBeVisible();

  await versus.getByRole("button", { name: "Next match", exact: true }).click();
  await expect(versus.getByText("Mujahid & Nadia")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await versus.getByRole("button", { name: "Ranking", exact: true }).click();
  await expect(versus.getByText("Afiqah")).toBeVisible();
  await expect(versus.getByText("1700")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("Salaread switches real Past/Present/Future screens and loads each PNG cleanly", async ({ page }) => {
  await page.goto("/");
  const salaread = page.locator('#table [data-assemble="salaread"]');
  const screen = salaread.locator("img");
  await expect(screen).toBeVisible();
  await expect.poll(() => screen.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(salaread.getByText("safe-to-spend model")).toBeVisible();

  await salaread.getByRole("button", { name: "Past", exact: true }).click();
  await expect(salaread.getByText("daily spend heatmap")).toBeVisible();
  await expect.poll(() => screen.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);

  await salaread.getByRole("button", { name: "Future", exact: true }).click();
  await expect(salaread.getByText("payday cash floor")).toBeVisible();
  await expect.poll(() => screen.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("KL Metro Typing responds to lowercase typing, tolerates typos + backspace, and moves the train", async ({ page }) => {
  await page.goto("/");
  const metro = page.locator('#table [data-assemble="metro"]');
  const input = metro.getByRole("textbox", { name: "Type the next Klang Valley station name", exact: true });
  const train = metro.getByTestId("train");

  await expect(train).toHaveAttribute("data-stop-index", "0");
  await input.fill("kl sentrX");
  await expect(metro.getByText("Check spelling")).toBeVisible();
  await input.fill("kl sentral");
  await expect(train).toHaveAttribute("data-stop-index", "1");
  await expect(input).toHaveValue("");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("project dialogs render real screenshots and live app link without broken images", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Explore KL Metro Typing", exact: true }).click();
  const metroDialog = page.getByRole("dialog", { name: "KL Metro Typing", exact: true });
  await expect(metroDialog).toBeVisible();
  const liveLink = metroDialog.getByRole("link", { name: /kl-metro-typing\.vercel\.app/ });
  await expect(liveLink).toHaveAttribute("href", "https://kl-metro-typing.vercel.app");
  await expect(liveLink).toHaveAttribute("rel", /noopener/);

  const metroImg = metroDialog.locator(".dialog-media-stage img");
  await expect.poll(() => metroImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await metroDialog.locator(".dialog-media-thumb").nth(1).click();
  await expect.poll(() => metroImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await metroDialog.getByRole("button", { name: "Close details", exact: true }).click();

  await page.getByRole("button", { name: "Explore Versus", exact: true }).click();
  const versusDialog = page.getByRole("dialog", { name: "Versus", exact: true });
  const versusImg = versusDialog.locator(".dialog-media-stage img");
  await expect.poll(() => versusImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await versusDialog.getByRole("button", { name: "Close details", exact: true }).click();
});

test("project dialog keeps its content mounted while its exit transition runs", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Explore Versus", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Versus", exact: true });
  await expect(dialog).toBeVisible();

  await dialog.evaluate((el) => {
    const tracked = Object.assign(el, { hadHeadingAfterClose: false });
    el.addEventListener("close", () => {
      requestAnimationFrame(() => {
        tracked.hadHeadingAfterClose = el.querySelector("h2") !== null;
      });
    }, { once: true });
  });

  await dialog.getByRole("button", { name: "Close details", exact: true }).click();
  await expect(dialog).toBeHidden();
  expect(
    await page.locator("dialog.project-dialog").evaluate((el) => (el as unknown as { hadHeadingAfterClose: boolean }).hadHeadingAfterClose),
  ).toBe(true);
});

test("mid-flight Next stop continues from the train's live position instead of snapping back", async ({ page }) => {
  await page.goto("/");
  const metro = page.locator('#table [data-assemble="metro"]');
  const train = metro.getByTestId("train");
  const nextBtn = metro.getByRole("button", { name: "Next stop", exact: true });

  await nextBtn.click();
  await page.waitForTimeout(220);
  await nextBtn.click();

  const startX = await train.evaluate((el) => {
    const anim = el.getAnimations()[0];
    const effect = anim?.effect as KeyframeEffect | null;
    const firstTransform = String(effect?.getKeyframes()[0]?.transform ?? "");
    const match = firstTransform.match(/translate\(([-\d.]+)px/);
    return match ? Number(match[1]) : NaN;
  });
  expect(startX).toBeGreaterThan(45);
});

test("KL Metro unread station letters meet readable contrast", async ({ page }) => {
  await page.goto("/");
  const rgb = await page.locator(".station-word .char-todo").first().evaluate((el) => {
    const match = getComputedStyle(el).color.match(/\d+/g);
    return match ? match.map(Number) : [255, 255, 255];
  });
  const lum = ([r, g, b]: number[]) => {
    const [lr, lg, lb] = [r, g, b].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
  };
  const bgLum = lum([0xee, 0xf4, 0xf7]);
  const fgLum = lum(rgb);
  const ratio = (Math.max(bgLum, fgLum) + 0.05) / (Math.min(bgLum, fgLum) + 0.05);
  expect(ratio).toBeGreaterThanOrEqual(4.5);
});

test("the table arrives early and the mobile page fits its viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("#table")).toBeVisible();
  const table = await page.locator("#table").boundingBox();
  expect(table?.y).toBeLessThan(650);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.setViewportSize({ width: 320, height: 640 });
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
    await expect(trigger).toHaveAccessibleDescription(photoStudy.caption);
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
    await page.getByRole("button", { name: "Next stop", exact: true }).tap();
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
  const send = page.getByRole("button", { name: "Next stop", exact: true });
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
  await page.getByRole("button", { name: "Next stop", exact: true }).click();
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
    await expect(page.locator("#notebook")).toHaveCSS("opacity", "1");
    await expect(page.locator("#about")).toHaveCSS("opacity", "1");
  } finally {
    await context.close();
  }
});
