import { describe, expect, it } from "vitest";
import { shiftEventsToUpcoming } from "../src/lib/events/seed-dates";
import type { Event } from "../src/lib/types";

function event(date_start: string, date_end: string | null = null): Event {
  return { date_start, date_end } as Event;
}

describe("shiftEventsToUpcoming", () => {
  const now = new Date("2026-12-20T12:00:00Z");

  it("leaves already-upcoming events untouched", () => {
    const events = [event("2027-01-02T22:00:00.000Z")];
    expect(shiftEventsToUpcoming(events, now)).toBe(events);
  });

  it("moves past events forward by whole weeks, keeping weekday, time and order", () => {
    const shifted = shiftEventsToUpcoming(
      [
        event("2026-11-15T22:30:00.000Z", "2026-11-16T07:00:00.000Z"),
        event("2026-12-05T23:00:00.000Z"),
      ],
      now,
    );
    const [first, second] = shifted;
    expect(Date.parse(first.date_start)).toBeGreaterThanOrEqual(now.getTime());
    expect(new Date(first.date_start).getUTCDay()).toBe(new Date("2026-11-15").getUTCDay());
    expect(first.date_start.endsWith("T22:30:00.000Z")).toBe(true);
    // 5 weeks after Nov 15 is the first Sunday 22:30 not before `now`.
    expect(first.date_start).toBe("2026-12-20T22:30:00.000Z");
    expect(first.date_end).toBe("2026-12-21T07:00:00.000Z");
    expect(Date.parse(second.date_start) - Date.parse(first.date_start)).toBe(
      Date.parse("2026-12-05T23:00:00Z") - Date.parse("2026-11-15T22:30:00Z"),
    );
  });

  it("handles an empty list", () => {
    expect(shiftEventsToUpcoming([], now)).toEqual([]);
  });
});
