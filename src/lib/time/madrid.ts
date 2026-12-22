/**
 * Europe/Madrid wall-clock helpers (the business timezone). Server code runs
 * in UTC on Vercel / GitHub Actions, so never rely on the process timezone.
 */

export const BUSINESS_TZ = "Europe/Madrid";

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: BUSINESS_TZ,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export type WallTime = {
  year: number;
  month: number; // 1-12
  day: number;
  hour: number;
  minute: number;
  second: number;
};

/** Madrid wall-clock parts for an instant. */
export function madridParts(date: Date): WallTime {
  const get = (type: string) =>
    Number(partsFormatter.formatToParts(date).find((p) => p.type === type)?.value);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}

/** Offset of Madrid from UTC at an instant, in minutes (+60 winter, +120 summer). */
export function madridOffsetMinutes(date: Date): number {
  const p = madridParts(date);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

/**
 * The instant at which Madrid's clock shows the given wall time. For the
 * non-existent hour of the spring change it resolves forward; for the
 * repeated hour in autumn it picks the first occurrence.
 */
export function fromMadridWallTime(w: Partial<WallTime> & Pick<WallTime, "year" | "month" | "day">): Date {
  const naive = Date.UTC(w.year, w.month - 1, w.day, w.hour ?? 0, w.minute ?? 0, w.second ?? 0);
  // Try the larger offset first (summer) so the repeated autumn hour maps to
  // its first occurrence; fall back to the other offset.
  const candidates = [120, 60].map((offset) => naive - offset * 60000);
  for (const ts of candidates) {
    const back = madridParts(new Date(ts));
    if (
      back.year === w.year &&
      back.month === w.month &&
      back.day === w.day &&
      back.hour === (w.hour ?? 0) &&
      back.minute === (w.minute ?? 0)
    ) {
      return new Date(ts);
    }
  }
  // Neither matched: the wall time falls in the spring-forward gap. Using the
  // winter offset lands just after the jump (02:30 → 03:30 summer time).
  return new Date(candidates[1]);
}

const NAIVE_LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

/**
 * Parse a date from a form. `<input type="datetime-local">` sends wall time
 * without a zone ("2027-03-01T23:00"): interpret it as Madrid time, not as
 * the server's (UTC) zone. Strings with an explicit zone are parsed as is.
 */
export function parseBusinessDateTime(raw: string): Date {
  const m = raw.match(NAIVE_LOCAL);
  if (!m) return new Date(raw);
  return fromMadridWallTime({
    year: Number(m[1]),
    month: Number(m[2]),
    day: Number(m[3]),
    hour: Number(m[4]),
    minute: Number(m[5]),
    second: Number(m[6] ?? 0),
  });
}

/** "1 de marzo de 2027, 23:00" in Madrid time. */
export function formatMadridDateTime(date: Date): string {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: BUSINESS_TZ,
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}
