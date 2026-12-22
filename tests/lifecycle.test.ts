import { describe, expect, it } from "vitest";
import {
  activeEvents,
  activeEventsDbCutoffs,
  eventEndsAt,
  hasEventEnded,
} from "../src/lib/events/lifecycle";

const iso = (s: string) => new Date(s).toISOString();

describe("eventEndsAt", () => {
  it("uses date_end for multi-day events (last day counts)", () => {
    const festival = { date_start: "2027-07-02T14:00:00Z", date_end: "2027-07-05T06:00:00Z" };
    expect(eventEndsAt(festival).toISOString()).toBe(iso("2027-07-05T06:00:00Z"));
    expect(hasEventEnded(festival, new Date("2027-07-04T23:00:00Z"))).toBe(false);
    expect(hasEventEnded(festival, new Date("2027-07-05T06:00:00Z"))).toBe(true);
  });

  it("ignores a date_end that is not after the start", () => {
    const broken = { date_start: "2027-02-05T22:00:00Z", date_end: "2027-02-05T21:00:00Z" };
    expect(eventEndsAt(broken).toISOString()).toBe(iso("2027-02-06T07:00:00Z")); // 08:00 Madrid (CET)
  });

  it("club night without end: 08:00 Madrid the next morning", () => {
    // Fri 23:00 Madrid (winter, UTC+1) = 22:00Z → ends Sat 08:00 Madrid = 07:00Z
    const night = { date_start: "2027-02-05T22:00:00Z" };
    expect(eventEndsAt(night).toISOString()).toBe(iso("2027-02-06T07:00:00Z"));
    expect(hasEventEnded(night, new Date("2027-02-06T06:59:59Z"))).toBe(false);
    expect(hasEventEnded(night, new Date("2027-02-06T07:00:00Z"))).toBe(true);
  });

  it("after-midnight start ends the same morning", () => {
    // Sat 02:00 Madrid = 01:00Z → ends Sat 08:00 Madrid = 07:00Z
    expect(eventEndsAt({ date_start: "2027-02-06T01:00:00Z" }).toISOString()).toBe(iso("2027-02-06T07:00:00Z"));
  });

  it("starting exactly at midnight Madrid ends at 08:00 that day", () => {
    // 00:00 Madrid (summer) = 22:00Z previous day
    expect(eventEndsAt({ date_start: "2027-08-31T22:00:00Z" }).toISOString()).toBe(iso("2027-09-01T06:00:00Z"));
  });

  it("day festival (16:00) ends 08:00 the next day", () => {
    // 16:00 Madrid (summer, UTC+2) = 14:00Z → next day 08:00 = 06:00Z
    expect(eventEndsAt({ date_start: "2027-07-10T14:00:00Z" }).toISOString()).toBe(iso("2027-07-11T06:00:00Z"));
  });

  it("spring DST change: night of 27→28 March 2027 ends 08:00 CEST", () => {
    // Sat 27 Mar 23:00 CET = 22:00Z; clocks jump 02:00→03:00 on the 28th.
    // 08:00 Madrid on the 28th is already summer time = 06:00Z.
    expect(eventEndsAt({ date_start: "2027-03-27T22:00:00Z" }).toISOString()).toBe(iso("2027-03-28T06:00:00Z"));
  });

  it("autumn DST change: night of 30→31 October 2027 ends 08:00 CET", () => {
    // Sat 30 Oct 23:00 CEST = 21:00Z; clocks go back 03:00→02:00 on the 31st.
    // 08:00 Madrid on the 31st is winter time = 07:00Z.
    expect(eventEndsAt({ date_start: "2027-10-30T21:00:00Z" }).toISOString()).toBe(iso("2027-10-31T07:00:00Z"));
  });
});

describe("activeEvents", () => {
  it("keeps upcoming and live events, drops finished ones", () => {
    const now = new Date("2027-02-06T03:00:00Z"); // 04:00 Madrid, Saturday
    const events = [
      { id: "past", date_start: "2027-02-04T22:00:00Z" },
      { id: "live", date_start: "2027-02-05T22:00:00Z" },
      { id: "next", date_start: "2027-02-12T22:00:00Z" },
    ];
    expect(activeEvents(events, now).map((e) => e.id)).toEqual(["live", "next"]);
  });

  it("db cutoffs never exclude an event the precise rule keeps", () => {
    const now = new Date("2027-02-06T06:59:00Z");
    const { startAfter } = activeEventsDbCutoffs(now);
    const live = { date_start: "2027-02-05T10:00:00Z" }; // 11:00 Madrid → ends 08:00 next day
    expect(hasEventEnded(live, now)).toBe(false);
    expect(live.date_start >= startAfter).toBe(true);
  });
});
