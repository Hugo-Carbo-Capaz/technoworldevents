import type { Metadata } from "next";
import { Suspense } from "react";
import { GlobeExplorer } from "@/components/globe/GlobeExplorer";
import { FilterPanel } from "@/components/filters/FilterPanel";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageBackdrop } from "@/components/ui/PageBackdrop";
import {
  getPublishedEvents,
  parseFiltersFromSearchParams,
} from "@/lib/events/queries";
import { canonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";
// Rendered per request: demo event dates are relative to today.
export const fetchCache = "force-no-store";

export const metadata: Metadata = {
  title: {
    absolute: "Explora el globo de eventos techno | Tecno World Events",
  },
  description:
    "Gira el globo y descubre los próximos eventos de techno y makina ciudad por ciudad.",
  alternates: {
    canonical: canonicalUrl("/globo"),
  },
  openGraph: {
    title: "Explora el globo de eventos techno",
    description:
      "Gira el globo y descubre los próximos eventos de techno y makina por ciudad.",
    type: "website",
    url: canonicalUrl("/globo"),
  },
};

export default async function GloboPage({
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

  return (
    <main className="min-h-screen bg-base pb-24 pt-20">
      <PageBackdrop className="px-5 md:px-10">
        <header className="mb-8 max-w-3xl">
          <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
            Vista alternativa · beta
          </p>
          <h1 className="mt-2 font-display text-4xl tracking-tight max-[380px]:text-[2.15rem] md:text-6xl">
            GLOBO
          </h1>
          <p className="mt-3 max-w-xl font-body text-sm text-muted">
            Gira el globo y toca una ciudad para ver sus próximos eventos.
          </p>
        </header>

        {!events.length ? (
          <EmptyState title="SIN EVENTOS">
            No hay eventos con estos filtros para explorar.
          </EmptyState>
        ) : (
          <GlobeExplorer byCity={byCity} />
        )}
      </PageBackdrop>

      <Suspense fallback={null}>
        <FilterPanel cities={cities} />
      </Suspense>
    </main>
  );
}
