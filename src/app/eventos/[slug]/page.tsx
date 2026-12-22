export const dynamic = "force-dynamic";
// Rendered per request: demo event dates are relative to today.
export const fetchCache = "force-no-store";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExpandableLineup } from "@/components/event/ExpandableLineup";
import { EventBackground } from "@/components/event/EventBackground";
import { EventCountdown } from "@/components/event/EventCountdown";
import { FavoriteButton } from "@/components/event/FavoriteButton";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button, ButtonLink } from "@/components/ui/Button";
import { getEventBySlug, getPublishedEvents } from "@/lib/events/queries";
import { pickRelatedEvents } from "@/lib/events/related";
import {
  formatDoorsTime,
  formatEventDate,
  formatEventDateLong,
  formatPrice,
} from "@/lib/format";
import {
  buildEventBreadcrumbJsonLd,
  buildEventJsonLd,
  canonicalUrl,
  cityToPath,
  eventHasEnded,
  eventOgImage,
  siteOgImage,
} from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const event = await getEventBySlug(params.slug);
  if (!event) return { title: "Evento no encontrado" };

  const ended = eventHasEnded(event);
  const title = `${event.title} — ${event.city}, ${formatEventDateLong(event.date_start)}${
    ended ? " (finalizado)" : ""
  } | Tecno World Events`;
  const description = ended
    ? `${event.title} se celebró el ${formatEventDateLong(event.date_start)} en ${event.venue_name}, ${event.city}. Consulta los próximos eventos de techno y makina.`
    : event.subtitle ??
      `${event.venue_name} · ${formatEventDateLong(event.date_start)} · entradas y lineup`;
  const url = canonicalUrl(`/eventos/${event.slug}`);
  const image = eventOgImage(event);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale: "es_ES",
      siteName: "Tecno World Events",
      // A real still image wins; a stock-video event falls back to the branded
      // site card rather than shipping an `.mp4` (or nothing) as og:image.
      images: image ? [{ url: image, alt: event.title }] : [siteOgImage()],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : [siteOgImage().url],
    },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const event = await getEventBySlug(params.slug);
  if (!event) notFound();

  const ended = eventHasEnded(event);
  const cityPath = cityToPath(event.city);
  const related = pickRelatedEvents(event, await getPublishedEvents());

  const lineup = [...(event.lineup_slots ?? [])].sort(
    (a, b) => a.billing_order - b.billing_order,
  );

  const eventJsonLd = buildEventJsonLd(event);
  const breadcrumbJsonLd = buildEventBreadcrumbJsonLd(event);

  return (
    <main className="relative min-h-screen bg-base">
      <JsonLd data={[eventJsonLd, breadcrumbJsonLd]} />
      <div className="relative h-[42vh] min-h-[280px] w-full overflow-hidden md:h-[52vh]">
        <EventBackground event={event} priority />
        <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-base via-base/70 to-transparent px-4 pb-8 pt-20 max-[380px]:px-3 md:px-10">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-data text-accent-secondary">
            {event.genre_tags.map((g) => g.toUpperCase()).join(" · ")}
          </p>
          <h1 className="font-display text-[clamp(2.8rem,10vw,6rem)] leading-none tracking-tight">
            {event.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            {ended ? (
              <span className="border border-border-medium bg-base/70 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-data text-muted">
                Evento finalizado
              </span>
            ) : (
              <EventCountdown dateStart={event.date_start} />
            )}
            <FavoriteButton eventId={event.id} />
          </div>
        </div>
      </div>

      {ended ? (
        <div className="mx-auto max-w-6xl px-4 pt-8 max-[380px]:px-3 md:px-10">
          <div className="ticket-stub border border-border-subtle bg-base/50 p-5 backdrop-blur-sm md:p-6">
            <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
              Este evento ya ha finalizado
            </p>
            <p className="mt-2 max-w-2xl font-body text-sm leading-relaxed text-muted">
              Se celebró el {formatEventDateLong(event.date_start)} en{" "}
              {event.venue_name}, {event.city}. Consulta las próximas fechas de
              techno y makina.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <ButtonLink href={cityPath}>
                Próximos eventos en {event.city}
              </ButtonLink>
              <ButtonLink href="/listado" variant="outline">
                Ver toda la agenda
              </ButtonLink>
            </div>
          </div>
        </div>
      ) : null}

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 max-[380px]:px-3 md:grid-cols-[1.2fr_0.8fr] md:px-10">
        <section className="space-y-6">
          <p className="font-mono text-[10px] uppercase tracking-data text-muted">
            {formatEventDateLong(event.date_start)} · puertas{" "}
            {formatDoorsTime(event.date_start)}
          </p>
          <p className="font-mono text-xs uppercase tracking-data text-primary">
            {event.venue_name} —{" "}
            <Link href={cityToPath(event.city)} className="hover:text-accent hover:underline">
              {event.city}
            </Link>{" "}
            · {event.region}
          </p>
          {event.subtitle ? (
            <p className="max-w-2xl font-body text-base leading-relaxed text-primary/90">
              {event.subtitle}
            </p>
          ) : null}

          <div className="ticket-stub border border-border-subtle bg-base/40 p-5 backdrop-blur-sm">
            <h2 className="mb-4 font-mono text-[10px] uppercase tracking-data text-dim">
              Lineup
            </h2>
            <ExpandableLineup lineup={lineup} initialCount={5} />
          </div>
        </section>

        <aside className="ticket-stub h-fit border border-border-subtle bg-base/50 p-6 backdrop-blur-md">
          <p className="font-mono text-[10px] uppercase tracking-data text-dim">
            Entrada
          </p>
          <p className="mt-2 font-display text-4xl">
            {formatPrice(event.price_from, event.price_currency)}
          </p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-data text-muted">
            anticipada
          </p>
          <div className="mt-6">
            {ended ? (
              <Button disabled variant="outline" className="w-full py-4">
                Evento finalizado
              </Button>
            ) : event.ticket_url ? (
              <ButtonLink href={event.ticket_url} external className="w-full py-4">
                Comprar entradas
              </ButtonLink>
            ) : (
              <Button disabled variant="outline" className="w-full py-4">
                Próximamente
              </Button>
            )}
          </div>
          {event.background_media_credit ? (
            <p className="mt-8 font-mono text-[9px] uppercase tracking-data text-dim">
              Fondo: {event.background_media_credit}
            </p>
          ) : null}
        </aside>
      </div>

      {related.length ? (
        <section
          aria-labelledby="related-heading"
          className="mx-auto max-w-6xl px-4 pb-16 max-[380px]:px-3 md:px-10"
        >
          <h2
            id="related-heading"
            className="mb-4 font-mono text-[10px] uppercase tracking-data text-dim"
          >
            {ended ? "Próximos eventos relacionados" : "Más eventos"}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {related.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/eventos/${item.slug}`}
                  className="ticket-stub block border border-border-subtle bg-base/40 p-4 transition-colors hover:border-accent focus-visible:border-accent"
                >
                  <span className="block font-mono text-[10px] uppercase tracking-data text-accent-secondary">
                    {formatEventDate(item.date_start)} · {item.city}
                  </span>
                  <span className="mt-1 block font-display text-xl leading-tight">{item.title}</span>
                  <span className="mt-1 block font-mono text-[10px] uppercase tracking-data text-muted">
                    {item.venue_name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
