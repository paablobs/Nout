import { describe, expect, it } from "vitest";
import {
  canStartSwipe,
  clampSwipe,
  SWIPE_THRESHOLD,
  swipeAction,
  swipeAxis,
} from "../../src/utils/swipe";

describe("swipe", () => {
  it("leaves the screen edges to the system back gesture", () => {
    expect(canStartSwipe(5, 390)).toBe(false);
    expect(canStartSwipe(385, 390)).toBe(false);
    expect(canStartSwipe(200, 390)).toBe(true);
  });

  it("waits before choosing between a swipe and a scroll", () => {
    expect(swipeAxis(4, 6)).toBeNull();
    expect(swipeAxis(-20, 6)).toBe("horizontal");
    expect(swipeAxis(12, 20)).toBe("vertical");
  });

  it("acts only past the threshold", () => {
    expect(swipeAction(SWIPE_THRESHOLD - 1)).toBeNull();
    expect(swipeAction(SWIPE_THRESHOLD)).toBe("right");
    expect(swipeAction(-SWIPE_THRESHOLD)).toBe("left");
  });

  it("limits how far the card moves", () => {
    expect(clampSwipe(900)).toBeLessThan(200);
    expect(clampSwipe(-900)).toBeGreaterThan(-200);
    expect(swipeAction(clampSwipe(900))).toBe("right");
  });
});
