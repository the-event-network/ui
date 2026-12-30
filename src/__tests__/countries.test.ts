import {
  getCountries,
  getCountryName,
  isValidCountryCode,
} from "@/utils/countries";

describe("countries helper", () => {
  it("includes at least 190 countries", () => {
    expect(getCountries("en").length).toBeGreaterThanOrEqual(190);
    expect(getCountries("es").length).toBe(getCountries("en").length);
  });

  it("returns localized names", () => {
    expect(getCountryName("MX", "en")).toBe("Mexico");
    expect(getCountryName("MX", "es")).toBe("México");
    expect(getCountryName("US", "es")).toBe("Estados Unidos");
  });

  it("falls back to the raw code for unknown values", () => {
    expect(getCountryName("ZZ", "en")).toBe("ZZ");
    expect(getCountryName(null, "en")).toBe("");
    expect(getCountryName(undefined, "es")).toBe("");
  });

  it("validates alpha-2 codes", () => {
    expect(isValidCountryCode("MX")).toBe(true);
    expect(isValidCountryCode("es")).toBe(true);
    expect(isValidCountryCode("ZZ")).toBe(false);
    expect(isValidCountryCode("")).toBe(false);
    expect(isValidCountryCode(null)).toBe(false);
  });
});
