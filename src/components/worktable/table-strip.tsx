"use client";

import { useEffect, useRef, useState } from "react";
import { PHONE_QUERY } from "@/components/phone-reveal";
import { photos, projects } from "@/content/workshop";
import { tablePhonePlan, tablePlacement } from "./table-layout";

export type StripItem = {
  key: string;
  title: string;
  weight: number;
  tone: string;
  /** CSS selector of the element tracked and jumped to. */
  target: string;
};

/** `items` and `visibleWhen` must keep a stable identity between renders (module constants or memoised): a new one restarts the tracking. */
export type TableStripProps = {
  items: readonly StripItem[];
  /** The nav's accessible name. */
  label: string;
  /** Paper: Editorial. Steel: X-Ray. */
  variant: "paper" | "steel";
  /** Write html[data-table-at]; Editorial only. */
  publish?: boolean;
  /** Selectors; omitted means always visible under 540px. */
  visibleWhen?: { after: string; until: string };
  onCurrentChange?: (key: string | null) => void;
  /** Controlled: the strip shows this item as current and does not observe. */
  current?: string | null;
  /** Px of fixed or sticky chrome under the strip, added to the jump offset. */
  offsetTop?: number;
  /** Called as a tap starts its scroll, with the item's key. */
  onJump?: (key: string) => void;
};

/** The strip's own height, which the jump clears before the offset. */
const STRIP_HEIGHT = 40;
/** The line an object has to pass to count as the one in view. */
const CURRENT_LINE = 0.45;

/** The table's drawn objects as strip cells: one per object, in table order, from the same plan the map draws. */
export function editorialStripItems(): StripItem[] {
  const byKey = new Map(tablePlacement.map((placed) => [placed.key, placed]));
  return tablePhonePlan.slots.flatMap((slot) => {
    const item = byKey.get(slot.key)?.item;
    if (!item || item.kind === "note") return [];
    const project = item.kind === "project" ? projects.find((entry) => entry.id === item.id) : undefined;
    const photo = item.kind === "photo" ? photos.find((entry) => entry.id === item.id) : undefined;
    const title = project?.title ?? photo?.title;
    if (!title) return [];
    return [
      {
        key: slot.key,
        title,
        weight: Math.round(slot.width * slot.height),
        tone: project?.sheet ?? "print",
        target: `[data-assemble="${slot.key}"]`,
      },
    ];
  });
}

export function TableStrip({
  items,
  label,
  variant,
  publish = false,
  visibleWhen,
  onCurrentChange,
  current: controlled,
  offsetTop = 12,
  onJump,
}: TableStripProps) {
  const [observed, setObserved] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  // The strip only exists under 540px; above it nothing is tracked or published.
  const [phone, setPhone] = useState(false);
  const isControlled = controlled !== undefined;
  const current = isControlled ? controlled : phone ? observed : null;
  const onChangeRef = useRef(onCurrentChange);
  useEffect(() => {
    onChangeRef.current = onCurrentChange;
  });

  useEffect(() => {
    const query = window.matchMedia(PHONE_QUERY);
    const sync = () => setPhone(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Visibility and, unless controlled, the current item: both read from where the elements sit on each scroll.
  useEffect(() => {
    if (!phone) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (visibleWhen) {
        const after = document.querySelector(visibleWhen.after)?.getBoundingClientRect();
        const until = document.querySelector(visibleWhen.until)?.getBoundingClientRect();
        setVisible(Boolean(after && until && after.bottom < 0 && until.bottom > STRIP_HEIGHT));
      } else {
        setVisible(true);
      }
      if (!isControlled) {
        const line = window.innerHeight * CURRENT_LINE;
        let at: string | null = null;
        for (const item of items) {
          const element = document.querySelector(item.target);
          if (element && element.getBoundingClientRect().top < line) at = item.key;
        }
        setObserved(at);
      }
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [phone, items, visibleWhen, isControlled]);

  const reported = useRef<string | null>(null);
  useEffect(() => {
    if (isControlled || reported.current === current) return;
    reported.current = current;
    onChangeRef.current?.(current);
  }, [current, isControlled]);

  useEffect(() => {
    if (!publish) return;
    const root = document.documentElement;
    if (phone && current) root.dataset.tableAt = current;
    else delete root.dataset.tableAt;
  }, [publish, current, phone]);

  useEffect(() => {
    if (!publish) return;
    return () => {
      delete document.documentElement.dataset.tableAt;
    };
  }, [publish]);

  const jump = (item: StripItem) => {
    const element = document.querySelector(item.target);
    if (!element) return;
    onJump?.(item.key);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = element.getBoundingClientRect().top + window.scrollY - (STRIP_HEIGHT + offsetTop);
    window.scrollTo({ top, behavior: reduced ? "instant" : "smooth" });
  };

  const currentTitle = items.find((item) => item.key === current)?.title;
  const total = items.reduce((sum, item) => sum + item.weight, 0) || 1;

  return (
    <nav
      className="table-strip"
      aria-label={label}
      data-variant={variant}
      data-visible={phone && visible ? "" : undefined}
    >
      <div className="table-strip-cells">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            className="table-strip-button"
            style={{ flexGrow: item.weight / total }}
            aria-label={`Jump to ${item.title}`}
            aria-current={item.key === current ? "location" : undefined}
            onClick={() => jump(item)}
          >
            <span className="table-strip-cell" data-tone={item.tone} />
          </button>
        ))}
      </div>
      <span className="table-strip-title" aria-hidden="true">
        {/* Every title shares one grid cell, so the label is as wide as the longest and the pips never shift. */}
        {[...items.map((item) => item.title), "the table"].map((title) => (
          <span key={title} data-on={title === (currentTitle ?? "the table") ? "" : undefined}>
            {title}
          </span>
        ))}
      </span>
    </nav>
  );
}
