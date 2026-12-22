import type { Event } from "@/lib/types";

/**
 * Upcoming events related to `event`, best matches first:
 * shared artist (4) > same venue (2) > same city (1), then soonest.
 * An artist match outweighs venue + city together.
 * `candidates` must already be active (not finished) events.
 */
export function pickRelatedEvents(event: Event, candidates: Event[], limit = 4): Event[] {
  const artistIds = new Set((event.lineup_slots ?? []).map((slot) => slot.artist_id));
  const venue = event.venue_name.trim().toLowerCase();
  const city = event.city.trim().toLowerCase();

  return candidates
    .filter((candidate) => candidate.id !== event.id)
    .map((candidate) => {
      let score = 0;
      if ((candidate.lineup_slots ?? []).some((slot) => artistIds.has(slot.artist_id))) score += 4;
      if (candidate.venue_name.trim().toLowerCase() === venue) score += 2;
      if (candidate.city.trim().toLowerCase() === city) score += 1;
      return { candidate, score };
    })
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        new Date(a.candidate.date_start).getTime() - new Date(b.candidate.date_start).getTime(),
    )
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
