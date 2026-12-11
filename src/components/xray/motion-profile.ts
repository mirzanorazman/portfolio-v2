/**
 * Motion timing and physics constants for X-Ray Mode.
 *
 * Calibrated from Norrvik's live `.cf-stage` capture (see `.reanimate/norrvik-stage/spec.md`):
 * - `morphDurationMs` (1700 ms): `uT` 0 → 1 transition duration (`ref-morph/gl-track.json` + shader smoothstep/easeOutBack arc)
 * - `swirlStrength` (0.4 rad): peak outer mid-morph XZ twist `(0.22 + 0.18 * rA) * sin(PI * s)`
 * - `idleOrbitRadPerSec` (0.056 rad/s): steady idle camera orbit (`3.2°/s` = `0.05585 rad/s` asymptote, `ref/gl-track.json`)
 * - `cycleDurationMs` (9000 ms): idle scene auto-cycle interval (`AUTOPLAY_SECONDS = 9`)
 * - `ambientSweepPeriodMs` (8000 ms): ambient idle `uSweep` pulse interval (`8s`, `2.4s` cosine sweep; Scene 01 `uScan` half-period `6000 ms`)
 *
 * Spec-pinned UI timings:
 * - `cursorLerp` (0.14), `veilCoverMs` (200), `veilRevealMs` (400), `veilEnterMs` (600 total), `exitFadeMs` (250), `particleCondenseMs` (700), `scrambleDurationMs` (220)
 */
export type MotionProfile = {
  morphDurationMs: number;
  swirlStrength: number;
  idleOrbitRadPerSec: number;
  cycleDurationMs: number;
  ambientSweepPeriodMs: number;
  cursorLerp: number;
  veilCoverMs: number;
  /** The cover when X-Ray opens out of the website tile's map: a short settle at the map's rect, then an ease-in-out expansion. */
  veilMapCoverMs: number;
  /** Extra wait before the swap, so the clip has finished covering the viewport (the animation starts a frame after the timer). */
  veilMapSwapMarginMs: number;
  /** The reveal after a map-origin cover; veilMapCoverMs + margin + this stays inside the 400-600ms band. */
  veilMapRevealMs: number;
  veilRevealMs: number;
  veilEnterMs: number;
  exitFadeMs: number;
  particleCondenseMs: number;
  scrambleDurationMs: number;
};

export const MOTION_PROFILE: MotionProfile = {
  morphDurationMs: 1700,
  swirlStrength: 0.4,
  idleOrbitRadPerSec: 0.056,
  cycleDurationMs: 9000,
  ambientSweepPeriodMs: 8000,
  cursorLerp: 0.14,
  veilCoverMs: 200,
  veilMapCoverMs: 380,
  veilMapSwapMarginMs: 20,
  veilMapRevealMs: 200,
  veilRevealMs: 400,
  veilEnterMs: 600, // veilCoverMs + veilRevealMs; tests fast-forward by this
  exitFadeMs: 250,
  particleCondenseMs: 700,
  scrambleDurationMs: 220,
};
