export const dynamic = "force-dynamic";
// Rendered per request: demo event dates are relative to today.
export const fetchCache = "force-no-store";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventListCard } from "@/components/event/EventListCard";
import {
  hasSpotifyMatch,
  SpotifyArtistAvatar,
} from "@/components/event/SpotifyArtistAvatar";
import { SpotifyArtistLink } from "@/components/event/SpotifyArtistLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageBackdrop } from "@/components/ui/PageBackdrop";
import {
  getArtistBySlug,
  getUpcomingEventsByArtist,
} from "@/lib/artists/queries";
import { artistToPath } from "@/lib/artists/slug";
import { isIndexableArtistName } from "@/lib/artists/validation";
import { formatFollowers } from "@/lib/format";
import { buildArtistJsonLd, canonicalUrl } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const artist = await getArtistBySlug(params.slug);
  if (!artist) return { title: "Artista no encontrado" };

  const title = `${artist.name} — eventos techno y makina en España | Tecno World Events`;
  const description = `Próximos eventos con ${artist.name} en España. Lineup, fechas y entradas.`;
  const url = canonicalUrl(artistToPath(artist.name));

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    // A bare-digit lineup credit ("753", "999999999" — plausible but
    // acts, just numerically named) has no unique content for a crawler.
    // Keep the page reachable for direct links from event lineups, just
    // don't offer it for indexing.
    robots: isIndexableArtistName(artist.name)
      ? undefined
      : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url,
      type: "profile",
      ...(artist.spotify_image_url
        ? { images: [{ url: artist.spotify_image_url, alt: artist.name }] }
        : {}),
    },
  };
}

export default async function ArtistPage({
  params,
}: {
  params: { slug: string };
}) {
  const artist = await getArtistBySlug(params.slug);
  if (!artist) notFound();

  const events = await getUpcomingEventsByArtist(artist.id);
  const spotify = hasSpotifyMatch(artist);

  return (
    <main className="min-h-screen bg-base pb-24 pt-20">
      <JsonLd data={buildArtistJsonLd(artist, canonicalUrl(artistToPath(artist.name)), events)} />
      <PageBackdrop className="px-5 md:px-10">
        <header className="mb-10 flex flex-col gap-6 border-b border-border-subtle pb-8 md:flex-row md:items-center md:gap-8">
          <SpotifyArtistAvatar artist={artist} size="lg" />
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
              Artista
            </p>
            <h1 className="mt-2 break-words font-display text-4xl tracking-tight max-[380px]:text-[2.15rem] md:text-6xl">
              {artist.name.toUpperCase()}
            </h1>
            {spotify ? (
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <SpotifyArtistLink
                  artist={artist}
                  className="font-mono text-[10px] uppercase tracking-data text-accent-secondary hover:underline"
                />
                <span className="font-mono text-[10px] uppercase tracking-data text-muted">
                  {formatFollowers(artist.spotify_followers)} followers
                </span>
              </div>
            ) : null}
          </div>
        </header>

        <section>
          <h2 className="mb-5 font-mono text-[10px] uppercase tracking-data text-dim">
            Próximos eventos en España
          </h2>

          {!events.length ? (
            <EmptyState title="SIN FECHAS PRÓXIMAS">
              No hay eventos publicados con {artist.name} en el calendario
              actual. Vuelve pronto o explora el listado completo.
            </EmptyState>
          ) : (
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-12">
              {events.map((event, index) => (
                <EventListCard
                  key={event.id}
                  event={event}
                  index={index}
                  showGridSpan
                />
              ))}
            </ul>
          )}
        </section>
      </PageBackdrop>
    </main>
  );
}
