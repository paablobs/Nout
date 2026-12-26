import { dateLocale, TRANSLATIONS, type Language } from "../i18n/language";

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const MONTH_MS = 30 * DAY_MS;

export function formatRelativeTime(
  timestamp: number,
  language: Language,
  now: number = Date.now(),
): string {
  if (!timestamp) return "";
  const { time } = TRANSLATIONS[language];
  const elapsed = Math.max(0, now - timestamp);
  if (elapsed < MINUTE_MS) return time.now;
  if (elapsed < HOUR_MS) return time.minutes(Math.floor(elapsed / MINUTE_MS));
  if (elapsed < DAY_MS) return time.hours(Math.floor(elapsed / HOUR_MS));
  if (elapsed < MONTH_MS) return time.days(Math.floor(elapsed / DAY_MS));
  return new Date(timestamp).toLocaleDateString(dateLocale(language));
}
