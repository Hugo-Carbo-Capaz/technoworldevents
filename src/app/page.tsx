import type { Metadata } from "next";
import { Suspense } from "react";
import { EventSlideshow } from "@/components/event/EventSlideshow";
import { FilterPanel } from "@/components/filters/FilterPanel";
import { GlobeIntro } from "@/components/intro/GlobeIntro";
import {
  getPublishedEvents,
  getSlideshowEvents,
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
      absolute: "Tecno World Events — Techno & Makina en España",
    },
    description:
      "Agenda interactiva de eventos techno y makina en toda España. Slides con flyer aesthetics, lineups con Spotify y entradas.",
    alternates: {
      canonical: canonicalUrl("/"),
    },
    robots: filtered ? { index: false, follow: true } : undefined,
    openGraph: {
      title: "Tecno World Events — Techno & Makina en España",
      description:
        "Agenda interactiva de eventos techno y makina en toda España.",
      type: "website",
      url: canonicalUrl("/"),
      images: [siteOgImage()],
    },
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const filters = parseFiltersFromSearchParams(searchParams);
  const events = await getSlideshowEvents(filters);
  const all = await getPublishedEvents();
  const cities = [...new Set(all.map((e) => e.city))].sort();

  return (
    <main>
      <GlobeIntro />
      <EventSlideshow events={events} />
      <Suspense fallback={null}>
        <FilterPanel cities={cities} />
      </Suspense>
    </main>
  );
}
