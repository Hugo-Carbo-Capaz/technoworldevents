import { fromMadridWallTime, madridParts } from "@/lib/time/madrid";

/**
 * When is an event over? Single source of truth, clock injected.
 *
 * 1. With a valid `date_end` (after the start): that instant. Multi-day
 *    festivals end on their last day.
 * 2. Without it: the first 08:00 Europe/Madrid that is at least 4 h after
 *    the start. Club nights run past midnight, so
 *      - 23:00 Fri → ends 08:00 Sat
 *      - 02:00 Sat (listed after midnight) → ends 08:00 Sat
 *      - 16:00 Sat (day festival) → ends 08:00 Sun
 *    08:00 is wall-clock Madrid time, so DST changes are handled.
 */

export const NIGHT_ENDS_AT_HOUR = 8;
const MIN_DURATION_MS = 4 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

type Dated = { date_start: string; date_end?: string | null };

export function eventEndsAt(event: Dated): Date {
  const start = new Date(event.date_start);
  if (event.date_end) {
    const end = new Date(event.date_end);
    if (!Number.isNaN(end.getTime()) && end.getTime() > start.getTime()) return end;
  }
  const earliest = new Date(start.getTime() + MIN_DURATION_MS);
  const p = madridParts(earliest);
  let candidate = fromMadridWallTime({ year: p.year, month: p.month, day: p.day, hour: NIGHT_ENDS_AT_HOUR });
  if (candidate.getTime() < earliest.getTime()) {
    // Next calendar day in Madrid (noon + 24 h avoids DST edge cases).
    const nextDay = madridParts(new Date(fromMadridWallTime({ ...p, hour: 12, minute: 0 }).getTime() + DAY_MS));
    candidate = fromMadridWallTime({ year: nextDay.year, month: nextDay.month, day: nextDay.day, hour: NIGHT_ENDS_AT_HOUR });
  }
  return candidate;
}

export function hasEventEnded(event: Dated, now: Date): boolean {
  return now.getTime() >= eventEndsAt(event).getTime();
}

/** Upcoming or currently happening. */
export function isActiveEvent(event: Dated, now: Date): boolean {
  return !hasEventEnded(event, now);
}

export function activeEvents<T extends Dated>(events: T[], now: Date): T[] {
  return events.filter((event) => isActiveEvent(event, now));
}

/**
 * Coarse database pre-filter that never drops an active event: anything
 * with an end in the future, or a start recent enough that the no-end rule
 * (≤ 4 h + 24 h) could still keep it alive. Apply activeEvents() after.
 */
export function activeEventsDbCutoffs(now: Date): { endAfter: string; startAfter: string } {
  return {
    endAfter: now.toISOString(),
    startAfter: new Date(now.getTime() - (MIN_DURATION_MS + DAY_MS + 60 * 60 * 1000)).toISOString(),
  };
}
