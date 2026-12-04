/** Shared scroll and easing settings. */
export const SCROLL_SPRING = {
  stiffness: 140,
  damping: 27,
  mass: 0.5,
  restDelta: 0.0002,
} as const;

export const EASE_OUT_QUART = (t: number): number => 1 - Math.pow(1 - t, 4);
export const EASE_OUT_EXPO = (t: number): number =>
  t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
