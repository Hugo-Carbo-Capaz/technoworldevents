import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Tecno World Events — Techno & Makina en España";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Site-wide social / structured-data fallback image. Used by any page that
 * doesn't supply its own `openGraph.images` (event pages backed only by a
 * stock *video* now land here instead of shipping an `.mp4` as `og:image`).
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          backgroundColor: "#0A0908",
          backgroundImage:
            "radial-gradient(circle at 78% 22%, rgba(255,45,85,0.40), transparent 55%)",
          color: "#F2EFEA",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            letterSpacing: 8,
            textTransform: "uppercase",
            color: "#FF2D55",
          }}
        >
          Techno · Makina · Hard Techno
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 24,
            fontSize: 108,
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: -2,
          }}
        >
          TECNO WORLD EVENTS
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 28,
            fontSize: 34,
            color: "#B8B3AB",
          }}
        >
          Agenda de eventos electrónicos en toda España
        </div>
      </div>
    ),
    size,
  );
}
