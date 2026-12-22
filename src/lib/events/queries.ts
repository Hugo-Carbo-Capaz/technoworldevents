import { dataSource } from "@/lib/data";
import { activeEvents } from "@/lib/events/lifecycle";
import { orderEventsForSlideshow } from "@/lib/events/slideshow-order";
import { resolveCityName } from "@/lib/seo";
import type { Event, EventFilters } from "@/lib/types";

export type EventListOptions = {
  /** Also return finished events. Sitemap and city resolution only. */
  includePast?: boolean;
  now?: Date;
};

function sortByDate(events: Event[]): Event[] {
  return [...events].sort((a, b) => new Date(a.date_start).getTime() - new Date(b.date_start).getTime());
}

/**
 * Events for listings (home, /listado, /mapa, /globo, filters, city and
 * artist pages). Finished events are excluded unless includePast.
 */
export async function getPublishedEvents(
  filters: EventFilters = {},
  { includePast = false, now = new Date() }: EventListOptions = {},
): Promise<Event[]> {
  const events = await dataSource.listEvents(filters);
  return sortByDate(includePast ? events : activeEvents(events, now));
}

/** Cities with active events; includePast = every city we know about. */
export async function getPublishedCities(options: EventListOptions = {}): Promise<string[]> {
  const events = await getPublishedEvents({}, options);
  return [...new Set(events.map((event) => event.city))].sort((a, b) => a.localeCompare(b, "es"));
}

export async function resolvePublishedCityFromSlug(citySlug: string): Promise<string | null> {
  return resolveCityName(citySlug, await getPublishedCities({ includePast: true }));
}

export async function getSlideshowEvents(filters: EventFilters = {}): Promise<Event[]> {
  const events = await getPublishedEvents(filters);
  // No view analytics in the demo: ordering uses editorial flags and dates.
  return events.length ? orderEventsForSlideshow(events, new Map()) : events;
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  return dataSource.getEventBySlug(slug);
}

export function parseFiltersFromSearchParams(
  params: Record<string, string | string[] | undefined>,
): EventFilters {
  const get = (key: string): string | undefined => {
    const value = params[key];
    if (Array.isArray(value)) return value[0];
    return value;
  };

  const genresRaw = get("genres");
  return {
    city: get("city") || undefined,
    region: get("region") || undefined,
    genres: genresRaw
      ? genresRaw.split(",").map((g) => g.trim()).filter(Boolean)
      : undefined,
    dateFrom: get("from") || undefined,
    dateTo: get("to") || undefined,
    priceMin: get("priceMin") ? Number(get("priceMin")) : undefined,
    priceMax: get("priceMax") ? Number(get("priceMax")) : undefined,
  };
}
