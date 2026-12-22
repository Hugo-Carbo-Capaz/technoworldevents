/**
 * Lineup data occasionally lists an artist by a name that is
 * entirely digits (e.g. "753", "999999999" — unusual but plausible act
 * names). That data isn't wrong, but a
 * page whose only content is a bare number reads as thin/auto-generated to a
 * crawler and to a visitor. Keep the artist row and its event-lineup credit,
 * but don't offer it as a standalone indexable page.
 */
export function isIndexableArtistName(name: string): boolean {
  return /\p{L}/u.test(name);
}
