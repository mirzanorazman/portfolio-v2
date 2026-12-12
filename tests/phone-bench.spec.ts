import { expect, test, type Page } from "@playwright/test";
import { markTeardownSeen, veil } from "./helpers";

test.use({ viewport: { width: 390, height: 844 } });

/** The entrance has been seen, so the table is laid and still when the page loads. */
async function seeTableSettled(page: Page) {
  await page.addInitScript(() => {
    window.sessionStorage.setItem("workshop:entrance-seen:v1", "true");
  });
}

test("the phone bench sits objects at their own widths and sides", async ({ page }) => {
  await seeTableSettled(page);
  await page.goto("/");
  const table = page.locator(".worktable-grid");
  const box = await table.boundingBox();
  const photo = await page.locator('[data-assemble="photo:annapurna"]').boundingBox();
  const salaread = await page.locator('[data-assemble="salaread"]').boundingBox();
  const metro = await page.locator('[data-assemble="metro"]').boundingBox();
  expect(photo!.width / box!.width).toBeCloseTo(0.74, 1);
  expect(photo!.x + photo!.width).toBeCloseTo(box!.x + box!.width, 0); // pushed right
  expect(salaread!.x).toBeCloseTo(box!.x, 0); // left
  expect(metro!.x + metro!.width).toBeCloseTo(box!.x + box!.width, 0); // right
});

test("no laid object covers a control on the phone bench", async ({ page }) => {
  await seeTableSettled(page);
  await page.goto("/");
  const controls = page.locator(".worktable-grid :is(a, button, input)");
  for (const control of await controls.all()) {
    await control.scrollIntoViewIfNeeded();
    // The centre and all four corners, inset (2px plus tilt allowance), must belong to the control or the surface it sits on.
    const covered = await control.evaluate((el) => {
      const r = el.getBoundingClientRect();
      // Objects here are tilted a few degrees, so a bounding box's corners can fall just outside the control
      // itself; pull the corners in by 2px plus the room a 3 degree tilt takes.
      const dx = 2 + r.height * 0.06;
      const dy = Math.min(2 + r.width * 0.06, r.height / 2 - 1);
      const points = [
        [r.left + r.width / 2, r.top + r.height / 2],
        [r.left + dx, r.top + dy],
        [r.right - dx, r.top + dy],
        [r.left + dx, r.bottom - dy],
        [r.right - dx, r.bottom - dy],
      ];
      return points.some(([x, y]) => {
        const top = document.elementFromPoint(x, y);
        // A tilted control's bounding box corners can land on the surface it sits on (an ancestor); that is
        // not a cover. Anything else answering there is another object laid over it.
        return !(top && (top === el || el.contains(top) || top.contains(el)));
      });
    });
    expect(covered, (await control.textContent()) ?? "control").toBe(false);
  }
});

