import Link from "next/link";
import { FavoriteButton } from "@/components/event/FavoriteButton";
import { ButtonLink } from "@/components/ui/Button";
import { formatEventDate, formatPrice } from "@/lib/format";
import type { Event } from "@/lib/types";

const GRID_SPANS = [
  "md:col-span-7",
  "md:col-span-5",
  "md:col-span-4",
  "md:col-span-4",
  "md:col-span-4",
  "md:col-span-12",
  "md:col-span-6",
  "md:col-span-6",
] as const;

function gridSpan(index: number) {
  return GRID_SPANS[index % GRID_SPANS.length];
}

export function EventListCard({
  event,
  index = 0,
  showGridSpan = true,
}: {
  event: Event;
  index?: number;
  showGridSpan?: boolean;
}) {
  return (
    <li
      className={`ticket-stub group relative border border-border-subtle bg-base/60 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-base/80 ${
        showGridSpan ? gridSpan(index) : ""
      }`}
    >
      <div className="flex h-full flex-col p-5 md:p-6">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/eventos/${event.slug}`}
            className="min-w-0 flex-1 transition-colors"
          >
            <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
              {formatEventDate(event.date_start)}
            </p>
            <p className="mt-2 font-display text-2xl leading-none tracking-tight transition-colors group-hover:text-accent md:text-3xl">
              {event.title}
            </p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-data text-muted">
              {event.venue_name} · {event.city}
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-data text-dim">
              {event.genre_tags.join(" · ")}
            </p>
          </Link>
          <FavoriteButton eventId={event.id} compact />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
          <span className="font-display text-xl text-primary">
            {formatPrice(event.price_from, event.price_currency)}
          </span>
          {event.ticket_url ? (
            <ButtonLink
              href={event.ticket_url}
              external
              className="px-4 py-2 text-xs"
            >
              Entradas
            </ButtonLink>
          ) : (
            <span className="border border-border-medium px-3 py-2 font-mono text-[10px] uppercase tracking-data text-dim">
              Próximamente
            </span>
          )}
        </div>
      </div>
    </li>
  );
}
