import type { Event } from "@/lib/types";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * The local demo seed has fixed dates, so without this it slowly turns into a
 * list of "Evento finalizado" pages. Shifts every event forward by the same
 * whole number of weeks so the earliest one is upcoming again — weekday, time
 * of night and relative order are all preserved.
 */
export function shiftEventsToUpcoming(events: Event[], now: Date): Event[] {
  if (!events.length) return events;
  const earliest = Math.min(...events.map((event) => Date.parse(event.date_start)));
  if (earliest >= now.getTime()) return events;

  const offset = Math.ceil((now.getTime() - earliest) / WEEK_MS) * WEEK_MS;
  const shift = (iso: string) => new Date(Date.parse(iso) + offset).toISOString();

  return events.map((event) => ({
    ...event,
    date_start: shift(event.date_start),
    date_end: event.date_end ? shift(event.date_end) : null,
  }));
}
