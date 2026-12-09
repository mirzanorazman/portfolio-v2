"use client";

import { useCallback, useState } from "react";

/**
 * The drawn, empty plan that stands in for a screen: either there is none yet,
 * or the file did not load. The detail line says what the screen would have shown.
 */
export function MissingScreen({ label, detail, className }: { label: string; detail?: string; className?: string }) {
  return (
    <div className={className ? `missing-screen ${className}` : "missing-screen"} data-missing-screen="">
      <svg viewBox="0 0 200 90" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path d="M1 1H199V89H1Z" />
        <path d="M1 1L199 89M199 1L1 89" />
      </svg>
      <p>
        <span>{label}</span>
        {detail && <small>{detail}</small>}
      </p>
    </div>
  );
}

/** Remembers which screens failed, so switching views does not retry a broken file forever. */
export function useFailedScreens() {
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const markFailed = useCallback((src: string) => {
    setFailed((previous) => (previous.has(src) ? previous : new Set(previous).add(src)));
  }, []);
  return [failed, markFailed] as const;
}
