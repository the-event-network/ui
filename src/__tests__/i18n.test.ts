import en from "@/i18n/locales/en.json";
import es from "@/i18n/locales/es.json";
import i18n, { normalizeLanguage, resolveLanguage } from "@/i18n";

function flatten(
  value: Record<string, unknown>,
  prefix = "",
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (entry && typeof entry === "object" && !Array.isArray(entry)) {
      Object.assign(result, flatten(entry as Record<string, unknown>, path));
    } else {
      result[path] = entry;
    }
  }
  return result;
}

describe("i18n dictionaries", () => {
  const enFlat = flatten(en as Record<string, unknown>);
  const esFlat = flatten(es as Record<string, unknown>);

  it("have identical key sets", () => {
    expect(Object.keys(esFlat).sort()).toEqual(Object.keys(enFlat).sort());
  });

  it("have only non-empty string values", () => {
    for (const dictionary of [enFlat, esFlat]) {
      for (const [key, value] of Object.entries(dictionary)) {
        expect(typeof value).toBe("string");
        expect(String(value).trim().length).toBeGreaterThan(0);
        expect(key.length).toBeGreaterThan(0);
      }
    }
  });

  it("cover all required sections", () => {
    const required = [
      "common",
      "nav",
      "auth",
      "home",
      "search",
      "events",
      "event",
      "profile",
      "contact",
      "preferences",
      "validation",
      "errors",
      "language",
    ];
    for (const section of required) {
      expect(
        Object.keys(enFlat).some((key) => key.startsWith(`${section}.`)),
      ).toBe(true);
    }
  });
});

describe("language resolution", () => {
  it("normalizes unknown values to en", () => {
    expect(normalizeLanguage("es")).toBe("es");
    expect(normalizeLanguage("en")).toBe("en");
    expect(normalizeLanguage("fr")).toBe("en");
    expect(normalizeLanguage(null)).toBe("en");
  });

  it("prefers stored choice, then user language, then device", () => {
    expect(resolveLanguage("es", "en", "en")).toBe("es");
    expect(resolveLanguage(null, "es", "en")).toBe("es");
    expect(resolveLanguage(null, null, "es")).toBe("es");
    expect(resolveLanguage(undefined, undefined, "es")).toBe("es");
    expect(resolveLanguage("invalid", "invalid", "en")).toBe("en");
  });

  it("changes active language translations", async () => {
    await i18n.changeLanguage("es");
    expect(i18n.t("home.featured")).toBe("Destacado");
    expect(i18n.t("errors.invalidCredentials")).toBe(
      "Usuario o contraseña incorrectos.",
    );
    await i18n.changeLanguage("en");
    expect(i18n.t("home.featured")).toBe("Featured");
  });
});
