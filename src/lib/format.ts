import { format } from "date-fns";
import { es } from "date-fns/locale";
import { BUSINESS_TZ, madridParts } from "@/lib/time/madrid";

/**
 * Dates and times are always shown in Europe/Madrid — the server runs in UTC
 * and visitors' browsers can be anywhere, so the process timezone must never
 * decide what day or time an event is at.
 */
function madridCalendarDay(iso: string): Date {
  const p = madridParts(new Date(iso));
  // Local noon on the Madrid calendar date: safe to hand to date-fns for
  // day/month names whatever the process timezone is.
  return new Date(p.year, p.month - 1, p.day, 12);
}

export function formatEventDate(iso: string): string {
  return format(madridCalendarDay(iso), "d MMM", { locale: es }).toUpperCase();
}

export function formatEventDateLong(iso: string): string {
  return format(madridCalendarDay(iso), "d MMMM yyyy", { locale: es }).toUpperCase();
}

const doorsFormatter = new Intl.DateTimeFormat("es-ES", {
  timeZone: BUSINESS_TZ,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatDoorsTime(iso: string): string {
  return doorsFormatter.format(new Date(iso));
}

export function formatPrice(amount: number | null, currency = "EUR"): string {
  if (amount == null) return "Precio por confirmar";
  if (amount === 0) return "Entrada gratuita";
  const symbol = currency === "EUR" ? "€" : currency;
  return `${amount} ${symbol}`;
}

export function formatFollowers(count: number | null): string {
  if (count == null) return "—";
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return String(count);
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export function cityInitials(city: string): string {
  const parts = city.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
  return parts
    .map((p) => p[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export const SPANISH_REGIONS = [
  "Andalucía",
  "Aragón",
  "Asturias",
  "Islas Baleares",
  "Canarias",
  "Cantabria",
  "Castilla-La Mancha",
  "Castilla y León",
  "Cataluña",
  "Comunidad Valenciana",
  "Extremadura",
  "Galicia",
  "Madrid",
  "Murcia",
  "Navarra",
  "País Vasco",
  "La Rioja",
] as const;

export const GENRE_OPTIONS = [
  "techno",
  "makina",
  "hard groove",
  "hard techno",
  "acid",
  "industrial",
] as const;

/** Approximate schematic positions — superseded by CITY_LAT_LNG in lib/cities.ts for the real map. */
export const CITY_MAP_COORDS: Record<string, { x: number; y: number }> = {
  Barcelona: { x: 78, y: 38 },
  Valencia: { x: 68, y: 52 },
  Madrid: { x: 48, y: 48 },
  Bilbao: { x: 48, y: 18 },
  Sevilla: { x: 32, y: 72 },
  Zaragoza: { x: 58, y: 32 },
};
