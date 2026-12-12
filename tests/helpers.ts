import { expect, type Page } from "@playwright/test";
import { TEARDOWN_SESSION_KEY } from "../src/components/xray/teardown";

export const enterFooter = (page: Page) =>
  page.getByRole("contentinfo").getByRole("button", { name: "Enter X-Ray", exact: true });
export const skipEntrance = (page: Page) => page.getByRole("button", { name: "Skip entrance", exact: true });
export const veil = (page: Page) => page.getByTestId("xray-veil");

/** The first entry's teardown counts as seen, so the quick veil plays. */
export const markTeardownSeen = (page: Page) =>
  page.addInitScript((key) => window.sessionStorage.setItem(key, "true"), TEARDOWN_SESSION_KEY);

export async function settleInitialEntrance(page: Page) {
  if (await skipEntrance(page).isVisible()) {
    await skipEntrance(page).click();
  }
  await expect(skipEntrance(page)).toBeHidden();
}
