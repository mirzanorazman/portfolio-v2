import { expect, test } from "@playwright/test";
import { allowDraftNotes, getHomeNotes, getNote, noteIsVisible } from "../src/content/notes";
import { versusNote } from "../src/content/notes/versus";

test.describe.configure({ mode: "default" });

test.describe("note curation", () => {
  test("finds only visible notes", () => {
    expect(getNote("missing")).toBeUndefined();
    expect(noteIsVisible({ ...versusNote, status: "draft" })).toBe(false);
    expect(noteIsVisible({ ...versusNote, status: "draft" }, true)).toBe(true);
    expect(getNote("versus", true)).toEqual(versusNote);
  });

  test("lists curated notes subject to publication", () => {
    expect(getHomeNotes(true).map((note) => note.slug)).toEqual(["versus"]);
    expect(getHomeNotes(false).map((note) => note.slug)).toEqual(
      versusNote.status === "published" ? ["versus"] : [],
    );
  });

  test("shows published notes with a date and content", () => {
    expect(noteIsVisible({
      ...versusNote,
      status: "published",
      publishedAt: "2026-12-11",
    })).toBe(true);
  });

  test("allows preview only with the flag enabled in development", () => {
    const env: NodeJS.Dict<string> = process.env;
    const previousNodeEnv = env.NODE_ENV;
    const previousPreview = env.WORKSHOP_NOTE_PREVIEW;

    try {
      env.NODE_ENV = "development";
      env.WORKSHOP_NOTE_PREVIEW = "1";
      expect(allowDraftNotes()).toBe(true);

      env.NODE_ENV = "production";
      expect(allowDraftNotes()).toBe(false);

      env.NODE_ENV = "development";
      delete env.WORKSHOP_NOTE_PREVIEW;
      expect(allowDraftNotes()).toBe(false);
    } finally {
      if (previousNodeEnv === undefined) {
        delete env.NODE_ENV;
      } else {
        env.NODE_ENV = previousNodeEnv;
      }
      if (previousPreview === undefined) {
        delete env.WORKSHOP_NOTE_PREVIEW;
      } else {
        env.WORKSHOP_NOTE_PREVIEW = previousPreview;
      }
    }
  });

  test("requires a date and content for publication", () => {
    expect(noteIsVisible({ ...versusNote, status: "published", publishedAt: undefined })).toBe(false);
    expect(noteIsVisible({
      ...versusNote,
      status: "published",
      publishedAt: "2026-12-11",
      blocks: [],
    })).toBe(false);
  });
});

const hasArticle = versusNote.status === "published" || process.env.WORKSHOP_NOTE_PREVIEW === "1";

test("keeps the draft article unavailable to the public", async ({ page }) => {
  test.skip(hasArticle, "The article is visible in this environment.");

  expect((await page.goto("/notes/versus"))?.status()).toBe(404);
  await page.goto("/");
  await expect(page.locator('a[href="/notes/versus"]')).toHaveCount(0);
  await expect(page.locator("#notebook .notebook-entry")).toHaveCount(0);
  const slip = page.locator("#notebook .notebook-empty");
  await expect(slip).toBeVisible();
  await expect(slip).toContainText("Saving this corner for how things were actually made.");
  await expect(slip.locator("a")).toHaveCount(0);
});

test("returns 404 for unknown notes and the notes index", async ({ page }) => {
  expect((await page.goto("/notes/unknown-note"))?.status()).toBe(404);
  expect((await page.goto("/notes"))?.status()).toBe(404);
});

test("opens the Versus reader from one Notebook entry", async ({ page }) => {
  test.skip(!hasArticle, "The article requires publication or development preview.");

  await page.goto("/");
  await expect(page.locator("#notebook .notebook-entry")).toHaveCount(1);
  await expect(page.locator("#notebook .notebook-empty")).toHaveCount(0);
  await expect(page.locator("#notebook details")).toHaveCount(0);
  const link = page.locator("#notebook-versus-link");
  await expect(link).toHaveAttribute("href", "/notes/versus");
  await link.click();

  await expect(page).toHaveURL(/\/notes\/versus$/);
  await expect(page.locator("article").getByRole("heading", { level: 1 })).toHaveText(versusNote.title);
  await expect(page).toHaveTitle(`${versusNote.title} — Mirza`);
  await expect(page.locator(".xray-canvas-layer, .entrance-stage")).toHaveCount(0);
});

