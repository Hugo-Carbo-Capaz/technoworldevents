import type { MetadataRoute } from "next";
import { artistToPath } from "@/lib/artists/slug";
import { getSpotifyMatchedArtists } from "@/lib/artists/queries";
import { isIndexableArtistName } from "@/lib/artists/validation";
import { getPublishedCities, getPublishedEvents } from "@/lib/events/queries";
import { canonicalUrl, cityToPath } from "@/lib/seo";
import { hasEventEnded } from "@/lib/events/lifecycle";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  // Past events stay in the sitemap (their pages remain useful and keep
  // inbound links alive) but with low priority and rare re-crawls.
  const [events, cities, artists] = await Promise.all([
    getPublishedEvents({}, { includePast: true, now }),
    getPublishedCities({ includePast: true }),
    getSpotifyMatchedArtists(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: canonicalUrl("/"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: canonicalUrl("/listado"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: canonicalUrl("/mapa"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: canonicalUrl("/globo"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.6,
    },
    {
      url: canonicalUrl("/guardados"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: canonicalUrl("/faq"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const cityPages: MetadataRoute.Sitemap = cities.map((city) => ({
    url: canonicalUrl(cityToPath(city)),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const eventPages: MetadataRoute.Sitemap = events.map((event) => {
    const ended = hasEventEnded(event, now);
    return {
      url: canonicalUrl(`/eventos/${event.slug}`),
      lastModified: event.updated_at ? new Date(event.updated_at) : now,
      changeFrequency: ended ? "yearly" : "weekly",
      priority: ended ? 0.3 : 0.8,
    };
  });

  const artistPages: MetadataRoute.Sitemap = artists
    .filter((artist) => isIndexableArtistName(artist.name))
    .map((artist) => ({
      url: canonicalUrl(artistToPath(artist.name)),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    }));

  return [...staticPages, ...cityPages, ...eventPages, ...artistPages];
}
