import { resolveSpotifyArtistUrl } from "@/lib/spotify-url";
import type { Artist } from "@/lib/types";

export function SpotifyArtistLink({
  artist,
  className = "font-mono text-[9px] uppercase tracking-data text-accent-secondary hover:underline",
}: {
  artist?: Artist | null;
  className?: string;
}) {
  const href = resolveSpotifyArtistUrl(
    artist?.spotify_id,
    artist?.spotify_url,
  );
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      ▶ Spotify
    </a>
  );
}
