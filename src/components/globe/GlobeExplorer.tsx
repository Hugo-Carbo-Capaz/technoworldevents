"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { MapaExperience } from "@/components/map/MapaExperience";
import type { GlobeCity } from "@/components/globe/GlobeExploreScene";
import { resolveCityLatLng } from "@/lib/cities";
import type { Event } from "@/lib/types";
import { canRunWebGLIntro } from "@/lib/webgl";

const SHELL =
  "ticket-stub flex h-[min(72vh,680px)] w-full items-center justify-center border border-border-subtle bg-base";

const GlobeExploreScene = dynamic(
  () => import("@/components/globe/GlobeExploreScene"),
  {
    ssr: false,
    loading: () => (
      <div className={SHELL}>
        <p className="font-mono text-[10px] uppercase tracking-data text-muted">
          Cargando globo…
        </p>
      </div>
    ),
  },
);

/**
 * Picks the 3D globe when WebGL can handle it, otherwise falls back to the
 * same 2D map used on /mapa. `three` stays in the lazy chunk either way.
 */
export function GlobeExplorer({
  byCity,
}: {
  byCity: Record<string, Event[]>;
}) {
  const [mode, setMode] = useState<"pending" | "globe" | "fallback">("pending");

  useEffect(() => {
    setMode(canRunWebGLIntro() ? "globe" : "fallback");
  }, []);

  const cities = useMemo<GlobeCity[]>(
    () =>
      Object.entries(byCity)
        .map(([city, events]) => {
          const ll = resolveCityLatLng(city);
          return ll ? { city, lat: ll.lat, lng: ll.lng, events } : null;
        })
        .filter((c): c is GlobeCity => c !== null),
    [byCity],
  );

  if (mode === "pending") {
    return (
      <div className={SHELL}>
        <p className="font-mono text-[10px] uppercase tracking-data text-muted">
          Cargando globo…
        </p>
      </div>
    );
  }

  if (mode === "fallback" || cities.length === 0) {
    return <MapaExperience byCity={byCity} />;
  }

  return <GlobeExploreScene cities={cities} />;
}
