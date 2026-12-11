import { expect, test } from "@playwright/test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { notebookEntries, photoStudy, projectById, projects, salareadViews, tableFragment } from "../src/content/workshop";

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

test("every media path is a plain slug that exists in public/", () => {
  // `next dev` serves paths like "Dark@2x.png" that `next start` 404s, so the
  // in-browser image checks above cannot catch a filename that breaks in production.
  const sources = [photoStudy.src, ...projects.flatMap((project) => project.media?.map((item) => item.src) ?? [])];
  expect(sources.length).toBeGreaterThan(0);
  for (const src of sources) {
    expect(src, src).toMatch(/^\/images\/[a-z0-9-]+(\/[a-z0-9-]+)*\.(png|jpe?g|webp|avif|svg)$/);
    expect(existsSync(join(process.cwd(), "public", src)), `${src} is missing from public/`).toBe(true);
  }
});

test("KL Metro Typing responds to lowercase typing, tolerates typos + backspace, and moves the train", async ({ page }) => {
  await page.goto("/");
  const metro = page.locator('#table [data-assemble="metro"]');
  const input = metro.getByRole("textbox", { name: /^Type the station name shown: / });
  const train = metro.getByTestId("train");

  await expect(input).toHaveAccessibleName("Type the station name shown: KL SENTRAL");
  await expect(train).toHaveAttribute("data-stop-index", "0");
  await input.fill("kl sentrX");
  await expect(metro.getByText("Check spelling")).toBeVisible();
  await input.fill("kl sentral");
  await expect(train).toHaveAttribute("data-stop-index", "1");
  await expect(input).toHaveValue("");
  await expect(input).toHaveAccessibleName("Type the station name shown: MASJID JAMEK");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("project dialogs render real screenshots and live app link without broken images", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Notes on KL Metro Typing", exact: true }).click();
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

  await page.getByRole("button", { name: "Notes on Versus", exact: true }).click();
  const versusDialog = page.getByRole("dialog", { name: "Versus", exact: true });
  const versusImg = versusDialog.locator(".dialog-media-stage img");
  await expect.poll(() => versusImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await versusDialog.getByRole("button", { name: "Close details", exact: true }).click();
});

test("project dialog keeps its content mounted while its exit transition runs", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Notes on Versus", exact: true }).click();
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
  const trigger = page.getByRole("button", { name: "Notes on Versus", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Versus", exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Making note", { exact: true })).toBeVisible();
  const heading = dialog.getByRole("heading", { level: 2 });
  const close = dialog.getByRole("button", { name: "Close details", exact: true });
  await expect(heading).toBeFocused();
  await expect(close).not.toBeFocused();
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
    const trigger = page.getByRole("button", { name: `Notes on ${project.title}`, exact: true });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: project.title, exact: true });
    await expect(dialog).toBeVisible();
    for (const text of [project.summary, project.status, project.makingNote]) {
      await expect(dialog.getByText(text, { exact: true })).toBeVisible();
    }
    if (project.updated) {
      await expect(dialog.locator(".dialog-status")).toContainText(`Updated ${project.updated}`);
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
    const trigger = page.getByRole("button", { name: `${photoStudy.alt} — photo caption`, exact: true });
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

test("a missing photograph keeps a readable photograph placeholder", async ({ page }) => {
  await page.route(
    (url) => url.pathname === photoStudy.src || url.searchParams.get("url") === photoStudy.src,
    (route) => route.abort(),
  );
  await page.goto("/");
  await expect(page.getByRole("img", { name: "Photo placeholder", exact: true })).toBeVisible();
  await expect(page.getByText("Room for a photograph.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: `${photoStudy.alt} — photo caption`, exact: true })).toBeEnabled();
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

function contrastRatio(fg: number[], bg: number[]) {
  const lum = ([r, g, b]: number[]) => {
    const [lr, lg, lb] = [r, g, b].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
  };
  const [a, b] = [lum(fg), lum(bg)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

for (const { width, height, floor } of [
  { width: 1440, height: 900, floor: 10 },
  { width: 1024, height: 768, floor: 10 },
  { width: 390, height: 844, floor: 11 },
  { width: 320, height: 700, floor: 11 },
]) {
  test(`table labels render at ${floor}px or more at ${width}px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator('#table [data-assemble="metro"]')).toBeVisible();
    const undersized = await page.locator("#table").evaluate((table, min) => {
      const found: string[] = [];
      const walker = document.createTreeWalker(table, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const el = node.parentElement;
        if (!node.textContent?.trim() || !el || el.closest(".visually-hidden")) continue;
        const style = getComputedStyle(el);
        if (style.display === "none" || el.getClientRects().length === 0) continue;
        // SVG text scales with its viewBox, so measure what is actually drawn.
        const scale = el instanceof SVGGraphicsElement ? el.getScreenCTM()?.a ?? 1 : 1;
        const size = parseFloat(style.fontSize) * scale;
        if (size < min - 0.01) found.push(`${node.textContent.trim()} (${size.toFixed(1)}px)`);
      }
      return found;
    }, floor);
    expect(undersized).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("narrow rails show station codes instead of shrinking the names", async ({ page }) => {
  const metro = page.locator('#table [data-assemble="metro"]');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(metro.locator(".rail-label-name").first()).toBeVisible();
  await expect(metro.locator(".rail-label-code").first()).toBeHidden();

  await page.setViewportSize({ width: 320, height: 700 });
  await expect(metro.locator(".rail-label-code").first()).toHaveText("KJ15");
  await expect(metro.locator(".rail-label-code").first()).toBeVisible();
  await expect(metro.locator(".rail-label-name").first()).toBeHidden();
});

test("KL Metro rail labels and the input placeholder meet readable contrast", async ({ page }) => {
  await page.goto("/");
  const metro = page.locator('#table [data-assemble="metro"]');
  const rgb = (value: string) => (value.match(/\d+/g) ?? []).slice(0, 3).map(Number);
  for (const label of await metro.locator(".rail-label:not(.rail-label-active)").all()) {
    const color = await label.evaluate((el) => getComputedStyle(el).color);
    expect(contrastRatio(rgb(color), [0xdc, 0xe6, 0xed])).toBeGreaterThanOrEqual(4.5);
  }
  const input = metro.locator(".metro-input");
  const placeholder = await input.evaluate((el) => getComputedStyle(el, "::placeholder").color);
  const field = await input.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(contrastRatio(rgb(placeholder), rgb(field))).toBeGreaterThanOrEqual(4.5);
});

test("in-object switches take a 24px target, and 32px or more on touch with a 16px metro field", async ({ page, browser, baseURL }) => {
  const switches = ".scorecard-tab, .scorecard-next, .salaread-pill";
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  for (const control of await page.locator(switches).all()) {
    expect((await control.boundingBox())?.height).toBeGreaterThanOrEqual(24);
  }

  const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, baseURL });
  try {
    const touch = await context.newPage();
    await touch.goto("/");
    expect(await touch.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
    for (const control of await touch.locator(switches).all()) {
      await control.scrollIntoViewIfNeeded();
      // The pill keeps its small face; the hit area reaches past it.
      const reach = await control.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const x = box.left + box.width / 2;
        let top = box.top;
        while (top > box.top - 20 && el.contains(document.elementFromPoint(x, top - 1))) top -= 1;
        let bottom = box.bottom;
        while (bottom < box.bottom + 20 && el.contains(document.elementFromPoint(x, bottom))) bottom += 1;
        return bottom - top;
      });
      expect(reach).toBeGreaterThanOrEqual(32);
    }
    await expect(touch.locator(".metro-input")).toHaveCSS("font-size", "16px");
    expect(await touch.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  } finally {
    await context.close();
  }
});

test("a screen that fails to load is drawn as a plan that says what it would show", async ({ page }) => {
  const present = salareadViews.find((view) => view.id === "present")!;
  const versusShot = projectById.versus.media![0];
  await page.route(`**${present.src}`, (route) => route.abort());
  await page.route(`**${versusShot.src}`, (route) => route.abort());
  await page.goto("/");

  const salaread = page.locator('#table [data-assemble="salaread"] [data-missing-screen]');
  await expect(salaread).toContainText("Screen didn’t load");
  await expect(salaread).toContainText(present.alt);

  // The other views still load; the broken one stays drawn when you come back to it.
  await page.getByRole("button", { name: "Past", exact: true }).click();
  await expect(page.locator('#table [data-assemble="salaread"] img')).toBeVisible();
  await page.getByRole("button", { name: "Present", exact: true }).click();
  await expect(salaread).toBeVisible();

  await page.getByRole("button", { name: "Notes on Versus", exact: true }).click();
  const dialogFallback = page.getByRole("dialog").locator("[data-missing-screen]");
  await expect(dialogFallback).toContainText("Screen didn’t load");
  await expect(dialogFallback).toContainText(versusShot.alt);
});

test("About says where Mirza works and links out to LinkedIn and GitHub", async ({ page }) => {
  await page.goto("/");
  const about = page.locator("#about");
  await expect(about).toContainText("Currently at Astro, building software systems across OTT, platform integrations and digital product.");

  const links = about.getByRole("list", { name: "Find Mirza elsewhere" });
  for (const [name, href] of [
    ["LinkedIn", "https://www.linkedin.com/in/mirza-norazman/"],
    ["GitHub", "https://github.com/mirzanorazman"],
  ]) {
    const link = links.getByRole("link", { name, exact: true });
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});

test("↗ only marks links that leave the site", async ({ page }) => {
  await page.goto("/");
  const misused = await page.evaluate(() =>
    [...document.querySelectorAll("button, a")]
      .filter((el) => el.textContent?.includes("↗"))
      .filter((el) => !(el instanceof HTMLAnchorElement && el.target === "_blank"))
      .map((el) => el.textContent?.trim()),
  );
  expect(misused).toEqual([]);
});

test("KL Metro Typing footer links directly to the live Vercel app", async ({ page }) => {
  await page.goto("/");
  const metro = page.locator('#table [data-assemble="metro"]');
  const link = metro.locator(".tile-footer").getByRole("link", { name: /Live at kl-metro-typing\.vercel\.app/ });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", "https://kl-metro-typing.vercel.app");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", /noopener/);
  await expect(link).toHaveAttribute("rel", /noreferrer/);
});

test("KL Metro Typing announces status via role=status without making station letters live", async ({ page }) => {
  await page.goto("/");
  const metro = page.locator('#table [data-assemble="metro"]');
  const status = metro.getByRole("status");
  const input = metro.getByRole("textbox", { name: /^Type the station name shown: / });

  await expect(status).toHaveText("Ready");
  await expect(metro.locator(".station-word")).not.toHaveAttribute("aria-live", /.*/);

  await input.fill("kl sentrX");
  await expect(status).toHaveText("Check spelling");

  await input.fill("kl sentral");
  await expect(status).toContainText("Arrived");
  await expect(status).toContainText("MASJID JAMEK");
});

test("Versus brick copy, KL Metro next letter, and KJ pill meet 4.5:1 contrast", async ({ page }) => {
  await page.goto("/");
  const rgb = (value: string) => (value.match(/\d+/g) ?? []).slice(0, 3).map(Number);

  const versusCopyFg = await page.locator(".versus-copy p").evaluate((el) => getComputedStyle(el).color);
  expect(contrastRatio(rgb(versusCopyFg), [0xbd, 0x45, 0x2e])).toBeGreaterThanOrEqual(4.5);

  const nextCharFg = await page.locator(".station-word .char-next").first().evaluate((el) => getComputedStyle(el).color);
  expect(contrastRatio(rgb(nextCharFg), [0xee, 0xf4, 0xf7])).toBeGreaterThanOrEqual(4.5);

  const pillColors = await page.locator(".metro-kj-pill").evaluate((el) => {
    const style = getComputedStyle(el);
    return { fg: style.color, bg: style.backgroundColor };
  });
  expect(contrastRatio(rgb(pillColors.fg), rgb(pillColors.bg))).toBeGreaterThanOrEqual(4.5);
});

test("Editorial hero omits decorative kickers and section indices while rendering the red-pencil mark", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".intro-kicker")).toHaveCount(0);
  await expect(page.locator(".section-index")).toHaveCount(0);

  const pencilWord = page.locator("h1 .intro-pencil-word");
  await expect(pencilWord).toContainText("tinkering");
  const pencilMark = pencilWord.locator("[data-pencil-mark]");
  await expect(pencilMark).toHaveCount(1);
  await expect(pencilWord.locator("svg.intro-pencil-mark")).toBeVisible();
});

test("Notebook rows show Draft before opening and link directly to related project Notes dialogs", async ({ page }) => {
  await page.goto("/");
  const entries = page.locator("#notebook details");
  for (let i = 0; i < notebookEntries.length; i++) {
    await expect(entries.nth(i)).not.toHaveAttribute("open");
    await expect(entries.nth(i).locator("summary")).toContainText("Draft");
  }

  const first = entries.first();
  await first.locator("summary").click();
  await expect(first).toHaveAttribute("open", "");

  const related = first.locator(".notebook-related");
  for (const title of ["Versus", "Salaread", "KL Metro Typing"]) {
    const button = related.getByRole("button", { name: title, exact: true });
    await expect(button).toBeVisible();
    await button.click();
    const dialog = page.getByRole("dialog", { name: title, exact: true });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Close details", exact: true }).click();
    await expect(dialog).toBeHidden();
  }
});

test("Salaread Notes opens on the active view, places Making note above portrait media, and closes on backdrop click", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  const salaread = page.locator('#table [data-assemble="salaread"]');
  await salaread.getByRole("button", { name: "Notes on Salaread", exact: true }).click();

  const dialog = page.getByRole("dialog", { name: "Salaread", exact: true });
  await expect(dialog).toBeVisible();

  const presentThumb = dialog.locator(".dialog-media-thumb", { hasText: "Present" });
  await expect(presentThumb).toHaveAttribute("aria-pressed", "true");
  await expect(presentThumb).not.toContainText("safe-to-spend model");

  await expect(dialog.locator(".dialog-media-stage")).toHaveAttribute("data-orientation", "portrait");

  const makingBox = await dialog.locator(".dialog-making-note").boundingBox();
  const mediaBox = await dialog.locator(".dialog-media").boundingBox();
  expect(makingBox).not.toBeNull();
  expect(mediaBox).not.toBeNull();
  expect(makingBox!.y).toBeLessThan(mediaBox!.y);

  const dialogBox = await dialog.boundingBox();
  expect(dialogBox).not.toBeNull();
  await page.mouse.click(Math.max(4, dialogBox!.x / 2), Math.max(4, dialogBox!.y / 2));
  await expect(dialog).toBeHidden();

  await salaread.getByRole("button", { name: "Future", exact: true }).click();
  await salaread.getByRole("button", { name: "Notes on Salaread", exact: true }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".dialog-media-thumb", { hasText: "Future" })).toHaveAttribute("aria-pressed", "true");
  await dialog.getByRole("button", { name: "Close details", exact: true }).click();
});

test("Footer shows Last rearranged, Replay entrance, and Enter X-Ray at readable size alongside This website Notes", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer).toContainText("Last rearranged");
  await expect(footer.getByRole("button", { name: "Replay entrance", exact: true })).toBeVisible();
  await expect(footer.getByRole("button", { name: "Enter X-Ray", exact: true })).toBeVisible();

  const footerTextSize = await footer.locator("p").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const footerLinkSize = await footer.getByRole("link", { name: /Back to the top/ }).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(footerTextSize).toBeGreaterThanOrEqual(12);
  expect(footerLinkSize).toBeGreaterThanOrEqual(12);

  await page.getByRole("button", { name: "Notes on This website", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "This website", exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Replay entrance", exact: true })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Replay X-Ray teardown", exact: true })).toBeVisible();
});

test("Editorial headline verbs reveal hover objects above build/shoot and below tinkering without shifting words", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Things I build, shoot, and keep tinkering with.");

  const cases: Array<{ verb: "build" | "shoot" | "tinkering"; placement: "above" | "below" }> = [
    { verb: "build", placement: "above" },
    { verb: "shoot", placement: "above" },
    { verb: "tinkering", placement: "below" },
  ];

  for (const { verb, placement } of cases) {
    const trigger = page.locator(`h1 [data-intro-verb="${verb}"]`);
    const floatEl = trigger.locator(".intro-verb-float");
    await expect(floatEl).toHaveAttribute("aria-hidden", "true");
    await expect(floatEl).toHaveCSS("opacity", "0");

    const beforeWordBox = await trigger.boundingBox();
    expect(beforeWordBox).not.toBeNull();

    await trigger.hover();
    await expect(floatEl).toHaveCSS("opacity", "1");

    const afterWordBox = await trigger.boundingBox();
    const floatBox = await floatEl.boundingBox();
    expect(afterWordBox).not.toBeNull();
    expect(floatBox).not.toBeNull();

    // Hovered word stays stationary; only its child float animates.
    expect(Math.abs(afterWordBox!.x - beforeWordBox!.x)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(afterWordBox!.y - beforeWordBox!.y)).toBeLessThanOrEqual(0.5);

    if (placement === "above") {
      expect(floatBox!.y + floatBox!.height).toBeLessThanOrEqual(afterWordBox!.y + 4);
    } else {
      expect(floatBox!.y).toBeGreaterThanOrEqual(afterWordBox!.y + afterWordBox!.height);
    }

    // Move pointer away and verify clean exit.
    await page.mouse.move(4, 4);
    await expect(floatEl).toHaveCSS("opacity", "0");
  }
});

test("Headline verb hover objects stay calm and static under prefers-reduced-motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const tinkering = page.locator('h1 [data-intro-verb="tinkering"]');
  const floatEl = tinkering.locator(".intro-verb-float");
  const legoTop = tinkering.locator(".intro-lego-top");

  await tinkering.hover();
  await expect(floatEl).toHaveCSS("opacity", "1");
  await expect(legoTop).toHaveCSS("opacity", "1");
  await expect(legoTop).toHaveCSS("animation-name", "none");
});
