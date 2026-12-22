import { describe, expect, it } from "vitest";
import {
  orderEventsForSlideshow,
  SLIDESHOW_MAX,
  SLIDESHOW_MIN,
} from "@/lib/events/slideshow-order";
import type { Event } from "@/lib/types";

function mockEvent(
  id: string,
  title: string,
  date: string,
  opts: { is_featured?: boolean } = {},
): Event {
  return {
    id,
    slug: id,
    title,
    subtitle: null,
    genre_tags: ["techno"],
    date_start: date,
    date_end: null,
    venue_name: "Test",
    city: "Madrid",
    region: "Madrid",
    price_from: 10,
    price_currency: "EUR",
    ticket_url: null,
    cover_image_url: null,
    source: "demo",
    status: "published",
    background_media_type: "stock",
    background_media_url: null,
    background_embed_url: null,
    background_media_credit: null,
    background_media_license: null,
    is_featured: opts.is_featured ?? false,
    created_at: date,
    updated_at: date,
  };
}

describe("orderEventsForSlideshow", () => {
  it("puts featured events before trending", () => {
    const events = [
      mockEvent("a", "A", "2026-12-01T00:00:00.000Z"),
      mockEvent("b", "B", "2026-11-01T00:00:00.000Z", { is_featured: true }),
      mockEvent("c", "C", "2026-10-01T00:00:00.000Z"),
    ];
    const views = new Map([
      ["a", 50],
      ["c", 100],
    ]);

    const ordered = orderEventsForSlideshow(events, views);
    expect(ordered.map((e) => e.id)).toEqual(["b", "c", "a"]);
  });

  it("caps at SLIDESHOW_MAX and fills to SLIDESHOW_MIN with upcoming dates", () => {
    const events = Array.from({ length: 20 }, (_, i) =>
      mockEvent(
        `e${i}`,
        `Event ${i}`,
        new Date(2026, 10, i + 1).toISOString(),
        { is_featured: i === 0 },
      ),
    );
    const ordered = orderEventsForSlideshow(events, new Map());
    expect(ordered.length).toBeGreaterThanOrEqual(SLIDESHOW_MIN);
    expect(ordered.length).toBeLessThanOrEqual(SLIDESHOW_MAX);
    expect(ordered[0]?.id).toBe("e0");
  });

  it("falls back to date order when there is no view data", () => {
    const events = [
      mockEvent("a", "A", "2026-12-01T00:00:00.000Z"),
      mockEvent("b", "B", "2026-11-01T00:00:00.000Z"),
    ];
    const ordered = orderEventsForSlideshow(events, new Map());
    expect(ordered.map((e) => e.id)).toEqual(["b", "a"]);
  });
});
