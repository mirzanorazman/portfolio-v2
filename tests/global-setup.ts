import type { FullConfig } from "@playwright/test";

export default async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0]?.use?.baseURL;
  if (!baseURL || process.env.PLAYWRIGHT_BASE_URL) return;

  // Warm dynamic and 404 routes in Next dev before parallel browser workers
  // open so first-hit compilation does not trigger mid-test HMR reloads.
  await Promise.all([
    fetch(`${baseURL}/notes/versus`).catch(() => {}),
    fetch(`${baseURL}/notes/unknown-note`).catch(() => {}),
    fetch(`${baseURL}/notes`).catch(() => {}),
  ]);
}
