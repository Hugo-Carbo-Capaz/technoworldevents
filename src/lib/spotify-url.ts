/** Spotify artist IDs are 22-char base62 strings. */
const SPOTIFY_ARTIST_ID_RE = /^[a-zA-Z0-9]{22}$/;

export function isValidSpotifyArtistId(id: string | null | undefined): boolean {
  if (!id) return false;
  return SPOTIFY_ARTIST_ID_RE.test(id.trim());
}

export function spotifyArtistUrl(id: string): string {
  return `https://open.spotify.com/artist/${id}`;
}

/**
 * Returns a canonical Spotify artist URL only when the id or url is verifiable.
 * Rejects seed placeholders like https://open.spotify.com/artist/elena
 */
export function resolveSpotifyArtistUrl(
  spotifyId: string | null | undefined,
  spotifyUrl: string | null | undefined,
): string | null {
  if (isValidSpotifyArtistId(spotifyId)) {
    return spotifyArtistUrl(spotifyId!);
  }

  if (!spotifyUrl) return null;

  const trimmed = spotifyUrl.trim();
  if (!trimmed.startsWith("http")) return null;

  try {
    const url = new URL(trimmed);
    if (!url.hostname.includes("spotify.com")) return null;

    const match = url.pathname.match(/\/artist\/([a-zA-Z0-9]{22})/);
    if (match) return spotifyArtistUrl(match[1]);

    return null;
  } catch {
    return null;
  }
}

export function isFakeSpotifyPlaceholder(
  spotifyId: string | null | undefined,
  spotifyUrl: string | null | undefined,
): boolean {
  if (spotifyUrl && !resolveSpotifyArtistUrl(spotifyId, spotifyUrl)) return true;
  if (spotifyId && !isValidSpotifyArtistId(spotifyId)) return true;
  return false;
}
