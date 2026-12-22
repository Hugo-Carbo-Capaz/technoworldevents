import { describe, expect, it } from "vitest";
import {
  isFakeSpotifyPlaceholder,
  isValidSpotifyArtistId,
  resolveSpotifyArtistUrl,
} from "@/lib/spotify-url";

describe("spotify-url", () => {
  it("accepts real 22-char artist ids", () => {
    const id = "4Z8W4fKeB5Yxbus1sdQTKb";
    expect(isValidSpotifyArtistId(id)).toBe(true);
    expect(resolveSpotifyArtistUrl(id, null)).toBe(
      `https://open.spotify.com/artist/${id}`,
    );
  });

  it("rejects seed placeholders", () => {
    expect(isFakeSpotifyPlaceholder(null, "https://open.spotify.com/artist/elena")).toBe(
      true,
    );
    expect(resolveSpotifyArtistUrl("elena", "https://open.spotify.com/artist/elena")).toBe(
      null,
    );
  });
});
