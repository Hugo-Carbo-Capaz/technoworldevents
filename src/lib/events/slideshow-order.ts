import type { Event } from "@/lib/types";

/** Min/max slides on homepage — curated, not full catalog. */
export const SLIDESHOW_MIN = 8;
export const SLIDESHOW_MAX = 12;
const TRENDING_SLOTS = 6;

function sortByDate(events: Event[]): Event[] {
  return [...events].sort(
    (a, b) =>
      new Date(a.date_start).getTime() - new Date(b.date_start).getTime(),
  );
}

/**
 * Curates homepage slideshow: featured + trending (recent views), capped at
 * SLIDESHOW_MAX. Fills with nearest upcoming dates when the curated set is
 * smaller than SLIDESHOW_MIN. /listado and /mapa still use all published.
 *
 * is_featured is an editorial flag.
 */
export function orderEventsForSlideshow(
  events: Event[],
  recentViews: Map<string, number>,
): Event[] {
  if (!events.length) return events;

  const featured = sortByDate(events.filter((event) => event.is_featured));
  const featuredIds = new Set(featured.map((event) => event.id));

  const candidates = events.filter((event) => !featuredIds.has(event.id));
  const hasViewData = [...recentViews.values()].some((count) => count > 0);

  let trending: Event[] = [];
  if (hasViewData) {
    trending = [...candidates]
      .sort(
        (a, b) =>
          (recentViews.get(b.id) ?? 0) - (recentViews.get(a.id) ?? 0) ||
          new Date(a.date_start).getTime() - new Date(b.date_start).getTime(),
      )
      .filter((event) => (recentViews.get(event.id) ?? 0) > 0)
      .slice(0, TRENDING_SLOTS);
  }

  const placedIds = new Set([
    ...featuredIds,
    ...trending.map((event) => event.id),
  ]);

  const result = [...featured, ...trending];

  if (result.length < SLIDESHOW_MIN) {
    const filler = sortByDate(
      candidates.filter((event) => !placedIds.has(event.id)),
    );
    for (const event of filler) {
      if (result.length >= SLIDESHOW_MAX) break;
      result.push(event);
      placedIds.add(event.id);
    }
  }

  return result.slice(0, SLIDESHOW_MAX);
}
