import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EventListCard } from "@/components/event/EventListCard";
import { FilterPanel } from "@/components/filters/FilterPanel";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageBackdrop } from "@/components/ui/PageBackdrop";
import {
  getPublishedEvents,
  parseFiltersFromSearchParams,
} from "@/lib/events/queries";
import {
  canonicalUrl,
  cityToPath,
  hasActiveEventFilter,
  siteOgImage,
} from "@/lib/seo";

export const dynamic = "force-dynamic";
// Rendered per request: demo event dates are relative to today.
export const fetchCache = "force-no-store";

export function generateMetadata({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}): Metadata {
  const filtered = hasActiveEventFilter(searchParams);
  return {
    title: {
      absolute: "Listado de eventos techno y makina | Tecno World Events",
    },
    description:
      "Todos los eventos de techno y makina en España, agrupados por ciudad. Filtra por fecha, zona o género.",
    // Filtered variants (`/listado?city=…`) are near-duplicates of the full
    // listing: always point the canonical at the clean URL, and additionally
    // keep the filtered permutations out of the index while still letting
    // Google follow the links inside them.
    alternates: {
      canonical: canonicalUrl("/listado"),
    },
    robots: filtered ? { index: false, follow: true } : undefined,
    openGraph: {
      title: "Listado de eventos techno y makina",
      description:
        "Todos los eventos de techno y makina en España, agrupados por ciudad.",
      type: "website",
      url: canonicalUrl("/listado"),
      images: [siteOgImage()],
    },
  };
}

export default async function ListadoPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const filters = parseFiltersFromSearchParams(searchParams);
  const events = await getPublishedEvents(filters);
  const all = await getPublishedEvents();
  const cities = [...new Set(all.map((e) => e.city))].sort();

  const byCity = events.reduce<Record<string, typeof events>>((acc, event) => {
    acc[event.city] = acc[event.city] ?? [];
    acc[event.city].push(event);
    return acc;
  }, {});

  let cardIndex = 0;

  return (
    <main className="min-h-screen bg-base pb-24 pt-20">
      <PageBackdrop className="px-5 md:px-10">
        <header className="mb-10 max-w-3xl">
          <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
            Vista alternativa
          </p>
          <h1 className="mt-2 font-display text-5xl tracking-tight md:text-6xl">
            LISTADO
          </h1>
          <p className="mt-3 font-body text-sm text-muted">
            Eventos agrupados por ciudad. Usa filtros para acotar por zona, fecha
            o género.
          </p>
        </header>

        {!events.length ? (
          <EmptyState title="SIN RESULTADOS">
            No hay eventos con estos filtros. Prueba ampliando la búsqueda.
          </EmptyState>
        ) : (
          <div className="space-y-14">
            {Object.entries(byCity)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([city, cityEvents]) => (
                <section key={city}>
                  <div className="mb-5 flex items-end gap-3 border-b border-border-subtle pb-2">
                    <h2 className="font-display text-3xl md:text-4xl">
                      <Link
                        href={cityToPath(city)}
                        className="transition-colors hover:text-accent"
                      >
                        {city.toUpperCase()}
                      </Link>
                    </h2>
                    <span className="font-mono text-[10px] uppercase tracking-data text-dim">
                      {cityEvents[0]?.region} · {cityEvents.length}
                    </span>
                  </div>
                  <ul className="grid grid-cols-1 gap-3 md:grid-cols-12">
                    {cityEvents.map((event) => {
                      const idx = cardIndex;
                      cardIndex += 1;
                      return (
                        <EventListCard key={event.id} event={event} index={idx} />
                      );
                    })}
                  </ul>
                </section>
              ))}
          </div>
        )}
      </PageBackdrop>

      <Suspense fallback={null}>
        <FilterPanel cities={cities} />
      </Suspense>
    </main>
  );
}
