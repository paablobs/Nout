import { describe, expect, it } from "vitest";
import { dateLocale, resolveLanguage } from "../../src/i18n/language";

describe("resolveLanguage", () => {
  it("prefers the stored language", () => {
    expect(resolveLanguage("en", ["es-ES"])).toBe("en");
    expect(resolveLanguage("es", ["en-US"])).toBe("es");
  });

  it("uses the first device language the app has", () => {
    expect(resolveLanguage(null, ["es-AR", "en-US"])).toBe("es");
    expect(resolveLanguage(null, ["fr-FR", "es-419", "en"])).toBe("es");
  });

  it("falls back to English", () => {
    expect(resolveLanguage(null, ["fr-FR"])).toBe("en");
    expect(resolveLanguage("fr", [])).toBe("en");
  });
});

describe("dateLocale", () => {
  it("keeps the region of the device for its own language only", () => {
    expect(dateLocale("es", ["en-GB", "es-AR"])).toBe("es-AR");
    expect(dateLocale("en", ["en-GB", "es-AR"])).toBe("en-GB");
    expect(dateLocale("es", ["en-US"])).toBe("es");
  });
});
