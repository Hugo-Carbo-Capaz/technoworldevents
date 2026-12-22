export const dynamic = "force-dynamic";
// Rendered per request: demo event dates are relative to today.
export const fetchCache = "force-no-store";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { PageBackdrop } from "@/components/ui/PageBackdrop";
import {
  getPublishedCities,
  getPublishedEvents,
} from "@/lib/events/queries";
import { formatEventDate, formatPrice } from "@/lib/format";
import {
  buildCityBreadcrumbJsonLd,
  canonicalUrl,
  cityToPath,
  parseCitySlug,
  resolveCityName,
  siteOgImage,
} from "@/lib/seo";

type Props = {
  params: { slug: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const citySlug = parseCitySlug(params.slug);
  if (!citySlug) return { title: "Página no encontrada" };

  const cities = await getPublishedCities({ includePast: true });
  const city = resolveCityName(params.slug, cities);
  if (!city) return { title: "Ciudad no encontrada" };

  const events = await getPublishedEvents({ city });
  const title = `Eventos de Techno en ${city} | Tecno World Events`;
  const description = `${events.length} eventos de techno y makina en ${city}. Fechas, venues, lineups con Spotify y entradas.`;
  const url = canonicalUrl(cityToPath(city));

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
      images: [siteOgImage()],
    },
  };
}

export default async function CityPage({ params }: Props) {
  if (!parseCitySlug(params.slug)) notFound();

  const [knownCities, cities] = await Promise.all([
    getPublishedCities({ includePast: true }),
    getPublishedCities(),
  ]);
  const city = resolveCityName(params.slug, knownCities);
  if (!city) notFound();

  const cityEvents = await getPublishedEvents({ city });
  const region = cityEvents[0]?.region ?? "";

  return (
    <main className="min-h-screen bg-base pb-24 pt-20">
      <JsonLd data={buildCityBreadcrumbJsonLd(city)} />
      <PageBackdrop className="px-5 md:px-10">
        <header className="mb-10 max-w-3xl">
          <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
            {region} · {cityEvents.length} eventos
          </p>
          <h1 className="mt-2 font-display text-5xl tracking-tight md:text-6xl">
            Eventos de Techno en {city}
          </h1>
          <p className="mt-3 font-body text-sm leading-relaxed text-muted">
            Descubre las próximas fiestas de techno y makina en {city}. Entradas,
            venues y lineups actualizados en Tecno World Events.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href={`/listado?city=${encodeURIComponent(city)}`}>
              Ver listado
            </ButtonLink>
            <ButtonLink
              href={`/mapa?city=${encodeURIComponent(city)}`}
              variant="outline"
            >
              Ver en mapa
            </ButtonLink>
          </div>
        </header>

        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {cityEvents.map((event) => (
            <li
              key={event.id}
              className="ticket-stub border border-border-subtle bg-base/60 p-5 transition-colors hover:border-accent/40"
            >
              <Link href={`/eventos/${event.slug}`} className="block">
                <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
                  {formatEventDate(event.date_start)}
                </p>
                <p className="mt-2 font-display text-2xl leading-none tracking-tight">
                  {event.title}
                </p>
                <p className="mt-3 font-mono text-[10px] uppercase tracking-data text-muted">
                  {event.venue_name}
                </p>
                <p className="mt-4 font-display text-xl">
                  {formatPrice(event.price_from, event.price_currency)}
                </p>
              </Link>
            </li>
          ))}
        </ul>

        {!cityEvents.length ? (
          <p className="font-mono text-xs uppercase tracking-data text-muted">
            No hay eventos publicados en {city} ahora mismo.
          </p>
        ) : null}

        {cities.length > 1 ? (
          <footer className="mt-16 border-t border-border-subtle pt-6">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-data text-dim">
              Otras ciudades con eventos próximos
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-data text-accent-secondary">
              {cities
                .filter((c) => c !== city)
                .map((c) => (
                  <Link
                    key={c}
                    href={cityToPath(c)}
                    className="hover:text-accent hover:underline"
                  >
                    Techno en {c}
                  </Link>
                ))}
            </div>
          </footer>
        ) : null}
      </PageBackdrop>
    </main>
  );
}