test("the phone bench never scrolls sideways at 320px", async ({ page }) => {
  await seeTableSettled(page);
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("the phone bench is scoped to phones: 800px keeps the desktop-ish lay", async ({ page }) => {
  await seeTableSettled(page);
  await page.setViewportSize({ width: 800, height: 1000 });
  await page.goto("/");
  const box = await page.locator(".worktable-grid").boundingBox();
  const photo = await page.locator('[data-assemble="photo:annapurna"]').boundingBox();
  expect(Math.abs(photo!.width / box!.width - 0.74)).toBeGreaterThan(0.05);
  expect(await page.locator(".photo-print").evaluate((el) => getComputedStyle(el).rotate)).toBe("none");
  expect(await page.locator(".website-object").evaluate((el) => getComputedStyle(el).rotate)).toBe("none");
});

test("the strip appears once the table heading scrolls away and rings the object on screen", async ({ page }) => {
  await seeTableSettled(page);
  await page.goto("/");
  const strip = page.getByRole("navigation", { name: "Where you are on the table" });
  await expect(strip).toBeHidden();
  await page.locator('[data-assemble="salaread"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 120));
  await expect(strip).toBeVisible();
  await expect(strip.getByRole("button", { name: "Jump to Salaread" })).toHaveAttribute("aria-current", "location");
  await expect(page.locator("html")).toHaveAttribute("data-table-at", "salaread");
});

test("tapping a strip cell jumps to its object", async ({ page }) => {
  await seeTableSettled(page);
  await page.emulateMedia({ reducedMotion: "reduce" }); // instant jump keeps the test exact
  await page.goto("/");
  await page.locator('[data-assemble="photo:annapurna"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 160)); // far enough that the heading has left and the strip is up
  await page.getByRole("button", { name: "Jump to KL Metro Typing" }).click();
  const top = await page.locator('[data-assemble="metro"]').evaluate((el) => el.getBoundingClientRect().top);
  expect(top).toBeCloseTo(52, -1);
});

test("the strip is desktop-free and X-Ray-free", async ({ page }) => {
  await seeTableSettled(page);
  await markTeardownSeen(page); // the quick veil, not the first-entry teardown overlay
  await page.goto("/");
  const strip = page.getByRole("navigation", { name: "Where you are on the table" });
  await page.locator('[data-assemble="salaread"]').scrollIntoViewIfNeeded();
  await expect(strip).toBeVisible();
  await page.getByRole("button", { name: /Show underneath/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
  await expect(veil(page)).toHaveAttribute("data-active", "false");
  await expect(strip).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveAttribute("data-table-at", /.*/);
  // back in Editorial at desktop width the strip is never shown
  await page.getByRole("button", { name: /Exit X-Ray/ }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "editorial");
  await expect(veil(page)).toHaveAttribute("data-active", "false");
  await expect(strip).toHaveCount(1); // Editorial is back, so hidden below means hidden, not missing
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('[data-assemble="salaread"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 120));
  await expect(strip).toBeHidden();
});

test("every table title shows in full in the strip, and desktop publishes nothing", async ({ page }) => {
  await seeTableSettled(page);
  await page.goto("/");
  const strip = page.getByRole("navigation", { name: "Where you are on the table" });
  await page.locator('[data-assemble="salaread"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 120));
  await expect(strip).toBeVisible();
  const clipped = await strip.locator(".table-strip-title > span").evaluateAll((spans) =>
    spans.filter((span) => span.scrollWidth > span.clientWidth + 0.5).map((span) => span.textContent),
  );
  expect(clipped).toEqual([]);
  const title = await strip.locator(".table-strip-title").boundingBox();
  expect(title!.x + title!.width).toBeLessThanOrEqual(390);
  await expect(page.locator("html")).toHaveAttribute("data-table-at", /.+/); // it was publishing on the phone
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("html")).not.toHaveAttribute("data-table-at", /.*/);
});

test("on a phone the website map draws this stack, not the desktop table", async ({ page }) => {
  await seeTableSettled(page);
  await page.goto("/");
  const map = page.locator("#website-map");
  const cell = (key: string) => map.locator(`[data-wire-key="${key}"]`).boundingBox();
  const [versus, photo, salaread, metro] = await Promise.all(["versus", "photo:annapurna", "salaread", "metro"].map(cell));
  expect(photo!.y).toBeGreaterThan(versus!.y);
  expect(salaread!.y).toBeGreaterThan(photo!.y);
  expect(metro!.x).toBeGreaterThan(salaread!.x);
});

test("the map rings the object the strip says you are on", async ({ page }) => {
  await seeTableSettled(page);
  await page.goto("/");
  await page.locator('[data-assemble="metro"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 120));
  await expect(page.locator("html")).toHaveAttribute("data-table-at", "metro");
  await expect
    .poll(() => page.locator('#website-map [data-wire-key="metro"]').evaluate((el) => getComputedStyle(el).outlineColor))
    .toBe("rgb(198, 76, 49)");
});

// The entrance has to play in these, so none of them marks it seen.
test.describe("phone entrance and once-per-visit reveals", () => {
  test("on a phone the entrance draws the narrow plan", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".entrance-drawing--phone")).toBeVisible();
    await expect(page.locator(".entrance-drawing--table")).toBeHidden();
  });

  test("objects below the fold arrive as they scroll in, once", async ({ page }) => {
    await page.goto("/");
    await page.locator(".entrance-stage").waitFor({ state: "hidden" });
    const metro = page.locator('[data-assemble="metro"]');
    await expect(metro).toHaveAttribute("data-phone-reveal", "pending");
    await metro.scrollIntoViewIfNeeded();
    await expect(metro).not.toHaveAttribute("data-phone-reveal", "pending");
    await page.reload();
    await expect(metro).not.toHaveAttribute("data-phone-reveal", /.*/); // same session: settled
  });

  test("keyboard focus reveals a pending object at once", async ({ page }) => {
    await page.goto("/");
    const metro = page.locator('[data-assemble="metro"]');
    await expect(metro).toHaveAttribute("data-phone-reveal", "pending");
    await page.locator('[data-assemble="metro"] input').focus({ timeout: 2000 });
    await expect(metro).toHaveAttribute("data-phone-reveal", "visible");
  });

  test("skipping the entrance leaves the phone bench settled", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".entrance-stage")).toBeVisible(); // the entrance really started
    await page.getByRole("button", { name: /Skip entrance/ }).click();
    await expect(page.locator(".entrance-stage")).toBeHidden();
    await expect(page.locator('[data-phone-reveal="pending"]')).toHaveCount(0);
  });

  test("widening past 540px resolves pending reveals", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-phone-reveal="pending"]').first()).toBeAttached();
    await page.setViewportSize({ width: 800, height: 844 });
    await expect(page.locator('[data-phone-reveal="pending"]')).toHaveCount(0);
    await expect(page.locator("[data-phone-reveal]")).toHaveCount(0);
  });

  test("a pending object's parts and tick wait in their start pose", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-assemble="metro"]')).toHaveAttribute("data-phone-reveal", "pending");
    const stage = await page.locator(".metro-stage").evaluate((el) => {
      const style = getComputedStyle(el);
      return { translate: style.translate, rotate: style.rotate };
    });
    expect(stage).toEqual({ translate: "0px 10px", rotate: "1deg" });
    await expect(page.locator('[data-assemble="website"]')).toHaveAttribute("data-phone-reveal", "pending");
    const tick = await page.locator(".website-here").evaluate((el) => getComputedStyle(el, "::before").scale);
    expect(tick).toBe("0 1");
  });

  test("reduced motion fades phone reveals without travel", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const metro = page.locator('[data-assemble="metro"]');
    await expect(metro).toHaveAttribute("data-phone-reveal", "pending"); // first visit still arms the fade
    await metro.scrollIntoViewIfNeeded();
    const { translate, rotate } = await metro.evaluate((el) => {
      const style = getComputedStyle(el);
      return { translate: style.translate, rotate: style.rotate };
    });
    expect([translate, rotate]).toEqual(["none", "none"]);
  });
});

test("a focused control under the paper strip scrolls clear of it", async ({ page }) => {
  await seeTableSettled(page);
  await page.goto("/");
  const control = page.locator('[data-assemble="metro"] :is(a, button)').first();
  await page.locator('[data-assemble="salaread"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 200));
  await expect(page.getByRole("navigation", { name: "Where you are on the table" })).toBeVisible();
  // Put the control above the viewport, then focus it: the browser scrolls it back in, past the strip.
  await control.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY + 300));
  await control.focus();
  // The page scrolls smoothly; wait for it to land.
  await expect.poll(() => control.evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBeGreaterThanOrEqual(40);
});
