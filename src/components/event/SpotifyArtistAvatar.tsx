import Image from "next/image";
import { resolveSpotifyArtistUrl } from "@/lib/spotify-url";
import type { Artist } from "@/lib/types";

function artistInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function hasSpotifyMatch(artist?: Artist | null): boolean {
  return Boolean(
    resolveSpotifyArtistUrl(artist?.spotify_id, artist?.spotify_url),
  );
}

export function SpotifyArtistAvatar({
  artist,
  size = "sm",
}: {
  artist?: Artist | null;
  size?: "sm" | "md" | "lg";
}) {
  if (!hasSpotifyMatch(artist)) return null;

  const dim =
    size === "lg"
      ? "h-24 w-24 text-2xl md:h-28 md:w-28"
      : size === "md"
        ? "h-10 w-10 text-xs"
        : "h-7 w-7 text-[10px]";
  const pixelSize = size === "lg" ? 112 : size === "md" ? 40 : 28;
  const artistName = artist?.name ?? "Artista";

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-medium bg-base/80 ${dim}`}
    >
      {artist?.spotify_image_url ? (
        <Image
          src={artist.spotify_image_url}
          alt={`Avatar de ${artistName} en Spotify`}
          fill
          sizes={`${pixelSize}px`}
          className="object-cover"
        />
      ) : (
        <span className="font-display text-accent" aria-hidden>
          {artistInitials(artistName)}
        </span>
      )}
    </span>
  );
}
