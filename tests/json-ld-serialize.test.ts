import { describe, expect, it } from "vitest";
import { serializeJsonLd } from "../src/lib/seo/json-ld-serialize";

describe("serializeJsonLd", () => {
  it("cannot break out of the script tag", () => {
    const out = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
    expect(out).not.toContain("<");
  });

  it("stays valid JSON with the same value", () => {
    const data = { name: "A & B <live>  ", n: 1 };
    expect(JSON.parse(serializeJsonLd(data))).toEqual(data);
  });
});
