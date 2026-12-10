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
          {/* The court, in three-quarter view: boundary, short service lines, centre lines */}
          <path d="M 98 178 L 290 178 L 262 216 L 70 216 Z" stroke={LINE_BRIGHT} strokeWidth="1.15" />
          <path
            d="M 162 178 L 134 216 M 226 178 L 198 216 M 84 197 L 148 197 M 212 197 L 276 197"
            stroke={LINE_MUTED}
            strokeWidth="1"
          />
          {/* The net, posts and tape */}
          <path d="M 194 178 V 158 M 166 216 V 196" stroke={LINE_BRIGHT} strokeWidth="1.2" />
          <path d="M 194 158 L 166 196" stroke={LINE_BRIGHT} strokeWidth="1.3" />
          <path
            d="M 194 168 L 166 206 M 187 160 V 177 M 180 170 V 187 M 173 179 V 196"
            stroke={LINE_FAINT}
            strokeWidth="1"
          />
          {/* The rally's loop: a high clear over, a flat drive back */}
          <path
            d="M 112 150 C 150 30, 232 24, 262 150 C 226 118, 150 116, 112 150"
            stroke={accentHex}
            strokeWidth="1.3"
            strokeDasharray="2 5"
            strokeLinecap="round"
          />
          {/* The shuttle, cork first, rising */}
          <g transform="translate(152 72) rotate(48)">
            <circle cx="0" cy="-5" r="4.5" stroke={accentHex} strokeWidth="1.3" />
            <path d="M -4 -2 L -10 18 M 0 -1 L 0 19 M 4 -2 L 10 18" stroke={LINE_MUTED} strokeWidth="1" />
            <ellipse cx="0" cy="18" rx="10" ry="3" stroke={LINE_BRIGHT} strokeWidth="1.1" />
          </g>
        </g>
      );

    case "salaread":
      return (
        <g>
          {/* Turned end plates */}
          <ellipse cx="180" cy="52" rx="64" ry="9" stroke={LINE_MUTED} strokeWidth="1.1" />
          <ellipse cx="180" cy="58" rx="64" ry="9" stroke={LINE_BRIGHT} strokeWidth="1.2" />
          <ellipse cx="180" cy="204" rx="64" ry="9" stroke={LINE_BRIGHT} strokeWidth="1.2" />
          <ellipse cx="180" cy="210" rx="64" ry="9" stroke={LINE_MUTED} strokeWidth="1.1" />
          {/* Posts */}
          <path d="M 122 62 V 200 M 238 62 V 200" stroke={LINE_MUTED} strokeWidth="1.1" />
          <path d="M 180 49 V 60 M 180 202 V 213" stroke={LINE_FAINT} strokeWidth="1" />
          {/* Glass bulbs meeting at the neck */}
          <path
            d="M 162 62 C 128 66, 128 104, 177 129 L 177 133 C 128 156, 128 194, 162 200 M 198 62 C 232 66, 232 104, 183 129 L 183 133 C 232 156, 232 194, 198 200"
            stroke={LINE_BRIGHT}
            strokeWidth="1.2"
          />
          {/* Future: sand settled above the cash floor */}
          <path d="M 151 111 Q 180 121 209 111" stroke={accentHex} strokeWidth="1.4" />
          {/* Cash floor, notched out to the post */}
          <path d="M 166 124 H 238" stroke={LINE_BRIGHT} strokeWidth="1" strokeDasharray="3 3" />
          {/* Present: the stream through the neck */}
          <path d="M 180 133 V 170" stroke={accentHex} strokeWidth="1.4" strokeDasharray="2 4" strokeLinecap="round" />
          {/* Past: the pile below */}
          <path d="M 147 192 Q 164 182 180 172 Q 196 182 213 192" stroke={accentHex} strokeWidth="1.4" />
        </g>
      );

    case "metro":
      return (
        <g>
          {/* Viaduct behind the towers, piers down to the plaza */}
          <path d="M 92 200 C 92 172, 268 172, 268 200" stroke={LINE_MUTED} strokeWidth="1.15" />
          <path d="M 112 188 V 200 M 248 188 V 200 M 140 181 V 200 M 220 181 V 200" stroke={LINE_FAINT} strokeWidth="1" />
          {/* Plaza */}
          <line x1="78" y1="200" x2="282" y2="200" stroke={LINE_FAINT} strokeWidth="1" />
          {/* Petronas Twin Towers: shaft, setbacks, crown and spire */}
          <path
            d="M 151 200 V 115 H 152.3 V 98 H 153.5 V 87 H 154.8 V 80 H 156 L 157.5 72 L 158.4 67 L 160 40 L 161.6 67 L 162.5 72 L 164 80 H 165.2 V 87 H 166.5 V 98 H 167.7 V 115 H 169 V 200 M 191 200 V 115 H 192.3 V 98 H 193.5 V 87 H 194.8 V 80 H 196 L 197.5 72 L 198.4 67 L 200 40 L 201.6 67 L 202.5 72 L 204 80 H 205.2 V 87 H 206.5 V 98 H 207.7 V 115 H 209 V 200"
            stroke={LINE_BRIGHT}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M 151 184 H 169 M 151 168 H 169 M 151 152 H 169 M 151 136 H 169 M 191 184 H 209 M 191 168 H 209 M 191 152 H 209 M 191 136 H 209" stroke={LINE_FAINT} strokeWidth="1" />
          {/* Skybridge on its legs */}
          <rect x="169" y="138" width="22" height="4" stroke={LINE_BRIGHT} strokeWidth="1.1" />
          <path d="M 169 159 L 180 142 L 191 159" stroke={LINE_MUTED} strokeWidth="1.1" />
          {/* Underground run beneath the plaza, KLCC station */}
          <path d="M 92 200 C 92 236, 268 236, 268 200" stroke={LINE_MUTED} strokeWidth="1.1" strokeDasharray="4 4" />
          <rect x="160" y="222" width="40" height="10" stroke={LINE_FAINT} strokeWidth="1" />
          {/* The train on the viaduct */}
          <rect
            x="227"
            y="178"
            width="26"
            height="7"
            rx="3.5"
            transform="rotate(12 240 181.5)"
            stroke={accentHex}
            strokeWidth="1.5"
          />
        </g>
      );

    case "website":
      return (
        <g>
          {/* The trestle table, its top tilted toward you like a drafting table */}
          <path d="M 104 70 L 268 70 L 292 150 L 80 150 Z" stroke={LINE_BRIGHT} strokeWidth="1.2" />
          <path d="M 80 150 V 156 L 292 156 V 150" stroke={LINE_MUTED} strokeWidth="1" />
          <path
            d="M 118 156 L 104 220 M 136 156 L 150 214 M 110 190 H 144 M 254 156 L 240 214 M 272 156 L 286 220 M 246 190 H 280 M 130 196 H 262"
            stroke={LINE_MUTED}
            strokeWidth="1"
          />
          {/* The table list laid on it: 01 wide and 02 a print askew, then 03 04 05, then the note */}
          <path d="M 111 77 L 194 77 L 199 104 L 104 104 Z" stroke={accentHex} strokeWidth="1.3" />
          <path d="M 203 76 L 262 78 L 268 104 L 206 103 Z" stroke={LINE_BRIGHT} strokeWidth="1.1" />
          <path
            d="M 102 110 L 150 110 L 154 136 L 96 136 Z M 156 110 L 214 110 L 220 136 L 160 136 Z M 220 110 L 270 110 L 277 136 L 226 136 Z"
            stroke={LINE_BRIGHT}
            strokeWidth="1.1"
          />
          <path d="M 94 141 L 280 141 L 282 146 L 92 146 Z" stroke={LINE_MUTED} strokeWidth="1" />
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
