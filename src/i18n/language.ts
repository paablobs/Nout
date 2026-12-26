import { en, type Translations } from "./en";
import { es } from "./es";

export type Language = "en" | "es";

export const TRANSLATIONS: Record<Language, Translations> = { en, es };

// Each language is listed by its own name, so it can be found from any other.
export const LANGUAGES: readonly { value: Language; name: string }[] = [
  { value: "en", name: "English" },
  { value: "es", name: "Español" },
];

const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.some((language) => language.value === value);

const baseOf = (locale: string) => locale.toLowerCase().split("-")[0];

// The language picked in Settings, or else the first one of the device that the
// app has.
export const resolveLanguage = (
  stored: unknown,
  locales: readonly string[] = navigator.languages,
): Language =>
  isLanguage(stored) ? stored : (locales.map(baseOf).find(isLanguage) ?? "en");

// Keeps the regional date format of the device (es-AR, en-GB) when it has one
// for the language.
export const dateLocale = (
  language: Language,
  locales: readonly string[] = navigator.languages,
): string => locales.find((locale) => baseOf(locale) === language) ?? language;
