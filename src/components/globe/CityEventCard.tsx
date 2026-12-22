"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Event } from "@/lib/types";
import { formatEventDate, formatPrice } from "@/lib/format";

/** Best still image for a card background — never a video (perf + it's small). */
function cardImage(event: Event): string | null {
  if (event.background_media_type === "promoter_image" && event.background_media_url) {
    return event.background_media_url;
  }
  return event.cover_image_url ?? null;
}

export function CityEventCard({
  city,
  events,
  onClose,
}: {
  city: string;
  events: Event[];
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  // Reset to the first event whenever a different city is focused.
  useEffect(() => setIndex(0), [city]);

  const total = events.length;
  const event = events[Math.min(index, total - 1)];
  if (!event) return null;

  const img = cardImage(event);
  const go = (dir: 1 | -1) =>
    setIndex((i) => ((i + dir) % total + total) % total);

  return (
    <div
      data-city-card
      className="ticket-stub pointer-events-auto flex w-full max-w-sm flex-col overflow-hidden border border-border-medium bg-base/95 backdrop-blur-md md:w-[22rem]"
      role="dialog"
      aria-label={`Próximos eventos en ${city}`}
    >
      <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
        <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
          {city} · {total} {total === 1 ? "evento" : "eventos"}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="font-mono text-[10px] uppercase tracking-data text-muted transition-colors hover:text-accent-secondary"
          aria-label="Cerrar"
        >
          Cerrar
        </button>
      </div>

      <Link href={`/eventos/${event.slug}`} className="group relative block">
        <div className="relative h-40 w-full overflow-hidden bg-base">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={img}
              alt=""
              className="h-full w-full object-cover opacity-80 transition-opacity group-hover:opacity-100"
              loading="lazy"
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 30% 20%, rgba(255,45,85,0.35), transparent 60%), #0A0908",
              }}
            />
          )}
          <div className="media-overlay absolute inset-0" />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
              {formatEventDate(event.date_start)} · {event.venue_name}
            </p>
            <p className="mt-1 font-display text-xl leading-[0.95] tracking-tight text-primary transition-colors group-hover:text-accent">
              {event.title}
            </p>
          </div>
        </div>
      </Link>

      <div className="flex items-center justify-between px-4 py-3">
        <span className="font-display text-lg text-primary">
          {formatPrice(event.price_from, event.price_currency)}
        </span>

        {total > 1 ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => go(-1)}
              className="font-mono text-xs text-muted transition-colors hover:text-accent"
              aria-label="Evento anterior"
            >
              ‹
            </button>
            <span className="font-mono text-[10px] tracking-data text-dim">
              {index + 1}/{total}
            </span>
            <button
              type="button"
              onClick={() => go(1)}
              className="font-mono text-xs text-muted transition-colors hover:text-accent"
              aria-label="Evento siguiente"
            >
              ›
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