test("restores the Notebook origin after a reading round trip", async ({ page }) => {
  test.skip(!hasArticle, "The article requires publication or development preview.");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const future = page.locator('#table [data-assemble="salaread"]').getByRole("button", { name: "Future", exact: true });
  await future.click();
  await expect(future).toHaveAttribute("aria-pressed", "true");
  const origin = page.locator("#notebook-versus-link");
  await origin.scrollIntoViewIfNeeded();
  const scrollY = await page.evaluate(() => window.scrollY);
  await origin.click();

  await expect(page).toHaveURL(/\/notes\/versus$/);
  await page.getByRole("link", { name: "Back to Notebook", exact: true }).first().click();

  await expect(origin).toBeFocused();
  await expect(future).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate((savedY) => Math.abs(window.scrollY - savedY), scrollY)).toBeLessThan(3);
  await expect(page.locator(".entrance-stage")).toBeHidden();
});

test("Versus and Notebook share a canonical article; Versus return restores its link", async ({ page }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const story = page.locator("#versus-story-link");
  await expect(story).toHaveText("Read how Versus grew");
  await expect(story).toHaveAttribute("href", "/notes/versus");
  await page.locator('[data-assemble="versus"]').getByRole("button", { name: "Ranking", exact: true }).click();
  await story.click();
  await page.getByRole("link", { name: "Back to Versus", exact: true }).first().click();
  await expect(story).toBeFocused();
  await expect(page.locator('[data-assemble="versus"]').getByRole("button", { name: "Ranking", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("restores the selected X-Ray specimen after a reading round trip", async ({ page }) => {
  test.skip(!hasArticle, "The article requires publication or development preview.");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("button", { name: "Enter X-Ray", exact: true }).click();
  const specimen = page.getByRole("tab", { name: /This website/ });
  await specimen.click();
  await expect(specimen).toHaveAttribute("aria-selected", "true");

  const origin = page.locator("#notebook-versus-link");
  await origin.scrollIntoViewIfNeeded();
  const scrollY = await page.evaluate(() => window.scrollY);
  await origin.click();

  await expect(page).toHaveURL(/\/notes\/versus$/);
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-mode", "editorial");
  await expect(page.locator(".xray-canvas-layer")).toHaveCount(0);
  await page.getByRole("link", { name: "Back to Notebook", exact: true }).first().click();

  await expect(html).toHaveAttribute("data-mode", "xray");
  await expect(specimen).toHaveAttribute("aria-selected", "true");
  await expect(origin).toBeFocused();
  await expect.poll(() => page.evaluate((savedY) => Math.abs(window.scrollY - savedY), scrollY)).toBeLessThan(3);

  await page.reload();
  await expect(html).toHaveAttribute("data-mode", "editorial");
  await expect(page.getByRole("button", { name: "Present", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("restores each workshop history entry after two reading trips", async ({ page }) => {
  test.skip(!hasArticle, "The article requires publication or development preview.");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const html = page.locator("html");
  const origin = page.locator("#notebook-versus-link");
  const backToNotebook = page.getByRole("link", { name: "Back to Notebook", exact: true }).first();
  const future = page.locator('#table [data-assemble="salaread"]').getByRole("button", { name: "Future", exact: true });
  const specimen = page.getByRole("tab", { name: /This website/ });
  const scrollY = () => page.evaluate(() => window.scrollY);
  const expectScroll = (savedY: number) =>
    expect.poll(async () => Math.abs(await scrollY() - savedY)).toBeLessThan(3);

  await future.click();
  await origin.scrollIntoViewIfNeeded();
  const editorialY = await scrollY();
  await origin.press("Enter");
  await expect(page).toHaveURL(/\/notes\/versus$/);
  await backToNotebook.click();
  await expect(page).toHaveURL(/\/#notebook$/);

  await page.getByRole("contentinfo").getByRole("button", { name: "Enter X-Ray", exact: true }).click();
  await specimen.click();
  await origin.scrollIntoViewIfNeeded();
  const xrayY = await scrollY();
  expect(Math.abs(xrayY - editorialY)).toBeGreaterThan(3);
  await origin.click();
  await expect(page).toHaveURL(/\/notes\/versus$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/#notebook$/);
  await expect(html).toHaveAttribute("data-mode", "xray");
  await expect(specimen).toHaveAttribute("aria-selected", "true");
  await expectScroll(xrayY);

  await page.goBack();
  await expect(page).toHaveURL(/\/notes\/versus$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(html).toHaveAttribute("data-mode", "editorial");
  await expect(future).toHaveAttribute("aria-pressed", "true");
  await expect(origin).toBeFocused();
  await expectScroll(editorialY);

  await page.goForward();
  await expect(page).toHaveURL(/\/notes\/versus$/);
  await backToNotebook.click();
  await expect(page).toHaveURL(/\/#notebook$/);
  await expect(html).toHaveAttribute("data-mode", "editorial");
  await expect(future).toHaveAttribute("aria-pressed", "true");
  await expect(origin).toBeFocused();
  await expectScroll(editorialY);
});

test("keeps changes made to a returned workshop entry through browser history", async ({ page }) => {
  test.skip(!hasArticle, "The article requires publication or development preview.");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const origin = page.locator("#notebook-versus-link");
  const past = page.getByRole("button", { name: "Past", exact: true });
  await origin.click();
  await expect(page).toHaveURL(/\/notes\/versus$/);
  await page.getByRole("link", { name: "Back to Notebook", exact: true }).first().click();
  await expect(origin).toBeFocused();

  await past.click();
  await expect(past).toHaveAttribute("aria-pressed", "true");
  const updatedScroll = await page.evaluate(() => {
    window.scrollTo({ top: 120, behavior: "instant" });
    const scrollY = window.scrollY;
    window.history.back();
    return scrollY;
  });
  expect(updatedScroll).toBe(120);
  await expect(page).toHaveURL(/\/notes\/versus$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/#notebook$/);
  await expect(past).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(120);

  await page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/#about$/);
  await page.getByRole("contentinfo").getByRole("button", { name: "Enter X-Ray", exact: true }).click();
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-mode", "xray");
  await page.goBack();
  await expect(page).toHaveURL(/\/#notebook$/);
  await expect(html).toHaveAttribute("data-mode", "editorial");
  await expect(past).toHaveAttribute("aria-pressed", "true");
});

test("restores the X-Ray Notebook fragment when going Back from the reader", async ({ page }) => {
  test.skip(!hasArticle, "The article requires publication or development preview.");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("button", { name: "Enter X-Ray", exact: true }).click();
  const specimen = page.getByRole("tab", { name: /This website/ });
  await specimen.click();
  await page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link", { name: "Notebook", exact: true }).click();
  await expect(page).toHaveURL(/\/#notebook$/);

  const origin = page.locator("#notebook-versus-link");
  await origin.click();
  await expect(page).toHaveURL(/\/notes\/versus$/);
  await expect(page.locator("article").getByRole("heading", { name: versusNote.title, level: 1, exact: true })).toBeVisible();
  await page.goBack();

  await expect(page).toHaveURL(/\/#notebook$/);
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(specimen).toHaveAttribute("aria-selected", "true");
  await expect(origin).toBeFocused();
});

test("restores the reader and its return context after visiting its top fragment", async ({ page }) => {
  test.skip(!hasArticle, "The article requires publication or development preview.");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("button", { name: "Enter X-Ray", exact: true }).click();
  const specimen = page.getByRole("tab", { name: /This website/ });
  await specimen.click();
  const origin = page.locator("#notebook-versus-link");
  await origin.click();

  const article = page.locator("article").getByRole("heading", { name: versusNote.title, level: 1, exact: true });
  const backToNotebook = page.getByRole("link", { name: "Back to Notebook", exact: true }).first();
  await expect(page).toHaveURL(/\/notes\/versus$/);
  await expect(article).toBeVisible();
  await page.getByRole("link", { name: "Back to the top", exact: true }).click();
  await expect(page).toHaveURL(/\/notes\/versus#article-title$/);
  await backToNotebook.click();
  await expect(origin).toBeFocused();
  await page.goBack();

  await expect(page).toHaveURL(/\/notes\/versus#article-title$/);
  await expect(article).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");
  await page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link", { name: "Notebook", exact: true }).click();
  await expect(page).toHaveURL(/\/#notebook$/);
  await expect(origin).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/notes\/versus#article-title$/);
  await expect(article).toBeVisible();

  await backToNotebook.click();
  await expect(page).toHaveURL(/\/#notebook$/);
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(specimen).toHaveAttribute("aria-selected", "true");
  await expect(origin).toBeFocused();
});

test("restores a known home mode across fragments before any reading trip", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const html = page.locator("html");
  const footer = page.getByRole("contentinfo");
  const navigation = page.getByRole("navigation", { name: "Main", exact: true });
  await footer.getByRole("button", { name: "Enter X-Ray", exact: true }).click();
  const specimen = page.getByRole("tab", { name: /This website/ });
  await specimen.click();
  await navigation.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/#about$/);
  await navigation.getByRole("link", { name: "Notebook", exact: true }).click();
  await expect(page).toHaveURL(/\/#notebook$/);
  await footer.getByRole("button", { name: "Exit X-Ray", exact: true }).click();
  await expect(html).toHaveAttribute("data-mode", "editorial");

  await page.goBack();
  await expect(page).toHaveURL(/\/#about$/);
  await expect(html).toHaveAttribute("data-mode", "xray");
  await expect(specimen).toHaveAttribute("aria-selected", "true");
});

test("opens the reader when randomUUID is unavailable", async ({ page }) => {
  test.skip(!hasArticle, "The article requires publication or development preview.");

  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window.crypto, "randomUUID", { configurable: true, value: undefined });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const origin = page.locator("#notebook-versus-link");
  await origin.press("Enter");
  await expect(page).toHaveURL(/\/notes\/versus$/);
  await expect(page.getByRole("heading", { name: versusNote.title, exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Back to Notebook", exact: true }).first().click();
  await expect(origin).toBeFocused();
  expect(pageErrors).toEqual([]);
});

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`reserves space for the article figure at ${viewport.width}px`, async ({ page }) => {
    test.skip(!hasArticle, "The article requires publication or development preview.");

    const figureBlock = versusNote.blocks.find((block) => block.type === "figure");
    if (!figureBlock) throw new Error("The Versus note needs a figure for this test.");

    const matchesImage = (url: URL) =>
      url.pathname === figureBlock.src ||
      (url.pathname === "/_next/image" && url.searchParams.get("url") === figureBlock.src);
    const loadImage = Promise.withResolvers<void>();
    await page.setViewportSize(viewport);
    await page.route(matchesImage, async (route) => {
      await loadImage.promise;
      await route.continue();
    });

    const figure = page.locator(".article-prose figure").first();
    const image = figure.locator("img");
    const measure = () => figure.evaluate((element) => {
      const img = element.querySelector("img")!;
      const heading = element.parentElement!.querySelector("figure ~ h2")!;
      return {
        imageWidth: img.getBoundingClientRect().width,
        imageHeight: img.getBoundingClientRect().height,
        figureHeight: element.getBoundingClientRect().height,
        headingTop: heading.getBoundingClientRect().top + window.scrollY,
      };
    });
    const imageRequested = page.waitForRequest((request) => matchesImage(new URL(request.url())));

    let before;
    try {
      await page.goto("/notes/versus", { waitUntil: "domcontentloaded" });
      await figure.scrollIntoViewIfNeeded();
      await imageRequested;
      await page.evaluate(() => document.fonts.ready);
      before = await measure();
    } finally {
      loadImage.resolve();
    }

    await image.evaluate((img) => (img as HTMLImageElement).decode());
    expect(before).toEqual(await measure());
    expect(before.imageWidth).toBeGreaterThan(0);
    expect(before.imageHeight).toBeGreaterThan(0);
  });
}

test.describe("reading without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("opens the note from the Notebook and links back to it", async ({ page }) => {
    test.skip(!hasArticle, "The article requires publication or development preview.");

    await page.goto("/#notebook");
    await page.locator("#notebook-versus-link").click();
    await expect(page.getByRole("heading", { level: 1, name: versusNote.title })).toBeVisible();
    await expect(page.locator(".article-prose p").first()).toBeVisible();

    const back = page.getByRole("link", { name: "Back to Notebook", exact: true });
    await expect(back).toHaveCount(2);
    await back.first().click();
    await expect(page).toHaveURL(/\/#notebook$/);
  });
});

test("direct article has a safe fallback and real homepage navigation", async ({ page }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");

  await page.goto("/notes/versus");
  const back = page.getByRole("link", { name: "Back to Notebook", exact: true }).first();
  await expect(back).toHaveAttribute("href", "/#notebook");
  await expect(
    page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link", { name: "Notebook", exact: true }),
  ).toHaveAttribute("href", "/#notebook");
  await back.click();
  await expect(page).toHaveURL(/\/#notebook$/);
  await expect(page.locator("#notebook")).toBeInViewport();
});

test("native Back restores Notebook and a new tab receives an independent reader", async ({ page, context }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const link = page.locator("#notebook-versus-link");
  await link.click();
  await expect(page).toHaveURL(/\/notes\/versus$/);
  await page.goBack();
  await expect(link).toBeFocused();

  const newTabPromise = context.waitForEvent("page");
  await link.click({ modifiers: ["ControlOrMeta"] });
  const newTab = await newTabPromise;
  await newTab.waitForLoadState();
  await expect(newTab).toHaveURL(/\/notes\/versus$/);
  await expect(newTab.getByRole("link", { name: "Back to Notebook", exact: true }).first()).toHaveAttribute(
    "href",
    "/#notebook",
  );
  await newTab.close();
});

test("article and its navigation work without JavaScript", async ({ browser, baseURL }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");

  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const reader = await context.newPage();
    await reader.goto("/notes/versus");
    await expect(reader.getByRole("article").getByRole("heading", { level: 1 })).toHaveText(versusNote.title);
    await expect(reader.locator(".article-prose p").first()).toBeVisible();
    await reader.getByRole("link", { name: "Back to Notebook", exact: true }).first().click();
    await expect(reader).toHaveURL(/\/#notebook$/);
    await expect(reader.locator("#notebook-versus-link")).toBeVisible();
  } finally {
    await context.close();
  }
});

test("X-Ray Notebook reading restores its mode and selected specimen", async ({ page }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("button", { name: "Enter X-Ray", exact: true }).click();
  await page.getByRole("tab", { name: /Salaread/ }).click();
  await page.locator("#notebook-versus-link").click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");
  await page.getByRole("link", { name: "Back to Notebook", exact: true }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(page.getByRole("tab", { name: /Salaread/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#notebook-versus-link")).toBeFocused();
  await expect(page.locator(".xray-cycle-toggle")).toHaveAttribute("aria-pressed", "true");
});

test("reader code blocks use a distinct surface from the page ground", async ({ page }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");

  await page.goto("/notes/versus");
  const backgrounds = await page.evaluate(() => {
    const pre = document.createElement("pre");
    pre.innerHTML = "<code>const rating = 1600;</code>";
    document.querySelector(".article-prose")?.appendChild(pre);
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const preBg = getComputedStyle(pre).backgroundColor;
    pre.remove();
    return { bodyBg, preBg };
  });
  expect(backgrounds.preBg).not.toBe(backgrounds.bodyBg);
});

test("website-origin X-Ray exit restores website focus and scroll after a Notebook reading round trip", async ({ page }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "This website: Show underneath — enter X-Ray", exact: true });
  await trigger.scrollIntoViewIfNeeded();
  const entryY = await page.evaluate(() => window.scrollY);
  await trigger.click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");

  const origin = page.locator("#notebook-versus-link");
  await origin.click();
  await expect(page).toHaveURL(/\/notes\/versus$/);
  await page.getByRole("link", { name: "Back to Notebook", exact: true }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(origin).toBeFocused();

  await page.getByRole("banner").getByRole("button", { name: "Exit X-Ray", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");
  await expect(trigger).toBeFocused();
  await expect.poll(async () => Math.abs(await page.evaluate(() => window.scrollY) - entryY)).toBeLessThan(3);
});

test("Metro completion persists across a reading round trip without stealing focus from the reading origin", async ({ page }) => {
  test.skip(!hasArticle, "Enable the development note preview for this journey.");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const toy = page.locator('[data-assemble="metro"]');
  const skip = toy.getByRole("button", { name: "Skip stop", exact: true });
  for (let i = 0; i < 4; i++) {
    await skip.click();
  }
  await expect(toy.getByRole("status")).toContainText("Route complete");
  await expect(toy.getByRole("button", { name: "Start again", exact: true })).toBeVisible();

  const origin = page.locator("#notebook-versus-link");
  await origin.click();
  await expect(page).toHaveURL(/\/notes\/versus$/);
  await page.getByRole("link", { name: "Back to Notebook", exact: true }).first().click();
  await expect(origin).toBeFocused();
  await expect(toy.getByRole("status")).toContainText("Route complete");
  await expect(toy.getByRole("button", { name: "Start again", exact: true })).toBeVisible();
  await expect(toy.getByRole("textbox")).toBeDisabled();
});
