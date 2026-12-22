import { describe, expect, it } from "vitest";
import {
  MAX_MEDIA_BYTES,
  parseHttpUrl,
  parseLineup,
  validateMediaFile,
  validateSubmission,
} from "../src/lib/events/submission";

const NOW = new Date("2026-06-01T12:00:00Z");

const valid = {
  title: "Nocturno",
  city: "Barcelona",
  region: "Cataluña",
  venue_name: "Sala Vórtice",
  date_start: "2026-07-10T23:00:00Z",
  contact_email: "Booking@Club.example",
};

function check(overrides: Record<string, string>) {
  return validateSubmission({ ...valid, ...overrides }, NOW);
}

describe("validateSubmission", () => {
  it("accepts a minimal valid submission and applies defaults", () => {
    const result = check({});
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.genre).toBe("techno");
    expect(result.value.price_from).toBeNull();
    expect(result.value.ticket_url).toBeNull();
    expect(result.value.date_start).toBe("2026-07-10T23:00:00.000Z");
  });

  it("rejects missing required fields", () => {
    expect(check({ title: "  " })).toEqual({ ok: false, error: "Faltan campos obligatorios" });
    expect(check({ date_start: "" }).ok).toBe(false);
  });

  it("only accepts regions and genres offered by the form", () => {
    expect(check({ region: "Narnia" }).ok).toBe(false);
    expect(check({ genre: "reggaeton" }).ok).toBe(false);
    expect(check({ genre: "makina" }).ok).toBe(true);
  });

  it("rejects invalid, past and far-future dates", () => {
    expect(check({ date_start: "not-a-date" })).toEqual({ ok: false, error: "Fecha no válida" });
    expect(check({ date_start: "2026-05-01T22:00:00Z" }).ok).toBe(false);
    expect(check({ date_start: "2030-01-01T22:00:00Z" }).ok).toBe(false);
  });

  it("rejects non-http ticket and embed URLs", () => {
    expect(check({ ticket_url: "javascript:alert(1)" }).ok).toBe(false);
    expect(check({ embed_url: "data:text/html,hi" }).ok).toBe(false);
    const ok = check({ ticket_url: "https://tickets.example/events/1" });
    expect(ok.ok && ok.value.ticket_url).toBe("https://tickets.example/events/1");
  });

  it("validates price range", () => {
    expect(check({ price_from: "-5" }).ok).toBe(false);
    expect(check({ price_from: "abc" }).ok).toBe(false);
    const ok = check({ price_from: "18" });
    expect(ok.ok && ok.value.price_from).toBe(18);
  });

  it("enforces length limits", () => {
    expect(check({ title: "x".repeat(81) }).ok).toBe(false);
    expect(check({ subtitle: "x".repeat(281) }).ok).toBe(false);
    expect(check({ lineup: "x".repeat(81) }).ok).toBe(false);
    expect(check({ lineup: Array.from({ length: 41 }, (_, i) => `DJ ${i}`).join("\n") }).ok).toBe(
      false,
    );
  });
});

describe("validateSubmission: contact and idempotency", () => {
  it("requires a plausible contact e-mail and normalises it", () => {
    expect(check({ contact_email: "" })).toEqual({ ok: false, error: "Faltan campos obligatorios" });
    expect(check({ contact_email: "not-an-email" }).ok).toBe(false);
    expect(check({ contact_email: "a@b" }).ok).toBe(false);
    const ok = check({});
    expect(ok.ok && ok.value.contact_email).toBe("booking@club.example");
  });

  it("keeps only UUID submission keys", () => {
    const withKey = check({ submission_key: "e1000000-0000-4000-8000-000000000001" });
    expect(withKey.ok && withKey.value.submission_key).toBe("e1000000-0000-4000-8000-000000000001");
    const bad = check({ submission_key: "x'; drop table events" });
    expect(bad.ok && bad.value.submission_key).toBeNull();
  });

  it("reads datetime-local values as Madrid time", () => {
    const res = check({ date_start: "2026-07-10T23:00" });
    expect(res.ok && res.value.date_start).toBe("2026-07-10T21:00:00.000Z");
  });
});

describe("parseLineup", () => {
  it("parses names with optional set times and skips blank entries", () => {
    expect(parseLineup("Elena Void | 01:00\n\n  Krakatoa  \n| 03:00")).toEqual([
      { name: "Elena Void", set_time: "01:00" },
      { name: "Krakatoa", set_time: null },
    ]);
  });
});

describe("parseHttpUrl", () => {
  it("accepts http(s) and rejects other schemes or garbage", () => {
    expect(parseHttpUrl("http://example.com")).toBe("http://example.com/");
    expect(parseHttpUrl("ftp://example.com")).toBeNull();
    expect(parseHttpUrl("/relative")).toBeNull();
    expect(parseHttpUrl("")).toBeNull();
  });
});

describe("validateMediaFile", () => {
  it("derives the extension from the MIME type", () => {
    expect(validateMediaFile({ type: "image/png", size: 1000 })).toEqual({
      ok: true,
      value: { ext: "png", kind: "image" },
    });
    expect(validateMediaFile({ type: "video/mp4", size: 1000 })).toEqual({
      ok: true,
      value: { ext: "mp4", kind: "video" },
    });
  });

  it("rejects disallowed types and oversized files", () => {
    expect(validateMediaFile({ type: "text/html", size: 10 }).ok).toBe(false);
    expect(validateMediaFile({ type: "image/svg+xml", size: 10 }).ok).toBe(false);
    expect(validateMediaFile({ type: "image/png", size: MAX_MEDIA_BYTES + 1 }).ok).toBe(false);
  });
});
