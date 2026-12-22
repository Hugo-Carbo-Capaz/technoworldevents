import { describe, expect, it } from "vitest";
import { createDemoDataSource } from "../src/lib/data/demo-source";
import { getEventBySlug, getPublishedEvents } from "../src/lib/events/queries";
import { SEED_EVENTS } from "../src/data/seed-events";
import type { Event } from "../src/lib/types";

describe("demo data source", () => {
  it("serves only fictional events and never needs credentials", async () => {
    const events = await getPublishedEvents();
    expect(events.length).toBeGreaterThan(0);
    for (const event of SEED_EVENTS) {
      expect(event.source).toBe("demo");
      expect(event.ticket_url).toBeNull();
    }
  });

  it("listings are upcoming and sorted by date", async () => {
    const events = await getPublishedEvents();
    const starts = events.map((e) => Date.parse(e.date_start));
    expect([...starts].sort((a, b) => a - b)).toEqual(starts);
    expect(Math.max(...starts)).toBeGreaterThan(Date.now());
  });

  it("filters by city and resolves slugs", async () => {
    const madrid = await getPublishedEvents({ city: "madrid" });
    expect(madrid.every((e) => e.city === "Madrid")).toBe(true);
    expect((await getEventBySlug(SEED_EVENTS[0].slug))?.id).toBe(SEED_EVENTS[0].id);
    expect(await getEventBySlug("does-not-exist")).toBeNull();
  });

  it("can be built from any fixture list", async () => {
    const source = createDemoDataSource([{ ...SEED_EVENTS[0], slug: "x" } as Event]);
    expect((await source.listEvents({})).map((e) => e.slug)).toEqual(["x"]);
  });
});
