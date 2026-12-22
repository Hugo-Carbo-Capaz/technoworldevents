import { describe, expect, it } from "vitest";
import { getTitleAccent } from "@/lib/events/slide-title";

describe("getTitleAccent", () => {
  it("accents last two letters on short 1–2 word titles", () => {
    expect(getTitleAccent("NOCTURNO")).toEqual({
      head: "NOCTU",
      accent: "RNO",
      useAccent: true,
    });
    expect(getTitleAccent("PULSE")).toEqual({
      head: "PUL",
      accent: "SE",
      useAccent: true,
    });
  });

  it("does not accent long or multi-artist titles", () => {
    const long =
      "AMELIE LENS, CHARLOTTE DE WITTE, ENRICO SANGIULIANO";
    expect(getTitleAccent(long)).toEqual({
      head: long,
      accent: "",
      useAccent: false,
    });

    expect(getTitleAccent("ACID CORRIDOR NIGHT")).toEqual({
      head: "ACID CORRIDOR NIGHT",
      accent: "",
      useAccent: false,
    });
  });

  it("does not accent titles with commas", () => {
    expect(getTitleAccent("NOCTURNO, SPECIAL GUEST")).toEqual({
      head: "NOCTURNO, SPECIAL GUEST",
      accent: "",
      useAccent: false,
    });
  });
});
