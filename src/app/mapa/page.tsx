import type { Metadata } from "next";
import { Suspense } from "react";
import { MapaExperience } from "@/components/map/MapaExperience";
import { FilterPanel } from "@/components/filters/FilterPanel";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageBackdrop } from "@/components/ui/PageBackdrop";
import {
  getPublishedEvents,
  parseFiltersFromSearchParams,
} from "@/lib/events/queries";
import { canonicalUrl, hasActiveEventFilter, siteOgImage } from "@/lib/seo";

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
      absolute: "Mapa de eventos techno en España | Tecno World Events",
    },
    description:
      "Mapa interactivo de fiestas techno y makina en España. Explora eventos por ciudad y compra entradas.",
    alternates: {
      canonical: canonicalUrl("/mapa"),
    },
    robots: filtered ? { index: false, follow: true } : undefined,
    openGraph: {
      title: "Mapa de eventos techno en España",
      description: "Mapa interactivo de fiestas techno y makina en España.",
      type: "website",
      url: canonicalUrl("/mapa"),
      images: [siteOgImage()],
    },
  };
}

export default async function MapaPage({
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
            España · techno / makina
          </p>
          <h1 className="mt-2 font-display text-4xl tracking-tight max-[380px]:text-[2.15rem] md:text-6xl">
            MAPA
          </h1>
        </header>

        {!events.length ? (
          <EmptyState title="MAPA VACÍO">
            No hay eventos con estos filtros para mostrar en el mapa.
          </EmptyState>
        ) : (
          <MapaExperience byCity={byCity} />
        )}
      </PageBackdrop>

      <Suspense fallback={null}>
        <FilterPanel cities={cities} />
      </Suspense>
    </main>
  );
}
