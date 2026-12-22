import { madridParts } from "@/lib/time/madrid";

/** Calendar day index in Madrid (so "hoy" means today in Spain). */
function madridDayIndex(date: Date): number {
  const p = madridParts(date);
  return Math.round(Date.UTC(p.year, p.month - 1, p.day) / 86_400_000);
}

export function getCountdownLabel(dateStart: string, now = new Date()): string | null {
  const start = new Date(dateStart);
  if (start.getTime() <= now.getTime()) return null;

  const calendarDays = madridDayIndex(start) - madridDayIndex(now);
  if (calendarDays === 0) return "¡Es hoy!";

  const diffMs = start.getTime() - now.getTime();
  const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
  if (diffHours < 24) {
    return `Faltan ${diffHours} ${diffHours === 1 ? "hora" : "horas"}`;
  }

  return `Faltan ${calendarDays} ${calendarDays === 1 ? "día" : "días"}`;
}

export function EventCountdown({ dateStart }: { dateStart: string }) {
  const label = getCountdownLabel(dateStart);
  if (!label) return null;

  return (
    <p className="font-mono text-sm font-semibold uppercase tracking-data text-accent">
      {label}
    </p>
  );
}
