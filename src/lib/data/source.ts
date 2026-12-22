import type { Artist, Event, EventFilters } from "@/lib/types";

/**
 * Data layer contract. Every page reads events and artists through this
 * interface, so the UI never knows where the data comes from.
 *
 * This repository ships only `demoDataSource` (fictional events bundled in
 * src/data/seed-events.ts). The production implementation — database access
 * and the event ingestion pipeline behind technoworldevents.com — is
 * proprietary and not included.
 */
export interface EventDataSource {
  /** Every listed event, finished ones included; callers filter by lifecycle. */
  listEvents(filters: EventFilters): Promise<Event[]>;
  getEventBySlug(slug: string): Promise<Event | null>;
  /** Artists with a verified Spotify profile (they get their own page). */
  listArtists(): Promise<Artist[]>;
}
