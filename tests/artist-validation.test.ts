import { describe, expect, it } from "vitest";
import { isIndexableArtistName } from "../src/lib/artists/validation";

describe("isIndexableArtistName", () => {
  it("rejects purely numeric names", () => {
    expect(isIndexableArtistName("753")).toBe(false);
    expect(isIndexableArtistName("999999999")).toBe(false);
  });

  it("accepts real artist names, including ones with digits", () => {
    expect(isIndexableArtistName("Nina Kraviz")).toBe(true);
    expect(isIndexableArtistName("999999999 Collective")).toBe(true);
    expect(isIndexableArtistName("DJ 3000")).toBe(true);
  });
});
