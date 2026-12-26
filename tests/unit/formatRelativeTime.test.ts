import { describe, expect, it } from "vitest";
import { dateLocale } from "../../src/i18n/language";
import { formatRelativeTime } from "../../src/utils/formatRelativeTime";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe("formatRelativeTime", () => {
  const now = 10_000_000_000;

  it("returns empty for a missing timestamp", () => {
    expect(formatRelativeTime(0, "en", now)).toBe("");
  });

  it("says just now under a minute", () => {
    expect(formatRelativeTime(now - 30_000, "en", now)).toBe("just now");
  });

  it("uses minutes, hours, and days", () => {
    expect(formatRelativeTime(now - 5 * MINUTE, "en", now)).toBe("5m ago");
    expect(formatRelativeTime(now - 3 * HOUR, "en", now)).toBe("3h ago");
    expect(formatRelativeTime(now - 2 * DAY, "en", now)).toBe("2d ago");
  });

  it("falls back to an absolute date after 30 days", () => {
    const timestamp = now - 31 * DAY;
    expect(formatRelativeTime(timestamp, "en", now)).toBe(
      new Date(timestamp).toLocaleDateString(dateLocale("en")),
    );
  });

  it("never renders a future time as negative", () => {
    expect(formatRelativeTime(now + HOUR, "en", now)).toBe("just now");
  });

  it("follows the language", () => {
    expect(formatRelativeTime(now, "es", now)).toBe("ahora mismo");
    expect(formatRelativeTime(now - 5 * MINUTE, "es", now)).toBe("hace 5 min");
    expect(formatRelativeTime(now - 2 * DAY, "es", now)).toBe("hace 2 d");
  });
});
