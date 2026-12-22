import { describe, expect, it } from "vitest";
import { pickRelatedEvents } from "../src/lib/events/related";
import type { Event } from "../src/lib/types";

function ev(id: string, over: Partial<Event> & { artists?: string[] } = {}): Event {
  const { artists = [], ...rest } = over;
  return {
    id,
    venue_name: "Sala A",
    city: "Madrid",
    date_start: "2027-03-01T22:00:00Z",
    lineup_slots: artists.map((artist_id, i) => ({ event_id: id, artist_id, set_time: null, stage: null, billing_order: i })),
    ...rest,
  } as Event;
}

describe("pickRelatedEvents", () => {
  const past = ev("past", { venue_name: "Sala Uno", city: "Madrid", artists: ["a1"] });

  it("ranks shared artist > same venue > same city, then by date, and excludes itself", () => {
    const candidates = [
      past,
      ev("city", { venue_name: "Otra", city: "Madrid", date_start: "2027-03-01T22:00:00Z" }),
      ev("venue", { venue_name: "Sala Uno", city: "Madrid", date_start: "2027-04-01T22:00:00Z" }),
      ev("artist", { venue_name: "Razzmatazz", city: "Barcelona", artists: ["a1"] }),
      ev("unrelated", { venue_name: "X", city: "Sevilla" }),
    ];
    expect(pickRelatedEvents(past, candidates).map((e) => e.id)).toEqual(["artist", "venue", "city"]);
  });

  it("respects the limit and returns nothing when nothing is related", () => {
    expect(pickRelatedEvents(past, [ev("x", { venue_name: "X", city: "Sevilla" })])).toEqual([]);
    const many = Array.from({ length: 10 }, (_, i) => ev(`c${i}`, { venue_name: "Y" }));
    expect(pickRelatedEvents(past, many, 4)).toHaveLength(4);
  });
});
