import { expect, test, type Page } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MakingOf } from "../src/components/xray/making-of";
import { projects } from "../src/content/workshop";
import { enterFooter, markTeardownSeen, settleInitialEntrance, veil } from "./helpers";

test("the making-of falls back to the project's note when it has no log", () => {
  const html = renderToStaticMarkup(
    createElement(MakingOf, {
      project: { ...projects[0], makingOf: undefined, makingNote: "Only a note." },
      kicker: "Out in the world",
      headingId: "walk-versus",
      onOpenNotes: () => {},
    }),
  );
  expect(html).toContain("Only a note.");
  expect(html).not.toContain('data-testid="xray-making-log"');
  expect(html).toContain('id="walk-versus"');
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test.beforeEach(async ({ page }) => {
    await markTeardownSeen(page);
  });

  async function enterXRayOnPhone(page: Page) {
    await page.goto("/");
    await settleInitialEntrance(page);
    await enterFooter(page).scrollIntoViewIfNeeded();
    await enterFooter(page).tap();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "xray");
    await expect(veil(page)).toHaveAttribute("data-active", "false");
    await expect(page.locator("[data-walk]")).toHaveCount(4);
  }

  test("X-Ray is a walk: one section per project, no tabs, no cycle", async ({ page }) => {
    await enterXRayOnPhone(page);
    await expect(page.getByRole("tab")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Auto-cycle|Start cycle|Pause cycle/ })).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "Where you are underneath" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Where you are on the table" })).toHaveCount(0);
  });

  test("scrolling a section past the line changes the specimen", async ({ page }) => {
    await enterXRayOnPhone(page);
    await page.locator('[data-walk="salaread"]').scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 200));
    await expect(page.getByRole("button", { name: "Jump to Salaread" })).toHaveAttribute("aria-current", "location");
    await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "salaread");
  });

  test("a fling settles on one specimen", async ({ page }) => {
    await enterXRayOnPhone(page);
    // Real time: IntersectionObserver ignores the fake clock.
    const seen = await page.evaluate(async () => {
      const stage = document.querySelector(".xray-stage-section")!;
      const changes: string[] = [];
      new MutationObserver(() => changes.push(stage.getAttribute("data-active-project")!)).observe(stage, {
        attributes: true,
        attributeFilter: ["data-active-project"],
      });
      const frame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
      for (const id of ["salaread", "metro", "website"]) {
        document.querySelector(`[data-walk="${id}"]`)!.scrollIntoView({ block: "start", behavior: "instant" });
        await frame();
      }
      await new Promise((r) => setTimeout(r, 400));
      return changes;
    });
    expect(seen).toEqual(["website"]);
  });

  test("tapping the steel strip jumps to a section", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await enterXRayOnPhone(page);
    await page.getByRole("button", { name: "Jump to KL Metro Typing" }).tap();
    await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "metro");
    const { top } = await page.locator('[data-walk="metro"]').evaluate((el) => el.getBoundingClientRect());
    const stage = await page.locator(".xray-stage-frame").boundingBox();
    expect(Math.abs(top - (stage!.y + stage!.height))).toBeLessThan(5);
  });

  test("the strip stays put once scrolled and the specimen is not covered", async ({ page }) => {
    await enterXRayOnPhone(page);
    await page.locator('[data-walk="metro"]').scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 300));
    const strip = await page.getByRole("navigation", { name: "Where you are underneath" }).boundingBox();
    const stage = await page.locator(".xray-stage-frame").boundingBox();
    expect(strip!.y).toBe(0);
    expect(stage!.y).toBe(40);
  });

  test("a returning visitor lands on the section they left", async ({ page }) => {
    await enterXRayOnPhone(page);
    await page.getByRole("button", { name: "Jump to KL Metro Typing" }).tap();
    await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "metro");
    await page.getByRole("button", { name: "About KL Metro Typing" }).tap();
    await page.getByRole("button", { name: "Close" }).tap();
    await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "metro");
    await expect(page.locator('[data-walk="metro"]')).toBeInViewport();
  });

  test("the first-entry teardown plays on a phone and hands over to the walk on Versus", async ({ page }) => {
    // Not marked seen: the teardown runs, then a tap skips it.
    await page.addInitScript(() => window.sessionStorage.clear());
    await page.goto("/");
    await settleInitialEntrance(page);
    await enterFooter(page).scrollIntoViewIfNeeded();
    await enterFooter(page).tap();
    await expect(page.getByTestId("xray-teardown")).toBeVisible();
    await page.getByRole("button", { name: "Skip teardown", exact: true }).tap();
    await expect(page.getByTestId("xray-teardown")).toHaveCount(0);
    await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "versus");
    await expect(page.locator('[data-walk="versus"]')).toBeVisible();
    await expect(page.locator("[data-walk]")).toHaveCount(4);
  });

  test("without WebGL the emblem follows the sections", async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
        return original.apply(this, [type, ...args] as Parameters<typeof original>);
      } as typeof HTMLCanvasElement.prototype.getContext;
    });
    await enterXRayOnPhone(page);
    await page.getByRole("button", { name: "Jump to Salaread" }).tap();
    await expect(page.getByTestId("xray-webgl-fallback")).toBeVisible();
    await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "salaread");
    await expect(page.getByTestId("xray-emblem")).toHaveCount(1);
  });

  test("tabbing back into a section brings its controls clear of the strip and the stage", async ({ page }) => {
    await enterXRayOnPhone(page);
    await page.locator('[data-walk="metro"]').scrollIntoViewIfNeeded();
    const sections = page.locator("[data-walk]");
    const third = sections.nth(2);
    await third.scrollIntoViewIfNeeded();
    await third.getByRole("button", { name: /^About / }).focus();
    await page.keyboard.press("Shift+Tab");
    await expect
      .poll(() =>
        page.evaluate(() => {
          const el = document.activeElement as HTMLElement;
          const second = document.querySelectorAll("[data-walk]")[1];
          const stage = document.querySelector(".xray-stage-frame")!.getBoundingClientRect();
          // The smooth scroll has to finish before the control's place means anything.
          return second.contains(el) ? Math.round(el.getBoundingClientRect().top - stage.bottom) : null;
        }),
      )
      .toBeGreaterThanOrEqual(0);
  });

  test("reduced motion swaps specimens without morphing", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await enterXRayOnPhone(page);
    await page.getByRole("button", { name: "Jump to This website" }).tap();
    await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-reduced-motion", "true");
    await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "website");
    // The steel cells' own transition rule is more specific than the reduced-motion one; both must end at none.
    const transitions = await page
      .locator(".table-strip .table-strip-cell")
      .evaluateAll((cells) => cells.map((cell) => getComputedStyle(cell).transitionDuration));
    expect(transitions.length).toBeGreaterThan(0);
    expect(new Set(transitions)).toEqual(new Set(["0s"]));
  });

  test("a strip jump morphs the specimen once, to where it lands", async ({ page }) => {
    await enterXRayOnPhone(page);
    await page.evaluate(() => {
      const stage = document.querySelector(".xray-stage-section")!;
      const seen: string[] = [];
      Object.assign(window, { seenProjects: seen });
      new MutationObserver(() => seen.push(stage.getAttribute("data-active-project")!)).observe(stage, {
        attributes: true,
        attributeFilter: ["data-active-project"],
      });
    });
    await page.getByRole("button", { name: "Jump to This website" }).tap();
    await expect(page.locator(".xray-stage-section")).toHaveAttribute("data-active-project", "website");
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => (window as unknown as { seenProjects: string[] }).seenProjects)).toEqual(["website"]);
  });
});
