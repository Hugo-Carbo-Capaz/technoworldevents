import { SEED_EVENTS } from "@/data/seed-events";
import { resolveSpotifyArtistUrl } from "@/lib/spotify-url";
import type { Artist, Event, EventFilters } from "@/lib/types";
import type { EventDataSource } from "@/lib/data/source";

export function applyFilters(events: Event[], filters: EventFilters = {}): Event[] {
  return events.filter((event) => {
    if (filters.city && event.city.toLowerCase() !== filters.city.toLowerCase()) return false;
    if (filters.region && event.region.toLowerCase() !== filters.region.toLowerCase()) return false;
    if (filters.genres?.length) {
      const tags = event.genre_tags.map((g) => g.toLowerCase());
      if (!filters.genres.some((g) => tags.includes(g.toLowerCase()))) return false;
    }
    if (filters.dateFrom && event.date_start < filters.dateFrom) return false;
    if (filters.dateTo && event.date_start > filters.dateTo) return false;
    if (filters.priceMin != null && (event.price_from == null || event.price_from < filters.priceMin)) return false;
    if (filters.priceMax != null && (event.price_from == null || event.price_from > filters.priceMax)) return false;
    return true;
  });
}

/** Fictional demo data, no network, no credentials. */
export function createDemoDataSource(events: Event[] = SEED_EVENTS): EventDataSource {
  return {
    async listEvents(filters) {
      return applyFilters(events, filters);
    },
    async getEventBySlug(slug) {
      return events.find((event) => event.slug === slug) ?? null;
    },
    async listArtists() {
      const byId = new Map<string, Artist>();
      for (const event of events) {
        for (const slot of event.lineup_slots ?? []) {
          const artist = slot.artist;
          if (artist && resolveSpotifyArtistUrl(artist.spotify_id, artist.spotify_url)) byId.set(artist.id, artist);
        }
      }
      return [...byId.values()];
    },
  };
}

export const demoDataSource = createDemoDataSource();
