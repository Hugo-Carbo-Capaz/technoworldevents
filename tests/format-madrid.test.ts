import { describe, expect, it } from "vitest";
import { formatDoorsTime, formatEventDate, formatEventDateLong } from "../src/lib/format";
import { getCountdownLabel } from "../src/components/event/EventCountdown";

describe("date formatting in Madrid time", () => {
  // 2026-08-31T22:00Z is 00:00 on 1 September in Madrid (summer, UTC+2).
  const midnightMadrid = "2026-08-31T22:00:00Z";

  it("shows the Madrid calendar day, not the UTC one", () => {
    expect(formatEventDate(midnightMadrid)).toMatch(/^1 SEPT?/);
    expect(formatEventDateLong(midnightMadrid)).toBe("1 SEPTIEMBRE 2026");
  });

  it("shows door time in Madrid", () => {
    expect(formatDoorsTime(midnightMadrid)).toBe("00:00");
    expect(formatDoorsTime("2027-02-05T22:00:00Z")).toBe("23:00"); // winter
  });

  it("counts down in Madrid calendar days", () => {
    // 23:30 Madrid on the 5th vs an event at 00:30 Madrid on the 6th: "faltan 1 hora", next day.
    expect(getCountdownLabel("2027-02-05T23:30:00Z", new Date("2027-02-05T22:30:00Z"))).toBe("Faltan 1 hora");
    expect(getCountdownLabel("2027-02-05T20:00:00Z", new Date("2027-02-05T10:00:00Z"))).toBe("¡Es hoy!");
    expect(getCountdownLabel("2027-02-04T20:00:00Z", new Date("2027-02-05T10:00:00Z"))).toBeNull();
  });
});
