import { GENRE_OPTIONS, SPANISH_REGIONS } from "@/lib/format";
import { parseBusinessDateTime } from "@/lib/time/madrid";

/**
 * Validation for the /publicar form. In production the same pure rules run
 * on the server (the browser's input attributes are not a security boundary);
 * in this demo build they run in the browser and nothing is sent.
 */

export type LineupEntry = { name: string; set_time: string | null };

export type EventSubmission = {
  title: string;
  subtitle: string | null;
  city: string;
  region: string;
  venue_name: string;
  date_start: string; // ISO 8601
  price_from: number | null;
  ticket_url: string | null;
  embed_url: string | null;
  genre: string;
  lineup: LineupEntry[];
  contact_email: string;
  /** Per-form idempotency key (UUID) generated when the form is rendered. */
  submission_key: string | null;
};

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: string };

const LIMITS = {
  title: 80,
  subtitle: 280,
  city: 60,
  venue_name: 100,
  url: 500,
  lineupEntries: 40,
  artistName: 80,
  setTime: 10,
  maxPrice: 1000,
  email: 254,
} as const;

// Accepted promoter uploads. The stored extension is derived from the MIME
// type, never from the client-supplied filename, so a file can't be served
// back from the public bucket as .html/.svg.
export const ALLOWED_MEDIA_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

// Vercel serverless functions reject request bodies above ~4.5 MB anyway.
export const MAX_MEDIA_BYTES = 4 * 1024 * 1024;

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_DAYS_AHEAD = 2 * 365;

/** Only absolute http(s) URLs — rejects javascript:, data:, relative paths. */
export function parseHttpUrl(raw: string): string | null {
  if (!raw || raw.length > LIMITS.url) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Pragmatic check (one @, a dot in the domain, no spaces); deliverability is
// confirmed by the confirmation e-mail, not by a regex.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isPlausibleEmail(value: string): boolean {
  return value.length <= LIMITS.email && EMAIL_RE.test(value);
}

export function parseLineup(raw: string): LineupEntry[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, time] = line.split("|").map((p) => p.trim());
      return { name, set_time: time || null };
    })
    .filter((entry) => entry.name);
}

function text(fields: Record<string, string>, key: string): string {
  return (fields[key] ?? "").trim();
}

export function validateSubmission(
  fields: Record<string, string>,
  now: Date = new Date(),
): ValidationResult<EventSubmission> {
  const title = text(fields, "title");
  const city = text(fields, "city");
  const region = text(fields, "region");
  const venue_name = text(fields, "venue_name");
  const dateRaw = text(fields, "date_start");
  const contact_email = text(fields, "contact_email").toLowerCase();

  if (!title || !city || !region || !venue_name || !dateRaw || !contact_email) {
    return { ok: false, error: "Faltan campos obligatorios" };
  }
  if (title.length > LIMITS.title) return { ok: false, error: "El título es demasiado largo" };
  if (city.length > LIMITS.city) return { ok: false, error: "La ciudad es demasiado larga" };
  if (venue_name.length > LIMITS.venue_name) {
    return { ok: false, error: "El nombre del venue es demasiado largo" };
  }
  if (!isPlausibleEmail(contact_email)) {
    return { ok: false, error: "El email de contacto no es válido" };
  }
  if (!(SPANISH_REGIONS as readonly string[]).includes(region)) {
    return { ok: false, error: "Comunidad autónoma no válida" };
  }

  const genre = text(fields, "genre") || "techno";
  if (!(GENRE_OPTIONS as readonly string[]).includes(genre)) {
    return { ok: false, error: "Género no válido" };
  }

  const date = parseBusinessDateTime(dateRaw);
  if (Number.isNaN(date.getTime())) return { ok: false, error: "Fecha no válida" };
  if (date.getTime() < now.getTime() - DAY_MS) {
    return { ok: false, error: "La fecha del evento ya ha pasado" };
  }
  if (date.getTime() > now.getTime() + MAX_DAYS_AHEAD * DAY_MS) {
    return { ok: false, error: "La fecha está demasiado lejos en el futuro" };
  }

  const subtitle = text(fields, "subtitle") || null;
  if (subtitle && subtitle.length > LIMITS.subtitle) {
    return { ok: false, error: "La descripción es demasiado larga" };
  }

  const priceRaw = text(fields, "price_from");
  let price_from: number | null = null;
  if (priceRaw) {
    price_from = Number(priceRaw);
    if (!Number.isFinite(price_from) || price_from < 0 || price_from > LIMITS.maxPrice) {
      return { ok: false, error: "Precio no válido" };
    }
  }

  const ticketRaw = text(fields, "ticket_url");
  const ticket_url = ticketRaw ? parseHttpUrl(ticketRaw) : null;
  if (ticketRaw && !ticket_url) {
    return { ok: false, error: "La URL de entradas debe empezar por http(s)://" };
  }

  const embedRaw = text(fields, "embed_url");
  const embed_url = embedRaw ? parseHttpUrl(embedRaw) : null;
  if (embedRaw && !embed_url) {
    return { ok: false, error: "La URL del embed debe empezar por http(s)://" };
  }

  const lineup = parseLineup(fields.lineup ?? "");
  if (lineup.length > LIMITS.lineupEntries) {
    return { ok: false, error: `Máximo ${LIMITS.lineupEntries} artistas en el lineup` };
  }
  if (
    lineup.some(
      (a) =>
        a.name.length > LIMITS.artistName ||
        (a.set_time !== null && a.set_time.length > LIMITS.setTime),
    )
  ) {
    return { ok: false, error: "Hay una línea del lineup demasiado larga" };
  }

  return {
    ok: true,
    value: {
      title,
      subtitle,
      city,
      region,
      venue_name,
      date_start: date.toISOString(),
      price_from,
      ticket_url,
      embed_url,
      genre,
      lineup,
      contact_email,
      submission_key: UUID_RE.test(fields.submission_key ?? "") ? fields.submission_key : null,
    },
  };
}

/** Returns the storage extension for an accepted upload. */
export function validateMediaFile(file: {
  type: string;
  size: number;
}): ValidationResult<{ ext: string; kind: "image" | "video" }> {
  const ext = ALLOWED_MEDIA_TYPES[file.type];
  if (!ext) {
    return { ok: false, error: "Formato no admitido (JPG, PNG, WebP, MP4 o WebM)" };
  }
  if (file.size > MAX_MEDIA_BYTES) {
    return { ok: false, error: "El archivo supera el máximo de 4 MB" };
  }
  return { ok: true, value: { ext, kind: file.type.startsWith("video/") ? "video" : "image" } };
}
