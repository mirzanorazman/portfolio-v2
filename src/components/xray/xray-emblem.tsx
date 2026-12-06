import type React from "react";
import { getSpecimenAccent } from "./specimens";

const LINE_MUTED = "rgba(208, 218, 232, 0.32)";
const LINE_BRIGHT = "rgba(236, 236, 230, 0.72)";
const LINE_FAINT = "rgba(208, 218, 232, 0.18)";

function SpecimenWireframe({
  projectId,
  accentHex,
}: {
  projectId: string;
  accentHex: string;
}): React.JSX.Element {
  switch (projectId) {
    case "versus":
      return (
        <g>
          {/* Dotted flight trajectory trailing behind the cork */}
          <path
            d="M 76 208 Q 116 192 156 172"
            stroke={accentHex}
            strokeWidth="1.4"
            strokeDasharray="3 5"
            strokeLinecap="round"
          />
          <g transform="translate(192 122) rotate(28)">
            {/* Cork base & collar */}
            <path
              d="M -20 34 C -20 56, 20 56, 20 34 Z"
              stroke={accentHex}
              strokeWidth="1.4"
            />
            <line x1="-20" y1="30" x2="20" y2="30" stroke={LINE_BRIGHT} strokeWidth="1.2" />
            {/* Fanned feather ribs */}
            <path
              d="M -18 30 L -58 -62 M -12 30 L -38 -70 M -4 30 L -14 -74 M 4 30 L 14 -74 M 12 30 L 38 -70 M 18 30 L 58 -62"
              stroke={LINE_MUTED}
              strokeWidth="1.1"
            />
            {/* Woven hoop rings & scalloped crown */}
            <ellipse cx="0" cy="-2" rx="34" ry="8" stroke={LINE_BRIGHT} strokeWidth="1.15" />
            <ellipse cx="0" cy="-34" rx="48" ry="10" stroke={LINE_MUTED} strokeWidth="1.1" />
            <ellipse cx="0" cy="-64" rx="60" ry="12" stroke={LINE_BRIGHT} strokeWidth="1.25" />
          </g>
        </g>
      );

    case "salaread":
      return (
        <g>
          {/* Volumetric dial outer/inner arches */}
          <path
            d="M 96 154 A 84 84 0 0 1 264 154"
            stroke={LINE_BRIGHT}
            strokeWidth="1.4"
          />
          <path
            d="M 102 154 A 78 78 0 0 1 258 154"
            stroke={LINE_FAINT}
            strokeWidth="1"
            transform="translate(6 -4)"
          />
          <path
            d="M 122 154 A 58 58 0 0 1 238 154"
            stroke={LINE_MUTED}
            strokeWidth="1.1"
          />
          <line x1="96" y1="154" x2="264" y2="154" stroke={LINE_MUTED} strokeWidth="1" />
          {/* Graduated radial ticks */}
          <path
            d="M 105 124 L 116 128 M 122 96 L 131 104 M 150 76 L 155 88 M 180 70 L 180 83 M 210 76 L 205 88 M 238 96 L 229 104 M 255 124 L 244 128"
            stroke={LINE_BRIGHT}
            strokeWidth="1.1"
          />
          {/* Pivot hub & sweeping needle */}
          <circle cx="180" cy="154" r="10" stroke={LINE_BRIGHT} strokeWidth="1.2" />
          <line
            x1="168"
            y1="163.4"
            x2="232"
            y2="113.4"
            stroke={accentHex}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          {/* Minimal ledger bars below datum */}
          <rect x="114" y="182" width="18" height="22" stroke={LINE_MUTED} strokeWidth="1" />
          <rect x="142" y="172" width="18" height="32" stroke={LINE_MUTED} strokeWidth="1" />
          <rect x="171" y="178" width="18" height="26" stroke={LINE_MUTED} strokeWidth="1" />
          <rect x="200" y="166" width="18" height="38" stroke={accentHex} strokeWidth="1.1" strokeOpacity="0.8" />
          <rect x="228" y="174" width="18" height="30" stroke={LINE_MUTED} strokeWidth="1" />
          <line x1="98" y1="204" x2="262" y2="204" stroke={LINE_FAINT} strokeWidth="1" />
        </g>
      );

    case "metro":
      return (
        <g>
          {/* Intersecting elevated rail lines */}
          <ellipse
            cx="180"
            cy="130"
            rx="116"
            ry="44"
            transform="rotate(-14 180 130)"
            stroke={LINE_BRIGHT}
            strokeWidth="1.2"
          />
          <ellipse
            cx="180"
            cy="130"
            rx="108"
            ry="42"
            transform="rotate(26 180 130)"
            stroke={LINE_MUTED}
            strokeWidth="1.15"
          />
          {/* Central interchange loop */}
          <circle cx="180" cy="130" r="26" stroke={LINE_MUTED} strokeWidth="1.1" />
          <circle cx="180" cy="130" r="15" stroke={LINE_FAINT} strokeWidth="1" />
          {/* Station beacons aligned on Track A and Track B */}
          <circle cx="82.5" cy="173.4" r="4.5" stroke={LINE_BRIGHT} strokeWidth="1.1" />
          <circle cx="252.1" cy="80" r="4.5" stroke={LINE_BRIGHT} strokeWidth="1.1" />
          <circle cx="99.8" cy="71.1" r="4.5" stroke={LINE_BRIGHT} strokeWidth="1.1" />
          <circle cx="248.9" cy="190.5" r="4.5" stroke={LINE_BRIGHT} strokeWidth="1.1" />
          {/* Articulated train cars aligned on Track A and Track B */}
          <rect
            x="181"
            y="79"
            width="24"
            height="7"
            rx="3.5"
            transform="rotate(-9.4 193 82.5)"
            stroke={accentHex}
            strokeWidth="1.5"
          />
          <rect
            x="133"
            y="155.5"
            width="24"
            height="7"
            rx="3.5"
            transform="rotate(30 145 159)"
            stroke={accentHex}
            strokeWidth="1.5"
          />
        </g>
      );

    case "website":
      return (
        <g>
          {/* Offset back plane */}
          <rect x="92" y="64" width="188" height="134" stroke={LINE_FAINT} strokeWidth="1" />
          {/* Primary front drafting frame */}
          <rect x="78" y="52" width="188" height="134" stroke={LINE_BRIGHT} strokeWidth="1.25" />
          <line x1="78" y1="74" x2="266" y2="74" stroke={LINE_MUTED} strokeWidth="1" />
          {/* Window dots */}
          <circle cx="90" cy="63" r="2" stroke={LINE_BRIGHT} strokeWidth="1" />
          <circle cx="99" cy="63" r="2" stroke={LINE_BRIGHT} strokeWidth="1" />
          <circle cx="108" cy="63" r="2" stroke={LINE_BRIGHT} strokeWidth="1" />
          {/* Five bento card wireframes */}
          <rect x="92" y="88" width="96" height="38" stroke={accentHex} strokeWidth="1.2" />
          <rect x="196" y="88" width="56" height="38" stroke={LINE_MUTED} strokeWidth="1.1" />
          <rect x="92" y="135" width="46" height="36" stroke={LINE_MUTED} strokeWidth="1.1" />
          <rect x="146" y="135" width="58" height="36" stroke={LINE_MUTED} strokeWidth="1.1" />
          <rect x="212" y="135" width="40" height="36" stroke={LINE_MUTED} strokeWidth="1.1" />
          {/* Floating pointer cursor */}
          <path
            d="M 248 164 L 244 146 L 260 153 L 253 156 Z"
            stroke={accentHex}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          {/* Dimension span below */}
          <path d="M 92 204 H 252 M 92 200 V 208 M 252 200 V 208" stroke={LINE_FAINT} strokeWidth="1" />
        </g>
      );

    default:
      return (
        <g>
          {/* Perspective 7x7 datum grid baseline */}
          <path
            d="M 88 188 L 272 188 M 102 174 L 258 174 M 116 160 L 244 160 M 100 188 L 122 154 M 140 188 L 152 154 M 180 188 L 180 154 M 220 188 L 208 154 M 260 188 L 238 154"
            stroke={LINE_FAINT}
            strokeWidth="1"
          />
          {/* Stepped wireframe prism tiers */}
          <rect x="122" y="144" width="116" height="16" stroke={LINE_MUTED} strokeWidth="1.1" />
          <rect x="138" y="114" width="84" height="14" stroke={LINE_MUTED} strokeWidth="1.1" />
          <rect x="154" y="84" width="52" height="12" stroke={LINE_BRIGHT} strokeWidth="1.15" />
          {/* Outer corner taper struts */}
          <path
            d="M 122 144 L 154 84 M 238 144 L 206 84"
            stroke={LINE_FAINT}
            strokeWidth="1"
          />
          {/* Suspended inner octahedral core */}
          <path
            d="M 180 62 L 210 120 L 180 170 L 150 120 Z M 150 120 L 210 120"
            stroke={accentHex}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </g>
      );
  }
}

/**
 * Static wireframe SVG silhouette shared between the lazy chunk-loading state
 * and the WebGL fallback view. Imports nothing from `three`.
 */
export function XRayEmblem({ projectId }: { projectId: string }): React.JSX.Element {
  const accent = getSpecimenAccent(projectId);

  return (
    <div
      className="xray-emblem"
      data-testid="xray-emblem"
      style={{
        display: "grid",
        placeItems: "center",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox="0 0 360 260"
        fill="none"
        role="img"
        aria-label={`${accent.shapeLabel} wireframe`}
        style={{
          width: "min(360px, 82vw)",
          height: "auto",
          display: "block",
          overflow: "visible",
        }}
      >
        {/* Subtle corner drafting marks */}
        <path
          d="M 22 28 H 34 M 28 22 V 34 M 326 28 H 338 M 332 22 V 34 M 22 232 H 34 M 28 226 V 238 M 326 232 H 338 M 332 226 V 238"
          stroke="rgba(208, 218, 232, 0.24)"
          strokeWidth="1"
        />
        <SpecimenWireframe projectId={projectId} accentHex={accent.hex} />
      </svg>
    </div>
  );
}
