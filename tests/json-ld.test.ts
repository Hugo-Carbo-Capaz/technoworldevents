import { describe, expect, it } from "vitest";
import { buildArtistJsonLd, buildEventJsonLd, buildWebSiteJsonLd } from "../src/lib/seo";
import type { Event } from "../src/lib/types";

function event(over: Partial<Event> = {}): Event {
  return {
    id: "e1",
    slug: "nocturno-barcelona",
    title: "NOCTURNO",
    subtitle: null,
    genre_tags: ["techno"],
    date_start: "2099-03-06T22:30:00.000Z",
    date_end: null,
    venue_name: "Sala Vórtice",
    city: "Barcelona",
    region: "Cataluña",
    price_from: 18,
    price_currency: "EUR",
    ticket_url: "https://tickets.example/nocturno",
    cover_image_url: null,
    source: "demo",
    status: "published",
    background_media_type: "stock",
    background_media_url: null,
    background_embed_url: null,
    background_media_credit: null,
    background_media_license: null,
    created_at: "2026-12-01T00:00:00.000Z",
    updated_at: "2026-12-01T00:00:00.000Z",
    lineup_slots: [
      { event_id: "e1", artist_id: "a1", set_time: null, stage: null, billing_order: 1, artist: { id: "a1", name: "Elena Void" } as never },
    ],
    ...over,
  };
}

/** Required + recommended properties for Google's Event rich result. */
function assertEventShape(ld: Record<string, any>) {
  expect(ld["@context"]).toBe("https://schema.org");
  expect(["Event", "MusicEvent"]).toContain(ld["@type"]);
  expect(typeof ld.name).toBe("string");
  expect(Number.isNaN(Date.parse(ld.startDate))).toBe(false);
  expect(ld.location["@type"]).toBe("Place");
  expect(ld.location.name).toBeTruthy();
  expect(ld.location.address["@type"]).toBe("PostalAddress");
  expect(ld.location.address.addressCountry).toBe("ES");
  expect(ld.eventStatus).toMatch(/^https:\/\/schema\.org\/Event(Scheduled|Cancelled|Postponed|Rescheduled|MovedOnline)$/);
  expect(Array.isArray(ld.image) && ld.image.length > 0).toBe(true);
  expect(ld.organizer?.name).toBeTruthy();
}

describe("event JSON-LD", () => {
  it("upcoming event has a complete Offer and performers", () => {
    const ld = buildEventJsonLd(event()) as Record<string, any>;
    assertEventShape(ld);
    expect(ld.offers).toMatchObject({
      "@type": "Offer",
      url: "https://tickets.example/nocturno",
      price: 18,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
    });
    expect(ld.performer).toEqual([{ "@type": "MusicGroup", name: "Elena Void" }]);
  });

  it("finished event keeps its data but no longer offers tickets", () => {
    const ld = buildEventJsonLd(event({ date_start: "2020-03-06T22:30:00.000Z" })) as Record<string, any>;
    assertEventShape(ld);
    expect(ld.offers).toBeUndefined();
  });

  it("serialises to valid JSON", () => {
    expect(() => JSON.parse(JSON.stringify(buildEventJsonLd(event())))).not.toThrow();
  });
});

describe("site and artist JSON-LD", () => {
  it("WebSite has name and url", () => {
    expect(buildWebSiteJsonLd()).toMatchObject({ "@type": "WebSite", name: "Tecno World Events" });
    expect(buildWebSiteJsonLd().url).toMatch(/^https?:\/\//);
  });

  it("MusicGroup links Spotify and lists upcoming events", () => {
    const ld = buildArtistJsonLd(
      { name: "Elena Void", spotify_url: "https://open.spotify.com/artist/x", spotify_image_url: null },
      "https://www.technoworldevents.com/artistas/elena-void",
      [event()],
    ) as Record<string, any>;
    expect(ld).toMatchObject({ "@type": "MusicGroup", name: "Elena Void", sameAs: ["https://open.spotify.com/artist/x"] });
    expect(ld.event[0]).toMatchObject({ "@type": "MusicEvent", name: "NOCTURNO" });
    expect(ld.event[0].location.address.addressCountry).toBe("ES");
  });
});
