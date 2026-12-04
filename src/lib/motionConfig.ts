/**
 * Shared motion tuning so the whole site moves with one consistent "feel".
 * - SCROLL_SPRING: heavily damped (no overshoot) spring used to smooth scroll-linked values.
 * - EASE_OUT_QUART / EASE_OUT_EXPO: used for programmatic scrolling (settle gently, never abruptly).
 */
export const SCROLL_SPRING = {
  stiffness: 140,
  damping: 27,
  mass: 0.5,
  restDelta: 0.0002,
} as const;

export const EASE_OUT_QUART = (t: number): number => 1 - Math.pow(1 - t, 4);
export const EASE_OUT_EXPO = (t: number): number =>
  t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
