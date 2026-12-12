/** Camera framing for the X-Ray stage. Free of `three`, so tests can check what fits. */

export const STAGE_FOV = 38;
export const STAGE_YAW = 0.38;
export const STAGE_PITCH = 0.16;
/** The camera sits this much further back while the shuttlecock is apart. */
export const TEARDOWN_APART_CAMERA_SCALE = 1.2;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

/** `narrow` is the stacked layout (`max-width: 800px`); short canvases use it too. */
export function stageCamera(
  width: number,
  height: number,
  narrow: boolean,
): { distance: number; targetY: number; offsetX: number } {
  const aspect = width / height;
  if (narrow || height < 420) {
    const distance =
      aspect < 1
        ? clamp(4.65 / Math.max(0.72, aspect), 4.65, 6.0)
        : height < 320
          ? 4.88
          : 4.55;
    return { distance, targetY: 0.05, offsetX: 0 };
  }
  const distance = aspect < 1.5 ? clamp(4.92 * (1.5 / Math.max(1.15, aspect)), 4.92, 5.55) : 4.92;
  // Optical horizontal offset shifts the specimen into the open upper-right-center space
  // beside the bottom-left Making-Of panel while orbiting around its own center.
  const offsetX = width >= 960 ? 0.08 : width >= 801 ? 0.05 : 0;
  return { distance, targetY: -0.28, offsetX };
}

export function stageCameraPosition(
  distance: number,
  targetY: number,
  yaw: number,
  pitch: number,
): [number, number, number] {
  const cosPitch = Math.cos(pitch);
  return [
    distance * cosPitch * Math.sin(yaw),
    targetY + distance * Math.sin(pitch) + 0.08,
    distance * cosPitch * Math.cos(yaw),
  ];
}
