/** The widths where the table is one column and its objects arrive as they scroll in. */
export const PHONE_QUERY = "(max-width: 540px)";

/** How long a revealed object keeps its motion state: the longest part's delay plus its transition. */
const SETTLE_MS = 900;
/** An object arrives once this much of it is on screen. */
const REVEAL_AT = 0.15;

/**
 * Marks every drawn object whose top is below the viewport as pending and reveals each once at 15% visible.
 * Returns a cancel that shows everything settled. Nothing is hidden unless this ran: the CSS only styles
 * the attribute, so a page without JS (or an observer that never fires) shows the whole table.
 */
export function armPhoneReveal(table: HTMLElement): () => void {
  const query = window.matchMedia(PHONE_QUERY);
  if (!query.matches || typeof IntersectionObserver === "undefined") return () => {};

  const pending = new Set<HTMLElement>();
  const timers = new Set<number>();
  const listeners = new Map<HTMLElement, () => void>();
  const all = Array.from(table.querySelectorAll<HTMLElement>("[data-assemble]"));

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) reveal(entry.target as HTMLElement);
      }
    },
    { threshold: REVEAL_AT },
  );

  function release(object: HTMLElement) {
    pending.delete(object);
    observer.unobserve(object);
    const listener = listeners.get(object);
    if (listener) object.removeEventListener("focusin", listener);
    listeners.delete(object);
  }

  function reveal(object: HTMLElement) {
    if (!pending.has(object)) return;
    release(object);
    object.dataset.phoneReveal = "visible";
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      delete object.dataset.phoneReveal;
    }, SETTLE_MS);
    timers.add(timer);
  }

  function cancel() {
    query.removeEventListener("change", onQuery);
    observer.disconnect();
    for (const timer of timers) window.clearTimeout(timer);
    timers.clear();
    for (const object of [...pending]) release(object);
    for (const object of all) delete object.dataset.phoneReveal;
  }

  function onQuery() {
    if (!query.matches) cancel();
  }

  for (const object of all) {
    if (object.getBoundingClientRect().top <= window.innerHeight) continue;
    object.dataset.phoneReveal = "pending";
    pending.add(object);
    const listener = () => reveal(object);
    listeners.set(object, listener);
    object.addEventListener("focusin", listener);
    observer.observe(object);
  }
  query.addEventListener("change", onQuery);

  return cancel;
}
