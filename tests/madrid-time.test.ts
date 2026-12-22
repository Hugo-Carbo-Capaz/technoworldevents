import { describe, expect, it } from "vitest";
import {
  formatMadridDateTime,
  fromMadridWallTime,
  madridOffsetMinutes,
  madridParts,
  parseBusinessDateTime,
} from "../src/lib/time/madrid";

describe("Madrid time helpers", () => {
  it("knows winter and summer offsets", () => {
    expect(madridOffsetMinutes(new Date("2027-01-15T12:00:00Z"))).toBe(60);
    expect(madridOffsetMinutes(new Date("2027-07-15T12:00:00Z"))).toBe(120);
  });

  it("parses datetime-local input as Madrid wall time", () => {
    expect(parseBusinessDateTime("2027-03-01T23:00").toISOString()).toBe("2027-03-01T22:00:00.000Z");
    expect(parseBusinessDateTime("2027-07-10T23:30").toISOString()).toBe("2027-07-10T21:30:00.000Z");
  });

  it("leaves explicit zones alone", () => {
    expect(parseBusinessDateTime("2027-03-01T23:00:00Z").toISOString()).toBe("2027-03-01T23:00:00.000Z");
  });

  it("handles the spring-forward gap and the autumn repeated hour", () => {
    // 2027-03-28 02:30 does not exist in Madrid (02:00 → 03:00).
    const gap = fromMadridWallTime({ year: 2027, month: 3, day: 28, hour: 2, minute: 30 });
    expect(madridParts(gap).hour).toBe(3);
    // 2027-10-31 02:30 happens twice: first occurrence is still summer time.
    const repeated = fromMadridWallTime({ year: 2027, month: 10, day: 31, hour: 2, minute: 30 });
    expect(repeated.toISOString()).toBe("2027-10-31T00:30:00.000Z");
  });

  it("formats in Spanish, Madrid time", () => {
    expect(formatMadridDateTime(new Date("2027-03-01T22:00:00Z"))).toMatch(/1 de marzo de 2027.*23:00/);
  });
});
