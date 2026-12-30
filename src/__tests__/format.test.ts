import {
  formatDate,
  formatDistance,
  fromDateToDateDescription,
} from "@/utils/formatDate";

describe("locale-aware formatting", () => {
  const iso = "2027-07-18T12:00:00.000Z";

  it("formats dates per locale and never returns the raw ISO string", () => {
    const english = formatDate(iso, "en");
    const spanish = formatDate(iso, "es");
    expect(english).not.toBe(iso);
    expect(spanish).not.toBe(iso);
    expect(english).not.toContain("T");
    expect(spanish).not.toContain("T");
    expect(english).toContain("2027");
    expect(spanish).toContain("2027");
    expect(english).not.toEqual(spanish);
  });

  it("formats long dates per locale", () => {
    expect(fromDateToDateDescription("2027-07-18", "en")).toContain("July");
    expect(fromDateToDateDescription("2027-07-18", "es")).toContain("julio");
  });

  it("formats distances per locale", () => {
    expect(formatDistance(3.2, "en")).toBe("3.2 km");
    expect(formatDistance(3.2, "es")).toBe("3,2 km");
    expect(formatDistance(12.4, "en")).toBe("12 km");
  });

  it("returns an empty string for invalid dates instead of raw input", () => {
    expect(formatDate("not-a-date", "en")).toBe("");
    expect(formatDate("2027-13-40T99:99:99Z", "es")).toBe("");
    expect(fromDateToDateDescription("not-a-date", "en")).toBe("");
  });
});
