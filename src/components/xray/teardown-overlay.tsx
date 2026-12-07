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
      <ul className="xray-teardown-names" aria-hidden="true">
        {teardown.labels.map((label) => (
          <li
            key={label.id}
            className="xray-teardown-name"
            data-side={label.side}
            style={{ left: label.x, top: label.y }}
          >
            <span>{label.name}</span>
          </li>
        ))}
      </ul>
      {/* `useTeardown` listens for every click and key, this button's included. */}
      <button ref={skipRef} type="button" className="entrance-skip">
        Skip teardown <span aria-hidden="true">↗</span>
      </button>
    </div>
  );
}
