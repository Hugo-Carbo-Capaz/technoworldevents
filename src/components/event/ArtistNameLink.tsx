import Link from "next/link";
import { hasSpotifyMatch } from "@/components/event/SpotifyArtistAvatar";
import { artistToPath } from "@/lib/artists/slug";
import type { Artist } from "@/lib/types";

export function ArtistNameLink({
  artist,
  className = "",
}: {
  artist?: Artist | null;
  className?: string;
}) {
  const name = artist?.name ?? "TBA";
  if (!hasSpotifyMatch(artist)) {
    return <span className={className}>{name}</span>;
  }

  return (
    <Link
      href={artistToPath(artist!.name)}
      className={`transition-colors hover:text-accent ${className}`}
    >
      {name}
    </Link>
  );
}
