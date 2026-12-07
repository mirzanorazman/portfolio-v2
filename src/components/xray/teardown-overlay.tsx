"use client";

import { useLayoutEffect, useRef } from "react";
import type { TeardownState } from "./use-teardown";

/** The sheet over the page during the first entry into X-Ray. */
export function TeardownOverlay({ teardown }: { teardown: TeardownState }): React.JSX.Element {
  const skipRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    skipRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="xray-teardown" data-testid="xray-teardown" data-phase={teardown.phase}>
      <div className="xray-teardown-sheet" aria-hidden="true" />
      <div className="xray-veil-grid xray-teardown-grid" aria-hidden="true" />
      {/* `useTeardown` listens for every click and key, this button's included. */}
      <button ref={skipRef} type="button" className="entrance-skip">
        Skip teardown <span aria-hidden="true">↗</span>
      </button>
    </div>
  );
}
