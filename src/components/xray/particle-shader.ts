/**
 * Custom GLSL vertex and fragment shaders for X-Ray Mode's particle stage.
 *
 * Designed for THREE.ShaderMaterial (compatible with both WebGL1 and WebGL2):
 * - Vertex shader: cubic-eased morph (`aFromPosition` -> `position`), mid-morph radial
 *   XZ swirl scaled by `uSwirl * sin(uMorph * PI)`, entry condensation from
 *   `aScatterOffset` via `uCondense`, gentle per-particle breathing, and perspective-
 *   attenuated point sizing scaled by `uPixelRatio`. For the teardown, `aApartOffset`
 *   via `uApart` takes the specimen apart, `uGather` brings particles out of the
 *   `uOrigin*` rectangle, and `uTrail` holds back the `aTrail` particles.
 * - Fragment shader: soft circular discs with dual X-Ray reveal masks — an ambient
 *   diagonal sweep (`uAmbientPhase`, `uAmbientMix`) and a damped rectangular cursor
 *   wireframe window (`uCursorNdc`, `uWindowHalfSize`, `uCursorMix`) — blending cool
 *   bone/slate (`uBaseColor`) into each specimen's signature warm accent (`uAccentColor`).
 */

export const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aFromPosition;
  attribute vec3 aScatterOffset;
  attribute vec3 aApartOffset;
  attribute float aTrail;
  attribute float aWeight;
  attribute float aPhase;

  uniform float uTime;
  uniform float uMorph;
  uniform float uSwirl;
  uniform float uCondense;
  uniform float uApart;
  uniform float uTrail;
  uniform float uGather;
  uniform vec2 uOriginCenter;
  uniform vec2 uOriginHalf;
  uniform float uPixelRatio;

  varying vec2 vNdc;
  varying float vAlpha;
  varying float vDepth;
  varying float vWeight;
  varying float vCondense;

  const float PI = 3.141592653589793;

  float easeInOutCubic(float t) {
    float x = clamp(t, 0.0, 1.0);
    if (x < 0.5) {
      return 4.0 * x * x * x;
    }
    float k = -2.0 * x + 2.0;
    return 1.0 - 0.5 * (k * k * k);
  }

  vec2 rotateXZ(vec2 p, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
  }

  void main() {
    float morphProgress = clamp(uMorph, 0.0, 1.0);
    float delay = fract(aPhase * 0.6180339887) * 0.16;
    float staggered = morphProgress >= 0.9999 ? 1.0 : clamp((morphProgress - delay) / 0.84, 0.0, 1.0);
    float easedMorph = easeInOutCubic(staggered);

    vec3 pos = mix(aFromPosition, position, easedMorph);

    float swirlEnv = sin(morphProgress * PI);
    float radial = clamp(length(pos.xz) / 1.4, 0.0, 1.0);
    float twistAngle = uSwirl * (0.55 + 0.45 * radial) * swirlEnv;
    pos.xz = rotateXZ(pos.xz, twistAngle);
    pos.y += swirlEnv * smoothstep(0.0, 0.05, uSwirl) * 0.08 * (0.4 + 0.6 * aWeight);

    pos += aApartOffset * uApart;

    // Offset smoothly from scattered cloud at uCondense = 0 without snapping during morphs.
    float condense = clamp(uCondense, 0.0, 1.0);
    pos += aScatterOffset * (1.0 - condense);

    float breathAmp = smoothstep(0.0, 0.6, uTime) * 0.0085 * (0.4 + 0.6 * (1.0 - aWeight));
    pos.x += sin(uTime * 0.82 + aPhase) * breathAmp;
    pos.y += cos(uTime * 0.71 + aPhase * 1.29) * breathAmp;
    pos.z += sin(uTime * 0.63 + aPhase * 0.79) * breathAmp;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Particles leave box 01 in clip space, so the box needs no 3D position.
    float gather = clamp(uGather, 0.0, 1.0);
    vec2 seed = vec2(fract(aPhase * 1.618034), fract(aPhase * 2.414214)) * 2.0 - 1.0;
    vec2 originNdc = uOriginCenter + seed * uOriginHalf;
    gl_Position.xy = mix(originNdc * gl_Position.w, gl_Position.xy, gather);
    vAlpha = smoothstep(0.0, 0.25, gather) * mix(1.0, uTrail, aTrail);

    float viewDist = max(0.5, -mvPosition.z);
    float baseSize = mix(2.2, 4.3, aWeight);
    float morphBoost = 1.0 + 0.34 * swirlEnv * smoothstep(0.0, 0.05, uSwirl);
    gl_PointSize = clamp((baseSize * morphBoost * uPixelRatio * 4.4) / viewDist, 1.5, 24.0);

    vNdc = gl_Position.xy / max(0.0001, gl_Position.w);
    vDepth = clamp((viewDist - 2.9) / 3.4, 0.0, 1.0);
    vWeight = aWeight;
    vCondense = condense;
  }
`;

export const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAccentColor;
  uniform vec3 uBaseColor;
  uniform vec2 uCursorNdc;
  uniform vec2 uWindowHalfSize;
  uniform float uCursorMix;
  uniform float uAmbientPhase;
  uniform float uAmbientMix;

  varying vec2 vNdc;
  varying float vDepth;
  varying float vWeight;
  varying float vCondense;
  varying float vAlpha;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;

    float disc = 1.0 - smoothstep(0.24, 0.5, dist);

    // 1. Ambient diagonal reveal band across screen NDC
    float bandCenter = mix(-1.25, 1.25, clamp(uAmbientPhase, 0.0, 1.0));
    float diagCoord = vNdc.x + vNdc.y * 0.24;
    float bandDist = abs(diagCoord - bandCenter);
    float bandProfile = 1.0 - smoothstep(0.05, 0.34, bandDist);
    float bandFade = smoothstep(0.0, 0.10, uAmbientPhase) * (1.0 - smoothstep(0.90, 1.0, uAmbientPhase));
    float ambientMask = bandProfile * bandFade * clamp(uAmbientMix, 0.0, 1.0);

    // 2. Rectangular wireframe cursor window SDF
    vec2 boxDelta = abs(vNdc - uCursorNdc) - uWindowHalfSize;
    float boxSdf = max(boxDelta.x, boxDelta.y);
    float insideWindow = 1.0 - smoothstep(-0.014, 0.014, boxSdf);
    float borderRim = (1.0 - smoothstep(0.0, 0.02, abs(boxSdf))) * 0.35;
    float cursorMask = clamp(insideWindow + borderRim, 0.0, 1.0) * clamp(uCursorMix, 0.0, 1.0);

    float reveal = clamp(max(ambientMask, cursorMask), 0.0, 1.0);

    float depthShade = mix(1.0, 0.54, vDepth);
    float weightShade = mix(0.76, 1.12, vWeight);
    vec3 coolColor = uBaseColor * depthShade * weightShade;
    vec3 warmColor = mix(uAccentColor, vec3(1.0, 0.97, 0.92), 0.16 * vWeight) * (0.94 + 0.30 * reveal);
    vec3 finalColor = mix(coolColor, warmColor, reveal);

    float baseAlpha = mix(0.42, 0.86, vWeight) * mix(1.0, 0.58, vDepth);
    float revealBoost = 1.0 + 0.30 * reveal;
    float condenseAlpha = mix(0.55, 1.0, vCondense);
    float alpha = disc * clamp(baseAlpha * revealBoost * condenseAlpha, 0.0, 0.98) * vAlpha;

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;
