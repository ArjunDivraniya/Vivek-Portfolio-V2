export interface PhoneAnimationState {
  /** Y rotation in radians: 0 = rear camera facing viewer, PI = front Instagram display facing viewer */
  rotationY: number;
  /** Subtle X pitch for natural hand perspective */
  rotationX: number;
  /** Subtle Z roll during wrist turn */
  rotationZ: number;
  /** Uniform zoom scale (1.0 -> 1.15 during showcase) */
  scale: number;
  /** Subtle vertical arc offset in world units */
  positionY: number;
  /** Slight forward approach toward viewer */
  positionZ: number;
  /** Wrist roll offset for natural forearm coupling */
  wristTwist: number;
  /** Finger grip adjustment (0..1) while rotating past side profile */
  gripAdjust: number;
  /** True only when Instagram front screen faces viewer and isn't covered by Works */
  isInstagramInteractive: boolean;
  /** Normalized progress of incoming Works cover (0 before 75%, 1 at 100%) */
  galleryCoverProgress: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

/**
 * Pure deterministic scroll-progress -> 3D phone & hand pose mapper.
 * Guarantees identical state at every scroll offset in BOTH forward and reverse scrolling.
 *
 * Timeline breakdown:
 *  0.00 – 0.10 : Rear backside presentation (0°)
 *  0.10 – 0.30 : Rotation begins (0° -> 75°)
 *  0.30 – 0.40 : Side profile (75° -> 95°, showcasing thickness & side buttons)
 *  0.40 – 0.60 : Front screen reveal (95° -> 180°)
 *  0.60 – 0.75 : Instagram profile showcase + smooth zoom (1.0 -> 1.15)
 *  0.75 – 0.85 : Gallery introduction begins rising from bottom
 *  0.85 – 1.00 : Works curved gallery completely covers Hero
 */
export function computePhoneAnimationState(rawProgress: number): PhoneAnimationState {
  const p = clamp01(rawProgress);

  // Rotation Y (radians)
  let rotDeg = 0;
  if (p <= 0.1) {
    rotDeg = lerp(0, 4, smoothstep(p / 0.1));
  } else if (p <= 0.3) {
    rotDeg = lerp(4, 75, smoothstep((p - 0.1) / 0.2));
  } else if (p <= 0.4) {
    rotDeg = lerp(75, 96, smoothstep((p - 0.3) / 0.1));
  } else if (p <= 0.6) {
    rotDeg = lerp(96, 180, smoothstep((p - 0.4) / 0.2));
  } else {
    rotDeg = 180;
  }

  // Subtle physical pitch & roll curve peaking at the 90° side-profile flip
  const flipBell = Math.sin(clamp01((p - 0.1) / 0.5) * Math.PI);
  const rotationX = -0.06 + flipBell * 0.08 + (p > 0.6 ? lerp(0, 0.05, smoothstep((p - 0.6) / 0.15)) : 0);
  const rotationZ = -flipBell * 0.07;

  // Smooth scale / zoom during 0%->10% subtle approach and 60%->75% showcase
  let scale = 1.0;
  if (p <= 0.1) {
    scale = lerp(1.0, 1.02, smoothstep(p / 0.1));
  } else if (p <= 0.6) {
    scale = lerp(1.02, 1.04, smoothstep((p - 0.1) / 0.5));
  } else if (p <= 0.75) {
    scale = lerp(1.04, 1.16, smoothstep((p - 0.6) / 0.15));
  } else {
    scale = lerp(1.16, 1.12, smoothstep((p - 0.75) / 0.25));
  }

  // Slight vertical arc lift while rotating, settling cleanly for Instagram showcase
  const positionY = -0.18 + flipBell * 0.12 + (p > 0.6 && p <= 0.75 ? lerp(0, 0.08, smoothstep((p - 0.6) / 0.15)) : p > 0.75 ? 0.08 : 0);
  const positionZ = (p > 0.6 ? smoothstep((p - 0.6) / 0.15) * 0.35 : 0) + (p <= 0.1 ? smoothstep(p / 0.1) * 0.05 : 0.05);

  const wristTwist = flipBell * 0.22;
  const gripAdjust = flipBell;

  const isInstagramInteractive = p >= 0.56 && p <= 0.8;
  const galleryCoverProgress = smoothstep((p - 0.75) / 0.25);

  return {
    rotationY: (rotDeg * Math.PI) / 180,
    rotationX,
    rotationZ,
    scale,
    positionY,
    positionZ,
    wristTwist,
    gripAdjust,
    isInstagramInteractive,
    galleryCoverProgress,
  };
}
