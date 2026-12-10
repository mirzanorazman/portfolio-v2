export function IntroHeadline() {
  return (
    <h1 id="intro-heading">
      Things I{" "}
      <span className="intro-verb intro-verb-cue" data-intro-verb="build">
        build
        <span className="intro-verb-float intro-verb-float-above" aria-hidden="true">
          <svg
            className="intro-verb-svg intro-verb-paper"
            width="76"
            height="52"
            viewBox="0 0 76 52"
            fill="none"
          >
            <rect
              x="6"
              y="7"
              width="64"
              height="39"
              rx="4"
              fill="var(--sheet-paper)"
              stroke="var(--line)"
              strokeWidth="1"
              transform="rotate(-1.5 38 26)"
            />
            <rect
              x="9"
              y="10"
              width="58"
              height="33"
              rx="2.5"
              fill="var(--bench-slate)"
              transform="rotate(-1.5 38 26)"
            />
            <circle cx="15" cy="15.5" r="1.4" fill="var(--accent)" />
            <circle cx="20" cy="15.3" r="1.4" fill="var(--status-moss)" />
            <circle cx="25" cy="15.1" r="1.4" fill="var(--bench-slate-soft)" />
            <g strokeWidth="1.9" strokeLinecap="round" transform="rotate(-1.5 38 26)">
              <path
                className="intro-code-line intro-code-line-1"
                pathLength={1}
                d="M15 21H27"
                stroke="var(--bench-slate-live)"
              />
              <path
                className="intro-code-line intro-code-line-2"
                pathLength={1}
                d="M31 21H48"
                stroke="var(--bench-slate-ink)"
              />
              <path
                className="intro-code-line intro-code-line-3"
                pathLength={1}
                d="M20 27H44"
                stroke="var(--bench-slate-up)"
              />
              <path
                className="intro-code-line intro-code-line-4"
                pathLength={1}
                d="M20 33H32"
                stroke="var(--blue)"
              />
              <path
                className="intro-code-line intro-code-line-5"
                pathLength={1}
                d="M36 33H52"
                stroke="var(--bench-slate-ink)"
              />
              <path
                className="intro-code-line intro-code-line-6"
                pathLength={1}
                d="M15 39H35"
                stroke="var(--bench-slate-ink)"
              />
              <line
                className="intro-code-caret"
                x1="39"
                y1="36.5"
                x2="39"
                y2="41.5"
                stroke="var(--bench-slate-live)"
                strokeWidth="2"
              />
            </g>
          </svg>
        </span>
      </span>
      ,{" "}
      <span className="intro-verb intro-verb-cue" data-intro-verb="shoot">
        shoot
        <span className="intro-verb-float intro-verb-float-above" aria-hidden="true">
          <svg className="intro-verb-svg" width="76" height="54" viewBox="0 0 76 54" fill="none">
            <g className="intro-cam-flash" stroke="var(--accent)" strokeWidth="1.7" strokeLinecap="round">
              <path d="M54 3V8" />
              <path d="M62 6L58.5 9.5" />
              <path d="M46 6L49.5 9.5" />
              <path d="M65 13H60.5" />
            </g>
            <g className="intro-cam-body">
              <g className="intro-cam-shutter">
                <rect x="45" y="15.5" width="7" height="3.5" rx="1" stroke="var(--accent)" strokeWidth="1.6" />
              </g>
              <rect
                x="13"
                y="19"
                width="46"
                height="26"
                rx="3"
                stroke="var(--ink)"
                strokeWidth="1.6"
                fill="var(--paper)"
              />
              <line x1="21" y1="19.5" x2="21" y2="44.5" stroke="var(--ink)" strokeWidth="1.2" opacity="0.45" />
              <rect x="48" y="23" width="6" height="4" rx="0.8" stroke="var(--ink)" strokeWidth="1.3" />
              <circle cx="26" cy="24.5" r="1.4" fill="var(--accent)" />
              <circle cx="36" cy="32" r="9" stroke="var(--ink)" strokeWidth="1.6" fill="var(--paper)" />
              <g className="intro-cam-iris">
                <circle cx="36" cy="32" r="5" stroke="var(--ink)" strokeWidth="1.4" />
                <circle cx="38" cy="30" r="1.1" fill="var(--accent)" />
              </g>
            </g>
          </svg>
        </span>
      </span>
      , and keep
      <br className="mobile-break" />{" "}
      <span className="intro-pencil-word intro-verb" data-intro-verb="tinkering">
        tinkering
        <svg
          className="intro-pencil-mark"
          viewBox="0 0 184 18"
          fill="none"
          aria-hidden="true"
          preserveAspectRatio="none"
        >
          <path
            data-pencil-mark=""
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset="0"
            d="M2 12.5C38 7.5 112 5.5 182 10.5M14 15.5C64 11.8 128 11.2 174 13.8"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
        <span className="intro-verb-float intro-verb-float-below" aria-hidden="true">
          <svg
            className="intro-verb-svg intro-verb-paper"
            width="96"
            height="48"
            viewBox="0 0 96 48"
            fill="none"
          >
            <g className="intro-snap-ticks" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round">
              <path d="M62.5 5V9" />
              <path d="M70.5 8L67.5 11" />
              <path d="M54.5 8L57.5 11" />
            </g>
            <g className="intro-tech-beam">
              <rect x="8" y="19" width="80" height="20" rx="10" fill="var(--sheet-paper)" stroke="var(--line)" strokeWidth="1" />
              <rect x="11" y="21.5" width="74" height="15" rx="7.5" fill="var(--bench-slate)" />
              <circle cx="19" cy="29" r="4.2" fill="#3a3c35" />
              <circle cx="19" cy="29" r="2.7" fill="var(--paper)" />
              <circle cx="33.5" cy="29" r="4.2" fill="#3a3c35" />
              <circle cx="33.5" cy="29" r="2.7" fill="var(--paper)" />
              <circle cx="48" cy="29" r="4.2" fill="#3a3c35" />
              <path
                d="M48 25.8V32.2M44.8 29H51.2"
                stroke="var(--paper)"
                strokeWidth="1.7"
                strokeLinecap="square"
              />
              <circle cx="62.5" cy="29" r="4.2" fill="#3a3c35" />
              <circle cx="62.5" cy="29" r="2.7" fill="var(--paper)" />
              <circle cx="77" cy="29" r="4.2" fill="var(--muted)" />
              <circle cx="77" cy="29" r="2.2" fill="var(--bench-slate)" />
            </g>
            <g className="intro-tech-pin">
              <rect x="57.5" y="13.5" width="10" height="4.5" rx="1.5" fill="var(--sheet-paper)" />
              <rect x="58.5" y="14.5" width="8" height="3.2" rx="1" fill="var(--accent)" />
              <rect
                x="59.6"
                y="17.7"
                width="5.8"
                height="14"
                rx="1.4"
                fill="var(--accent)"
                stroke="var(--sheet-paper)"
                strokeWidth="0.9"
              />
              <line
                x1="62.5"
                y1="24"
                x2="62.5"
                y2="30.5"
                stroke="var(--sheet-paper)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </span>
      </span>{" "}
      with.
    </h1>
  );
}
