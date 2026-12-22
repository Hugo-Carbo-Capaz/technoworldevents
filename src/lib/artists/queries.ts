import { dataSource } from "@/lib/data";
import { artistToSlug } from "@/lib/artists/slug";
import type { Artist, Event } from "@/lib/types";

export async function getSpotifyMatchedArtists(): Promise<Artist[]> {
  return dataSource.listArtists();
}

export async function getArtistBySlug(slug: string): Promise<Artist | null> {
  const artists = await getSpotifyMatchedArtists();
  return artists.find((artist) => artistToSlug(artist.name) === slug) ?? null;
}

export async function getUpcomingEventsByArtist(artistId: string): Promise<Event[]> {
  const { getPublishedEvents } = await import("@/lib/events/queries");
  // Upcoming or live (lifecycle rule), soonest first.
  const events = await getPublishedEvents();
  return events.filter((event) => (event.lineup_slots ?? []).some((slot) => slot.artist_id === artistId));
}
