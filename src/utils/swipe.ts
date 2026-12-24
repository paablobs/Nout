export type SwipeAction = "left" | "right";

export const SWIPE_THRESHOLD = 96;
const SWIPE_LIMIT = 160;
const AXIS_SLOP = 10;
const EDGE_GUARD = 24;

// The screen edges belong to the system back gesture.
export const canStartSwipe = (x: number, screenWidth: number) =>
  x >= EDGE_GUARD && x <= screenWidth - EDGE_GUARD;

// null while the finger has not moved enough to tell a swipe from a scroll.
export const swipeAxis = (dx: number, dy: number) => {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < AXIS_SLOP) return null;
  return Math.abs(dx) > Math.abs(dy) ? "horizontal" : "vertical";
};

export const clampSwipe = (dx: number) =>
  Math.max(-SWIPE_LIMIT, Math.min(SWIPE_LIMIT, dx));

export const swipeAction = (dx: number): SwipeAction | null => {
  if (Math.abs(dx) < SWIPE_THRESHOLD) return null;
  return dx > 0 ? "right" : "left";
};
